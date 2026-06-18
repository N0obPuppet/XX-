const express = require('express')
const cors = require('cors')
const path = require('path')
const multer = require('multer')
const fs = require('fs')
const app = express()
const port = 3000

// 导入数据库模块
const { pool, testConnection, query } = require('./db')

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态资源服务 - 将小程序项目的 images 目录映射出来
const imagesPath = path.join(__dirname, '../../../前端原型文件/buxiugang/images')
app.use('/images', express.static(imagesPath))

// 确保上传目录存在
const uploadDir = path.join(imagesPath, 'uploads')
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true })
}

// 配置文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir)
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, uniqueSuffix + path.extname(file.originalname))
  }
})
const upload = multer({ storage })

// 助手函数：处理图片路径为绝对URL
const formatImageUrl = (req, url) => {
  if (!url) return ''
  // 如果已经是完整URL，直接返回
  if (url.startsWith('http') || url.startsWith('https') || url.startsWith('blob:')) return url
  const protocol = req.protocol
  const host = req.get('host')
  return `${protocol}://${host}${url.startsWith('/') ? '' : '/'}${url}`
}

// 持久化数据库
const DB_FILE = path.join(__dirname, 'db.json')

// 读取数据
const loadData = () => {
  try {
    const data = fs.readFileSync(DB_FILE, 'utf8')
    return JSON.parse(data)
  } catch (err) {
    console.error('读取数据库失败，使用默认数据:', err)
    return require('./mock-data')
  }
}

// 保存数据
const saveData = (data) => {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), 'utf8')
  } catch (err) {
    console.error('保存数据库失败:', err)
  }
}

// 初始化数据库
let db = loadData()

// JWT密钥
const JWT_SECRET = 'yicheng-stainless-steel-secret-key'

// 生成订单号
const generateOrderNo = (prefix) => {
  const date = new Date()
  const dateStr = date.getFullYear().toString() +
    String(date.getMonth() + 1).padStart(2, '0') +
    String(date.getDate()).padStart(2, '0')
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0')
  return `${prefix}${dateStr}${random}`
}

// 验证Token中间件
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) {
    return res.json({ code: 401, message: '未登录', data: null })
  }
  try {
    const jwt = require('jsonwebtoken')
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch (err) {
    return res.json({ code: 401, message: '登录已过期', data: null })
  }
}

// ==================== 公共接口 ====================
// 图片上传
app.post('/api/upload', upload.single('file'), (req, res) => {
  if (!req.file) {
    return res.json({ code: 400, message: '请选择文件' })
  }
  
  // 返回相对路径，由 formatImageUrl 处理为完整URL
  const filePath = `/images/uploads/${req.file.filename}`
  res.json({
    code: 200,
    message: '上传成功',
    data: {
      url: filePath,
      absolute_url: formatImageUrl(req, filePath)
    }
  })
})

// ==================== 管理员登录 ====================
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body
  
  // 验证账号密码 (123456 的 MD5)
  if (username === 'admin' && (password === 'e10adc3949ba59abbe56e057f20f883e' || password === '123456')) {
    const jwt = require('jsonwebtoken')
    const token = jwt.sign({ id: 1, username: 'admin', role: 9 }, JWT_SECRET, { expiresIn: '2h' })
    
    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        expires_in: 7200,
        admin_info: {
          id: '1',
          username: 'admin',
          real_name: '超级管理员',
          role: 9
        }
      }
    })
  } else {
    res.json({ code: 400, message: '用户名或密码错误', data: null })
  }
})

// ==================== 产品相关 ====================
// 查询产品分类
app.get('/api/product/category', (req, res) => {
  const categories = JSON.parse(JSON.stringify(db.categories))
  categories.forEach(c => {
    if (c.icon) c.icon = formatImageUrl(req, c.icon)
  })
  res.json({ code: 200, message: 'success', data: categories })
})

