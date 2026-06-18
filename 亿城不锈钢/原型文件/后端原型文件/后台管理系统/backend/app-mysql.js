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

// 静态资源服务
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
  if (url.startsWith('http') || url.startsWith('https') || url.startsWith('blob:')) return url
  const protocol = req.protocol
  const host = req.get('host')
  return `${protocol}://${host}${url.startsWith('/') ? '' : '/'}${url}`
}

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
app.post('/api/admin/login', async (req, res) => {
  const { username, password } = req.body
  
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

// ==================== 产品分类管理 ====================
// 查询产品分类（树形结构）
app.get('/api/product/category', async (req, res) => {
  try {
    const categories = await query('SELECT * FROM product_category WHERE status = 1 ORDER BY sort_order ASC')
    
    // 构建树形结构
    const tree = []
    const map = {}
    
    categories.forEach(c => {
      map[c.id] = { ...c, children: [] }
    })
    
    categories.forEach(c => {
      if (c.parent_id === 0) {
        tree.push(map[c.id])
      } else if (map[c.parent_id]) {
        map[c.parent_id].children.push(map[c.id])
      }
    })
    
    res.json({ code: 200, message: 'success', data: tree })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 后台管理 - 查询分类列表
app.get('/api/admin/category/list', authMiddleware, async (req, res) => {
  try {
    const categories = await query('SELECT * FROM product_category ORDER BY sort_order ASC')
    res.json({ code: 200, message: 'success', data: categories })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 添加分类
app.post('/api/admin/category/add', authMiddleware, async (req, res) => {
  try {
    const { name, parent_id, sort_order, status, icon } = req.body
    
    // 检查排序号是否重复
    const existing = await query(
      'SELECT * FROM product_category WHERE parent_id = ? AND sort_order = ?',
      [parent_id || 0, sort_order]
    )
    if (existing.length > 0) {
      return res.json({ code: 400, message: '该排序号已被占用' })
    }
    
    const result = await query(
      'INSERT INTO product_category (name, parent_id, sort_order, status, icon) VALUES (?, ?, ?, ?, ?)',
      [name, parent_id || 0, sort_order || 0, status !== undefined ? status : 1, icon]
    )
    
    const category = await query('SELECT * FROM product_category WHERE id = ?', [result.insertId])
    res.json({ code: 200, message: '添加成功', data: category[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新分类
app.post('/api/admin/category/update', authMiddleware, async (req, res) => {
  try {
    const { id, name, parent_id, sort_order, status, icon } = req.body
    
    // 检查排序号是否被占用（排除自己）
    const existing = await query(
      'SELECT * FROM product_category WHERE parent_id = ? AND sort_order = ? AND id != ?',
      [parent_id || 0, sort_order, id]
    )
    if (existing.length > 0) {
      return res.json({ code: 400, message: '该排序号已被占用' })
    }
    
    await query(
      'UPDATE product_category SET name = ?, parent_id = ?, sort_order = ?, status = ?, icon = ? WHERE id = ?',
      [name, parent_id || 0, sort_order, status, icon, id]
    )
    
    const category = await query('SELECT * FROM product_category WHERE id = ?', [id])
    res.json({ code: 200, message: '更新成功', data: category[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 删除分类
app.post('/api/admin/category/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    await query('DELETE FROM product_category WHERE id = ?', [id])
    res.json({ code: 200, message: '删除成功' })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新分类状态
app.post('/api/admin/category/status', authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body
    await query('UPDATE product_category SET status = ? WHERE id = ?', [status, id])
    res.json({ code: 200, message: '状态更新成功' })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 产品管理 ====================
// 查询产品列表
app.get('/api/product/list', async (req, res) => {
  try {
    const { category_id, material, surface, stock_status, keyword, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM product_info WHERE 1=1'
    const params = []
    
    if (category_id) {
      sql += ' AND category_id = ?'
      params.push(category_id)
    }
    if (material) {
      sql += ' AND material = ?'
      params.push(material)
    }
    if (surface) {
      sql += ' AND surface = ?'
      params.push(surface)
    }
    if (stock_status !== undefined) {
      sql += ' AND stock_status = ?'
      params.push(stock_status)
    }
    if (keyword) {
      sql += ' AND (name LIKE ? OR material LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const products = await query(sql, params)
    
    products.forEach(p => {
      if (p.images) {
        try {
          p.images = JSON.parse(p.images).map(img => formatImageUrl(req, img))
        } catch (e) {
          p.images = []
        }
      }
    })
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: products }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 查询产品详情
app.get('/api/product/detail', async (req, res) => {
  try {
    const { id } = req.query
    const products = await query('SELECT * FROM product_info WHERE id = ?', [id])
    
    if (products.length === 0) {
      return res.json({ code: 404, message: '产品不存在', data: null })
    }
    
    const product = products[0]
    if (product.images) {
      try {
        product.images = JSON.parse(product.images).map(img => formatImageUrl(req, img))
      } catch (e) {
        product.images = []
      }
    }
    
    res.json({ code: 200, message: 'success', data: product })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 后台管理 - 产品列表
app.get('/api/admin/product/list', authMiddleware, async (req, res) => {
  try {
    const { keyword, category_id, status, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM product_info WHERE 1=1'
    const params = []
    
    if (keyword) {
      sql += ' AND name LIKE ?'
      params.push(`%${keyword}%`)
    }
    if (category_id) {
      sql += ' AND category_id = ?'
      params.push(category_id)
    }
    if (status !== undefined) {
      sql += ' AND status = ?'
      params.push(status)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const products = await query(sql, params)
    
    products.forEach(p => {
      if (p.images) {
        try {
          p.images = JSON.parse(p.images).map(img => formatImageUrl(req, img))
        } catch (e) {
          p.images = []
        }
      }
    })
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: products }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 后台管理 - 产品详情
app.get('/api/admin/product/detail', authMiddleware, async (req, res) => {
  try {
    const { id } = req.query
    const products = await query('SELECT * FROM product_info WHERE id = ?', [id])
    
    if (products.length === 0) {
      return res.json({ code: 404, message: '产品不存在', data: null })
    }
    
    const product = products[0]
    if (product.images) {
      try {
        product.images = JSON.parse(product.images).map(img => formatImageUrl(req, img))
      } catch (e) {
        product.images = []
      }
    }
    
    res.json({ code: 200, message: 'success', data: product })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 添加产品
app.post('/api/admin/product/add', authMiddleware, async (req, res) => {
  try {
    const { name, category_id, material, specification, surface, price, stock_status, images, description, status } = req.body
    
    const result = await query(
      'INSERT INTO product_info (name, category_id, material, specification, surface, price, stock_status, images, description, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, category_id, material, specification, surface, price, stock_status, JSON.stringify(images || []), description, status !== undefined ? status : 1]
    )
    
    const product = await query('SELECT * FROM product_info WHERE id = ?', [result.insertId])
    res.json({ code: 200, message: '添加成功', data: product[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新产品
app.post('/api/admin/product/update', authMiddleware, async (req, res) => {
  try {
    const { id, name, category_id, material, specification, surface, price, stock_status, images, description, status } = req.body
    
    await query(
      'UPDATE product_info SET name = ?, category_id = ?, material = ?, specification = ?, surface = ?, price = ?, stock_status = ?, images = ?, description = ?, status = ? WHERE id = ?',
      [name, category_id, material, specification, surface, price, stock_status, JSON.stringify(images || []), description, status, id]
    )
    
    const product = await query('SELECT * FROM product_info WHERE id = ?', [id])
    res.json({ code: 200, message: '更新成功', data: product[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 删除产品
app.post('/api/admin/product/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    await query('DELETE FROM product_info WHERE id = ?', [id])
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新产品状态
app.post('/api/admin/product/status', authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body
    await query('UPDATE product_info SET status = ? WHERE id = ?', [status, id])
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 库存管理 ====================
app.get('/api/admin/stock/list', authMiddleware, async (req, res) => {
  try {
    const { material, warehouse, status, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM stock_info WHERE 1=1'
    const params = []
    
    if (material && material !== '') {
      sql += ' AND material LIKE ?'
      params.push(`%${material}%`)
    }
    if (warehouse && warehouse !== '') {
      sql += ' AND warehouse = ?'
      params.push(warehouse)
    }
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const stocks = await query(sql, params)
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: stocks }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.get('/api/admin/stock/detail', authMiddleware, async (req, res) => {
  try {
    const { id } = req.query
    const stocks = await query('SELECT * FROM stock_info WHERE id = ?', [id])
    
    if (stocks.length === 0) {
      return res.json({ code: 404, message: '库存不存在', data: null })
    }
    
    res.json({ code: 200, message: 'success', data: stocks[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/stock/add', authMiddleware, async (req, res) => {
  try {
    const { product_id, material, specification, warehouse, quantity, unit, price, min_order, status } = req.body
    
    const result = await query(
      'INSERT INTO stock_info (product_id, material, specification, warehouse, quantity, unit, price, min_order, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [product_id, material, specification, warehouse, quantity, unit, price, min_order, status !== undefined ? status : 1]
    )
    
    const stock = await query('SELECT * FROM stock_info WHERE id = ?', [result.insertId])
    res.json({ code: 200, message: '添加成功', data: stock[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/stock/update', authMiddleware, async (req, res) => {
  try {
    const { id, product_id, material, specification, warehouse, quantity, unit, price, min_order, status } = req.body
    
    await query(
      'UPDATE stock_info SET product_id = ?, material = ?, specification = ?, warehouse = ?, quantity = ?, unit = ?, price = ?, min_order = ?, status = ? WHERE id = ?',
      [product_id, material, specification, warehouse, quantity, unit, price, min_order, status, id]
    )
    
    const stock = await query('SELECT * FROM stock_info WHERE id = ?', [id])
    res.json({ code: 200, message: '更新成功', data: stock[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/stock/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    await query('DELETE FROM stock_info WHERE id = ?', [id])
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 询价管理 ====================
app.get('/api/admin/inquiry/list', authMiddleware, async (req, res) => {
  try {
    const { status, keyword, start_date, end_date, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM inquiry_order WHERE 1=1'
    const params = []
    
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    if (keyword) {
      sql += ' AND (contact_name LIKE ? OR contact_phone LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }
    if (start_date) {
      sql += ' AND create_time >= ?'
      params.push(start_date)
    }
    if (end_date) {
      sql += ' AND create_time <= ?'
      params.push(end_date)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const orders = await query(sql, params)
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: orders }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.get('/api/admin/inquiry/detail', authMiddleware, async (req, res) => {
  try {
    const { id } = req.query
    const orders = await query('SELECT * FROM inquiry_order WHERE id = ?', [id])
    
    if (orders.length === 0) {
      return res.json({ code: 404, message: '询价单不存在', data: null })
    }
    
    res.json({ code: 200, message: 'success', data: orders[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/inquiry/status', authMiddleware, async (req, res) => {
  try {
    const { id, status, quoted_price, quoted_remark } = req.body
    
    await query(
      'UPDATE inquiry_order SET status = ?, quoted_price = ?, quoted_remark = ?, quoted_time = NOW() WHERE id = ?',
      [status, quoted_price, quoted_remark, id]
    )
    
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 加工管理 ====================
app.get('/api/admin/process/list', authMiddleware, async (req, res) => {
  try {
    const { status, keyword, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM processing_order WHERE 1=1'
    const params = []
    
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    if (keyword) {
      sql += ' AND (contact_name LIKE ? OR contact_phone LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const orders = await query(sql, params)
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: orders }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.get('/api/admin/process/detail', authMiddleware, async (req, res) => {
  try {
    const { id } = req.query
    const orders = await query('SELECT * FROM processing_order WHERE id = ?', [id])
    
    if (orders.length === 0) {
      return res.json({ code: 404, message: '加工单不存在', data: null })
    }
    
    res.json({ code: 200, message: 'success', data: orders[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/process/status', authMiddleware, async (req, res) => {
  try {
    const { id, status, quoted_price, quoted_remark } = req.body
    
    await query(
      'UPDATE processing_order SET status = ?, quoted_price = ?, quoted_remark = ?, quoted_time = NOW() WHERE id = ?',
      [status, quoted_price, quoted_remark, id]
    )
    
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 用户管理 ====================
app.get('/api/admin/user/list', authMiddleware, async (req, res) => {
  try {
    const { status, keyword, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM user_info WHERE 1=1'
    const params = []
    
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    if (keyword) {
      sql += ' AND (username LIKE ? OR phone LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const users = await query(sql, params)
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: users }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/user/status', authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body
    await query('UPDATE user_info SET status = ? WHERE id = ?', [status, id])
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 轮播图管理 ====================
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

app.post('/api/admin/banner/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    await query('DELETE FROM banner_info WHERE id = ?', [id])
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/banner/status', authMiddleware, async (req, res) => {
  try {
    const { id, status } = req.body
    await query('UPDATE banner_info SET status = ? WHERE id = ?', [status, id])
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 留言管理 ====================
app.get('/api/admin/message/list', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM message_info WHERE 1=1'
    const params = []
    
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const messages = await query(sql, params)
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: messages }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/message/reply', authMiddleware, async (req, res) => {
  try {
    const { id, reply } = req.body
    await query('UPDATE message_info SET reply = ?, status = 1 WHERE id = ?', [reply, id])
    res.json({ code: 200, message: '回复成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/message/delete', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    await query('DELETE FROM message_info WHERE id = ?', [id])
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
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
      company: '亿城不锈钢',
      phone: '0510-88888888',
      mobile: '13800138000',
      address: '江苏省无锡市新吴区不锈钢市场A区88号',
      work_time: '周一至周六 8:00-18:00',
      latitude: 31.5,
      longitude: 120.3
    }
  })
})

// ==================== 手机端 - 提交留言 ====================
app.post('/api/message/submit', async (req, res) => {
  try {
    const { name, phone, content } = req.body
    const result = await query(
      'INSERT INTO message_info (name, phone, content, status) VALUES (?, ?, ?, 0)',
      [name, phone, content]
    )
    res.json({ code: 200, message: '提交成功', data: { id: result.insertId } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 提交询价 ====================
app.post('/api/inquiry/submit', async (req, res) => {
  try {
    const { product_id, material, specification, quantity, delivery_address, contact_name, contact_phone, remark } = req.body
    const inquiry_no = generateOrderNo('XQ')
    
    const result = await query(
      'INSERT INTO inquiry_order (inquiry_no, product_id, material, specification, quantity, delivery_address, contact_name, contact_phone, remark, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
      [inquiry_no, product_id, material, specification, quantity, delivery_address, contact_name, contact_phone, remark]
    )
    
    res.json({ code: 200, message: '提交成功', data: { id: result.insertId, inquiry_no } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 提交加工单 ====================
app.post('/api/process/submit', async (req, res) => {
  try {
    const { material, specification, process_type, quantity, delivery_address, contact_name, contact_phone, remark } = req.body
    const order_no = generateOrderNo('JG')
    
    const result = await query(
      'INSERT INTO processing_order (order_no, material, specification, process_type, quantity, delivery_address, contact_name, contact_phone, remark, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
      [order_no, material, specification, process_type, quantity, delivery_address, contact_name, contact_phone, remark]
    )
    
    res.json({ code: 200, message: '提交成功', data: { id: result.insertId, order_no } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 查询现货列表 ====================
app.get('/api/stock/list', async (req, res) => {
  try {
    const { material, warehouse, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM stock_info WHERE status = 1'
    const params = []
    
    if (material && material !== '') {
      sql += ' AND material = ?'
      params.push(material)
    }
    if (warehouse && warehouse !== '') {
      sql += ' AND warehouse = ?'
      params.push(warehouse)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const stocks = await query(sql, params)
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: stocks }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 启动服务器
app.listen(port, async () => {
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