// 后台管理 - 分类管理
app.post('/api/admin/category/add', authMiddleware, (req, res) => {
  const { name, parent_id, sort_order, status, materials, material } = req.body
  
  // 检查同级分类排序号是否重复
  const isSortOrderUsed = db.categories.some(c => {
    if (parent_id === 0) {
      return c.parent_id === 0 && c.sort_order === sort_order
    } else {
      const parent = db.categories.find(p => p.id == parent_id)
      if (parent && parent.children) {
        return parent.children.some(child => child.sort_order === sort_order)
      }
    }
    return false
  })
  
  if (isSortOrderUsed) {
    return res.json({ code: 400, message: '该排序号已被占用' })
  }
  
  const newCategory = {
    id: Date.now(),
    name,
    parent_id: parent_id || 0,
    sort_order: sort_order || 0,
    status: status !== undefined ? status : 1,
    children: []
  }
  
  // 一级分类添加材质列表
  if (newCategory.parent_id === 0) {
    newCategory.materials = materials || []
    db.categories.push(newCategory)
  } else {
    // 二级分类添加所属材质
    newCategory.material = material || ''
    // 寻找父级并加入 children
    const parent = db.categories.find(c => c.id == newCategory.parent_id)
    if (parent) {
      if (!parent.children) parent.children = []
      parent.children.push(newCategory)
    } else {
      return res.json({ code: 400, message: '父级分类不存在' })
    }
  }
  
  saveData(db)
  res.json({ code: 200, message: '添加成功', data: newCategory })
})

app.post('/api/admin/category/update', authMiddleware, (req, res) => {
  const { id, name, parent_id, sort_order, status, materials, material } = req.body
  let category = null
  let parentCategory = null
  let isSubCategory = false
  
  // 查找分类（支持一级和二级）
  for (const c of db.categories) {
    if (c.id == id) {
      category = c
      parentCategory = c
      break
    }
    if (c.children) {
      const sub = c.children.find(child => child.id == id)
      if (sub) {
        category = sub
        parentCategory = c
        isSubCategory = true
        break
      }
    }
  }

  if (!category) {
    return res.json({ code: 404, message: '分类不存在' })
  }
  
  // 检查排序号是否被占用（排除自己）
  if (sort_order !== undefined && sort_order !== category.sort_order) {
    const isSortOrderUsed = db.categories.some(c => {
      if (c.id == id) return false // 排除自己
      if (isSubCategory) {
        // 二级分类，检查同父分类下的排序号
        if (c.id === parentCategory.id && c.children) {
          return c.children.some(child => child.id != id && child.sort_order === sort_order)
        }
      } else {
        // 一级分类，检查其他一级分类的排序号
        return c.parent_id === 0 && c.sort_order === sort_order
      }
      return false
    })
    
    if (isSortOrderUsed) {
      return res.json({ code: 400, message: '该排序号已被占用' })
    }
  }

  // 更新字段
  if (name) category.name = name
  if (sort_order !== undefined) category.sort_order = sort_order
  if (status !== undefined) category.status = status
  
  // 更新材质字段
  if (!isSubCategory && materials !== undefined) {
    category.materials = materials
  }
  if (isSubCategory && material !== undefined) {
    category.material = material
  }
  
  saveData(db)
  res.json({ code: 200, message: '更新成功', data: category })
})

app.post('/api/admin/category/delete', authMiddleware, (req, res) => {
  const { id } = req.body
  let deleted = false

  // 尝试从一级删除
  const index = db.categories.findIndex(c => c.id == id)
  if (index !== -1) {
    db.categories.splice(index, 1)
    deleted = true
  } else {
    // 尝试从二级删除
    for (const c of db.categories) {
      if (c.children) {
        const subIndex = c.children.findIndex(child => child.id == id)
        if (subIndex !== -1) {
          c.children.splice(subIndex, 1)
          deleted = true
          break
        }
      }
    }
  }

  if (deleted) {
    saveData(db)
    res.json({ code: 200, message: '删除成功' })
  } else {
    res.json({ code: 404, message: '分类不存在' })
  }
})

app.post('/api/admin/category/status', authMiddleware, (req, res) => {
  const { id, status } = req.body
  let category = null
  
  for (const c of db.categories) {
    if (c.id == id) {
      category = c
      break
    }
    if (c.children) {
      const sub = c.children.find(child => child.id == id)
      if (sub) {
        category = sub
        break
      }
    }
  }

  if (category) {
    category.status = status
    saveData(db)
    res.json({ code: 200, message: '状态更新成功' })
  } else {
    res.json({ code: 404, message: '分类不存在' })
  }
})

// 查询产品列表
app.get('/api/product/list', (req, res) => {
  const { category_id, material, surface, stock_status, keyword, page = 1, page_size = 10 } = req.query
  let list = JSON.parse(JSON.stringify(db.products))
  
  if (category_id) list = list.filter(p => p.category_id == category_id)
  if (material) list = list.filter(p => p.material === material)
  if (surface) list = list.filter(p => p.surface === surface)
  if (stock_status !== undefined) list = list.filter(p => p.stock_status == stock_status)
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(p => p.name.toLowerCase().includes(kw) || p.material.toLowerCase().includes(kw))
  }
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  const pagedList = list.slice(start, end)
  
  pagedList.forEach(p => {
    if (p.images) p.images = p.images.map(img => formatImageUrl(req, img))
  })
  
  res.json({
    code: 200,
    message: 'success',
    data: {
      total,
      page: parseInt(page),
      page_size: parseInt(page_size),
      list: pagedList
    }
  })
})

// 查询产品详情
app.get('/api/product/detail', (req, res) => {
  const { id } = req.query
  const product = JSON.parse(JSON.stringify(db.products.find(p => p.id == id)))
  if (product) {
    if (product.images) product.images = product.images.map(img => formatImageUrl(req, img))
    res.json({ code: 200, message: 'success', data: product })
  } else {
    res.json({ code: 404, message: '产品不存在', data: null })
  }
})

// ==================== 后台管理 - 产品管理 ====================
app.get('/api/admin/product/list', authMiddleware, (req, res) => {
  const { keyword, category_id, status, page = 1, page_size = 10 } = req.query
  let list = JSON.parse(JSON.stringify(db.products))
  
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(p => p.name.toLowerCase().includes(kw))
  }
  if (category_id) list = list.filter(p => p.category_id == category_id)
  if (status !== undefined) list = list.filter(p => p.status == status)
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  const pagedList = list.slice(start, end)
  
  pagedList.forEach(p => {
    if (p.images) p.images = p.images.map(img => formatImageUrl(req, img))
  })
  
  res.json({
    code: 200,
    message: 'success',
    data: {
      total,
      page: parseInt(page),
      page_size: parseInt(page_size),
      list: pagedList
    }
  })
})

app.get('/api/admin/product/detail', authMiddleware, (req, res) => {
  const { id } = req.query
  const product = JSON.parse(JSON.stringify(db.products.find(p => String(p.id) === String(id))))
  if (product) {
    if (product.images) product.images = product.images.map(img => formatImageUrl(req, img))
    res.json({ code: 200, message: 'success', data: product })
  } else {
    res.json({ code: 404, message: '产品不存在', data: null })
  }
})

app.post('/api/admin/product/add', authMiddleware, (req, res) => {
  const product = {
    id: Date.now(),
    ...req.body,
    view_count: 0,
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString()
  }
  db.products.unshift(product)
  saveData(db)
  res.json({ code: 200, message: '添加成功', data: product })
})

app.post('/api/admin/product/update', authMiddleware, (req, res) => {
  const { id, ...data } = req.body
  const index = db.products.findIndex(p => p.id == id)
  if (index !== -1) {
    db.products[index] = { ...db.products[index], ...data, update_time: new Date().toISOString() }
    saveData(db)
    res.json({ code: 200, message: '更新成功', data: db.products[index] })
  } else {
    res.json({ code: 404, message: '产品不存在', data: null })
  }
})

app.post('/api/admin/product/delete', authMiddleware, (req, res) => {
  const { id } = req.body
  const index = db.products.findIndex(p => p.id == id)
  if (index !== -1) {
    db.products.splice(index, 1)
    saveData(db)
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '产品不存在', data: null })
  }
})

app.post('/api/admin/product/status', authMiddleware, (req, res) => {
  const { id, status } = req.body
  const index = db.products.findIndex(p => p.id == id)
  if (index !== -1) {
    db.products[index].status = status
    saveData(db)
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '产品不存在', data: null })
  }
})

// ==================== 后台管理 - 库存管理 ====================
app.get('/api/admin/stock/list', authMiddleware, (req, res) => {
  const { material, warehouse, status, page = 1, page_size = 10 } = req.query
  let list = [...db.stocks]
  
  if (material && material !== '') list = list.filter(s => s.material && s.material.includes(material))
  if (warehouse && warehouse !== '') list = list.filter(s => s.warehouse === warehouse)
  if (status !== undefined && status !== '') list = list.filter(s => s.status == status)
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: { total, page: parseInt(page), page_size: parseInt(page_size), list: list.slice(start, end) }
  })
})

app.get('/api/admin/stock/detail', authMiddleware, (req, res) => {
  const { id } = req.query
  const stock = JSON.parse(JSON.stringify(db.stocks.find(s => String(s.id) === String(id))))
  if (stock) {
    res.json({ code: 200, message: 'success', data: stock })
  } else {
    res.json({ code: 404, message: '库存不存在', data: null })
  }
})

app.post('/api/admin/stock/add', authMiddleware, (req, res) => {
  const stock = { id: Date.now(), ...req.body, create_time: new Date().toISOString(), update_time: new Date().toISOString() }
  db.stocks.unshift(stock)
  saveData(db)
  res.json({ code: 200, message: '添加成功', data: stock })
})

app.post('/api/admin/stock/update', authMiddleware, (req, res) => {
  const { id, ...data } = req.body
  const index = db.stocks.findIndex(s => s.id == id)
  if (index !== -1) {
    db.stocks[index] = { ...db.stocks[index], ...data, update_time: new Date().toISOString() }
    saveData(db)
    res.json({ code: 200, message: '更新成功', data: db.stocks[index] })
  } else {
    res.json({ code: 404, message: '库存不存在', data: null })
  }
})

app.post('/api/admin/stock/delete', authMiddleware, (req, res) => {
  const { id } = req.body
  const index = db.stocks.findIndex(s => s.id == id)
  if (index !== -1) {
    db.stocks.splice(index, 1)
    saveData(db)
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '库存不存在', data: null })
  }
})

// ==================== 后台管理 - 询价管理 ====================
app.get('/api/admin/inquiry/list', authMiddleware, (req, res) => {
  const { status, keyword, start_date, end_date, page = 1, page_size = 10 } = req.query
  let list = [...db.inquiryOrders]
  
  if (status !== undefined && status !== '') list = list.filter(o => o.status == status)
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(o => o.contact_name.toLowerCase().includes(kw) || o.contact_phone.includes(kw))
  }
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: { total, page: parseInt(page), page_size: parseInt(page_size), list: list.slice(start, end) }
  })
})

app.get('/api/admin/inquiry/detail', authMiddleware, (req, res) => {
  const { id } = req.query
  const order = db.inquiryOrders.find(o => o.id == id)
  if (order) {
    res.json({ code: 200, message: 'success', data: order })
  } else {
    res.json({ code: 404, message: '询价单不存在', data: null })
  }
})

app.post('/api/admin/inquiry/status', authMiddleware, (req, res) => {
  const { id, status, quoted_price, quoted_remark } = req.body
  const index = db.inquiryOrders.findIndex(o => o.id == id)
  if (index !== -1) {
    db.inquiryOrders[index].status = status
    if (quoted_price !== undefined) db.inquiryOrders[index].quoted_price = quoted_price
    if (quoted_remark) db.inquiryOrders[index].quoted_remark = quoted_remark
    db.inquiryOrders[index].quoted_time = new Date().toISOString()
    saveData(db)
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '询价单不存在', data: null })
  }
})

// ==================== 后台管理 - 加工管理 ====================
app.get('/api/admin/process/list', authMiddleware, (req, res) => {
  const { status, keyword, page = 1, page_size = 10 } = req.query
  let list = [...db.processOrders]
  
  if (status !== undefined && status !== '') list = list.filter(o => o.status == status)
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(o => o.contact_name.toLowerCase().includes(kw) || o.contact_phone.includes(kw))
  }
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: { total, page: parseInt(page), page_size: parseInt(page_size), list: list.slice(start, end) }
  })
})

app.get('/api/admin/process/detail', authMiddleware, (req, res) => {
  const { id } = req.query
  const order = db.processOrders.find(o => o.id == id)
  if (order) {
    res.json({ code: 200, message: 'success', data: order })
  } else {
    res.json({ code: 404, message: '加工单不存在', data: null })
  }
})

app.post('/api/admin/process/status', authMiddleware, (req, res) => {
  const { id, status, quoted_price, quoted_remark } = req.body
  const index = db.processOrders.findIndex(o => o.id == id)
  if (index !== -1) {
    db.processOrders[index].status = status
    if (quoted_price !== undefined) db.processOrders[index].quoted_price = quoted_price
    if (quoted_remark) db.processOrders[index].quoted_remark = quoted_remark
    db.processOrders[index].quoted_time = new Date().toISOString()
    saveData(db)
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '加工单不存在', data: null })
  }
})

// ==================== 后台管理 - 用户管理 ====================
app.get('/api/admin/user/list', authMiddleware, (req, res) => {
  const { status, keyword, page = 1, page_size = 10 } = req.query
  let list = [...db.users]
  
  if (status !== undefined) list = list.filter(u => u.status == status)
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(u => u.username.toLowerCase().includes(kw) || u.phone.includes(kw))
  }
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: { total, page: parseInt(page), page_size: parseInt(page_size), list: list.slice(start, end) }
  })
})

app.post('/api/admin/user/status', authMiddleware, (req, res) => {
  const { id, status } = req.body
  const index = db.users.findIndex(u => u.id == id)
  if (index !== -1) {
    db.users[index].status = status
    saveData(db)
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '用户不存在', data: null })
  }
})

// ==================== 后台管理 - 轮播图管理 ====================
// 查询轮播图列表
app.get('/api/admin/banner/list', authMiddleware, async (req, res) => {
  try {
    const banners = await query('SELECT * FROM banner_info ORDER BY sort_order ASC')
    banners.forEach(b => {
      if (b.image) b.image = formatImageUrl(req, b.image)
    })
    res.json({ code: 200, message: 'success', data: banners })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 添加轮播图
app.post('/api/admin/banner/add', authMiddleware, async (req, res) => {
  try {
    const { title, image, link, sort_order, status } = req.body
    const result = await query(
      'INSERT INTO banner_info (title, image, link, sort_order, status) VALUES (?, ?, ?, ?, ?)',
      [title, image, link, sort_order || 0, status || 1]
    )
    const banner = await query('SELECT * FROM banner_info WHERE id = ?', [result.insertId])
    res.json({ code: 200, message: '添加成功', data: banner[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新轮播图
app.post('/api/admin/banner/update', authMiddleware, async (req, res) => {
  try {
    const { id, title, image, link, sort_order, status } = req.body
    await query(
      'UPDATE banner_info SET title = ?, image = ?, link = ?, sort_order = ?, status = ? WHERE id = ?',
      [title, image, link, sort_order, status, id]
    )
    const banner = await query('SELECT * FROM banner_info WHERE id = ?', [id])
    res.json({ code: 200, message: '更新成功', data: banner[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 删除轮播图
app.post('/api/admin/banner/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    await query('DELETE FROM banner_info WHERE id = ?', [id])
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新轮播图状态
app.post('/api/admin/banner/status', authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body
    await query('UPDATE banner_info SET status = ? WHERE id = ?', [status, id])
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 后台管理 - 留言管理 ====================
app.get('/api/admin/message/list', authMiddleware, (req, res) => {
  const { status, page = 1, page_size = 10 } = req.query
  let list = [...db.messages]
  
  if (status !== undefined && status !== '') list = list.filter(m => m.status == status)
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: { total, page: parseInt(page), page_size: parseInt(page_size), list: list.slice(start, end) }
  })
})

app.post('/api/admin/message/reply', authMiddleware, (req, res) => {
  const { id, reply } = req.body
  const index = db.messages.findIndex(m => m.id == id)
  if (index !== -1) {
    db.messages[index].reply = reply
    db.messages[index].reply_time = new Date().toISOString()
    db.messages[index].status = 1
    saveData(db)
    res.json({ code: 200, message: '回复成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '留言不存在', data: null })
  }
})

app.post('/api/admin/message/read', authMiddleware, (req, res) => {
  const { id } = req.body
  const index = db.messages.findIndex(m => m.id == id)
  if (index !== -1) {
    db.messages[index].status = 1
    saveData(db)
    res.json({ code: 200, message: '标记成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '留言不存在', data: null })
  }
})

app.post('/api/admin/message/delete', authMiddleware, (req, res) => {
  const { id } = req.body
  const index = db.messages.findIndex(m => m.id == id)
  if (index !== -1) {
    db.messages.splice(index, 1)
    saveData(db)
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '留言不存在', data: null })
  }
})

// ==================== 手机端 - 询价提交 ====================
app.post('/api/inquiry/submit', (req, res) => {
  const order = {
    id: Date.now(),
    inquiry_no: generateOrderNo('XQ'),
    user_id: 1,
    ...req.body,
    status: 0,
    quoted_price: null,
    quoted_remark: null,
    quoted_time: null,
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString()
  }
  db.inquiryOrders.unshift(order)
  saveData(db)
  res.json({ code: 200, message: '提交成功', data: { inquiry_no: order.inquiry_no } })
})

// ==================== 手机端 - 加工单提交 ====================
app.post('/api/process/submit', (req, res) => {
  const order = {
    id: Date.now(),
    order_no: generateOrderNo('JG'),
    user_id: 1,
    ...req.body,
    status: 0,
    quoted_price: null,
    quoted_remark: null,
    quoted_time: null,
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString()
  }
  db.processOrders.unshift(order)
  saveData(db)
  res.json({ code: 200, message: '提交成功', data: { order_no: order.order_no } })
})

// ==================== 手机端 - 现货列表 ====================
app.get('/api/stock/list', (req, res) => {
  const { material, warehouse, page = 1, page_size = 10 } = req.query
  let list = [...db.stocks].filter(s => s.status === 1)
  
  if (material) list = list.filter(s => s.material === material)
  if (warehouse) list = list.filter(s => s.warehouse === warehouse)
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: { total, page: parseInt(page), page_size: parseInt(page_size), list: list.slice(start, end) }
  })
})

// ==================== 手机端 - 留言提交 ====================
app.post('/api/message/submit', (req, res) => {
  const message = {
    id: Date.now(),
    user_id: null,
    ...req.body,
    reply: null,
    reply_time: null,
    status: 0,
    create_time: new Date().toISOString(),
    update_time: new Date().toISOString()
  }
  db.messages.unshift(message)
  saveData(db)
  res.json({ code: 200, message: '提交成功', data: { id: message.id } })
})

// ==================== 手机端 - 轮播图 ====================
app.get('/api/banner/list', async (req, res) => {
  try {
    const banners = await query('SELECT * FROM banner_info WHERE status = 1 ORDER BY sort_order ASC')
    banners.forEach(b => {
      if (b.image) b.image = formatImageUrl(req, b.image)
    })
    res.json({ code: 200, message: 'success', data: banners })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 联系信息 ====================
app.get('/api/contact/info', (req, res) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      company_name: '亿城不锈钢特种材料有限公司',
      address: '江苏省无锡市XX区XX路XX号',
      phone: '0510-XXXXXXXX',
      mobile: '138XXXXXXXX',
      email: 'contact@yicheng.com',
      work_time: '周一至周六 8:00-18:00',
      latitude: 31.5,
      longitude: 120.3
    }
  })
})

// 启动服务器
app.listen(port, async () => {
  // 测试数据库连接
  const dbConnected = await testConnection()
  if (!dbConnected) {
    console.log('⚠️  警告: 数据库连接失败，请检查MySQL配置')
  }

  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🏭 亿城不锈钢后端服务已启动                           ║
║                                                       ║
║   📍 地址: http://localhost:${port}                      ║
║                                                       ║
║   📝 API文档: http://localhost:${port}/api              ║
║                                                       ║
║   🔐 后台管理账号: admin / 123456                     ║
║                                                       ║
╚═══════════════════════════════════════════════════════╝
  `)
})
