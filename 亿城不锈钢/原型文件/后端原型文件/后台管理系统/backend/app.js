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

// 助手函数：处理图片路径为相对路径（供小程序使用）
const formatImageUrlRelative = (url) => {
  if (!url || typeof url !== 'string') return ''
  if (url.startsWith('blob:')) return ''
  if (url.startsWith('http') || url.startsWith('https')) {
    try {
      const urlObj = new URL(url)
      return urlObj.pathname
    } catch (e) {
      // 尝试手动截取
      const index = url.indexOf('/', 8) // 跳过 http:// 或 https://
      return index !== -1 ? url.substring(index) : url
    }
  }
  return url.startsWith('/') ? url : `/${url}`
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

// 验证Token中间件（后台管理）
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

// 小程序用户认证中间件（使用微信号作为标识）
const userAuthMiddleware = async (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (token) {
    try {
      const jwt = require('jsonwebtoken')
      const decoded = jwt.verify(token, JWT_SECRET)
      // 从token中获取微信号
      req.user = { wechat: decoded.wechat }
    } catch (err) {
      // token无效
      return res.json({ code: 401, message: '登录已过期，请重新登录', data: null })
    }
  } else {
    // 没有token，返回未登录
    return res.json({ code: 401, message: '请先登录', data: null })
  }
  next()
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

// ==================== 小程序用户登录 ====================
// 小程序登录（简化版，直接返回默认用户token）
app.post('/api/user/login', async (req, res) => {
  try {
    const { code, wechat } = req.body
    
    // 使用微信号作为用户标识
    // 如果提供了微信号，使用它；否则生成一个临时标识
    const userWechat = wechat || `temp_${Date.now()}`
    
    // 检查用户是否已存在，不存在则创建
    const existingUser = await query('SELECT * FROM user_info WHERE wechat = ?', [userWechat])
    if (existingUser.length === 0) {
      // 创建新用户
      await query(
        'INSERT INTO user_info (username, wechat, status, last_login_time) VALUES (?, ?, 1, NOW())',
        [`用户_${userWechat}`, userWechat]
      )
    } else {
      // 更新最后登录时间
      await query('UPDATE user_info SET last_login_time = NOW() WHERE wechat = ?', [userWechat])
    }
    
    const jwt = require('jsonwebtoken')
    const token = jwt.sign({ wechat: userWechat }, JWT_SECRET, { expiresIn: '7d' })
    
    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        wechat: userWechat,
        expires_in: 604800
      }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 产品分类管理 ====================
// 通用构建分类树函数
const buildCategoryTree = (categories) => {
  const tree = []
  const map = {}
  
  categories.forEach(c => {
    map[c.id] = { ...c, children: [] }
  })
  
  categories.forEach(c => {
    // 强制转换为数字比较，防止数据库返回字符串导致的逻辑失效
    const parentId = Number(c.parent_id)
    if (parentId === 0) {
      tree.push(map[c.id])
    } else if (map[parentId]) {
      map[parentId].children.push(map[c.id])
    }
  })
  
  return tree
}

// 查询产品分类（树形结构 - 手机端使用，仅显示已上架）
app.get('/api/product/category', async (req, res) => {
  try {
    const categories = await query('SELECT * FROM product_category WHERE status = 1 ORDER BY sort_order ASC')
    const tree = buildCategoryTree(categories)
    res.json({ code: 200, message: 'success', data: tree })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 后台管理 - 查询分类列表（树形结构 - 管理端使用，显示所有状态）
app.get('/api/admin/category/list', authMiddleware, async (req, res) => {
  try {
    const categories = await query('SELECT * FROM product_category ORDER BY sort_order ASC')
    const tree = buildCategoryTree(categories)
    res.json({ code: 200, message: 'success', data: tree })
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
// 查询产品列表（手机端使用）
app.get('/api/product/list', async (req, res) => {
  try {
    const { category_id, material, surface, stock_status, keyword, page = 1, page_size = 10 } = req.query
    
    // 基础查询：只显示上架产品
    let sql = 'SELECT * FROM product_info WHERE status = 1'
    const params = []
    
    if (category_id) {
      // 检查该分类是否有子分类
      const subCategories = await query('SELECT id FROM product_category WHERE parent_id = ?', [category_id])
      if (subCategories.length > 0) {
        // 如果是父分类，查询该分类及其所有子分类下的产品
        const categoryIds = [category_id, ...subCategories.map(c => c.id)]
        sql += ` AND category_id IN (${categoryIds.map(() => '?').join(',')})`
        params.push(...categoryIds)
      } else {
        // 如果是末级分类，直接查询
        sql += ' AND category_id = ?'
        params.push(category_id)
      }
    }
    
    if (material) {
      sql += ' AND material = ?'
      params.push(material)
    }
    if (surface) {
      sql += ' AND surface = ?'
      params.push(surface)
    }
    if (stock_status !== undefined && stock_status !== '') {
      sql += ' AND stock_status = ?'
      params.push(stock_status)
    }
    if (keyword) {
      sql += ' AND (name LIKE ? OR material LIKE ? OR specification LIKE ?)'
      params.push(`%${keyword}%`, `%${keyword}%`, `%${keyword}%`)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY id DESC LIMIT ?, ?'
    params.push((page - 1) * parseInt(page_size), parseInt(page_size))
    
    const products = await query(sql, params)
    
    products.forEach(p => {
      if (p.images) {
        try {
          const rawImages = typeof p.images === 'string' ? JSON.parse(p.images) : p.images
          if (Array.isArray(rawImages)) {
            p.images = rawImages
              .filter(img => img && img.trim() !== '')
              .map(img => formatImageUrl(req, img))
          } else {
            p.images = []
          }
        } catch (e) {
          p.images = []
        }
      } else {
        p.images = []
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
        // 解析 JSON 并过滤掉空字符串，使用相对路径供小程序拼接
        // 如果已经是对象/数组，则直接使用
        let rawImages = product.images
        if (typeof product.images === 'string') {
          rawImages = JSON.parse(product.images)
        }
        
        if (Array.isArray(rawImages)) {
          product.images = rawImages
            .filter(img => img && typeof img === 'string' && img.trim() !== '')
            .map(img => formatImageUrlRelative(img))
        } else {
          product.images = []
        }
      } catch (e) {
        console.error('解析产品图片失败:', e)
        product.images = []
      }
    } else {
      product.images = []
    }

    // 将文档URL转换为完整URL
    if (product.quality_cert) {
      product.quality_cert = formatImageUrl(req, product.quality_cert)
    }
    if (product.manual_doc) {
      product.manual_doc = formatImageUrl(req, product.manual_doc)
    }
    if (product.test_report) {
      product.test_report = formatImageUrl(req, product.test_report)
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
          // 解析 JSON 并过滤掉空字符串，同时转换为完整 URL
          // 如果已经是对象/数组，则直接使用
          let rawImages = p.images
          if (typeof p.images === 'string') {
            rawImages = JSON.parse(p.images)
          }
          
          if (Array.isArray(rawImages)) {
            p.images = rawImages
              .filter(img => img && typeof img === 'string' && img.trim() !== '')
              .map(img => formatImageUrl(req, img))
          } else {
            p.images = []
          }
        } catch (e) {
          console.error('解析产品列表图片失败:', e)
          p.images = []
        }
      } else {
        p.images = []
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
        // 解析 JSON 并过滤掉空字符串，同时转换为完整 URL
        // 如果已经是对象/数组，则直接使用
        let rawImages = product.images
        if (typeof product.images === 'string') {
          rawImages = JSON.parse(product.images)
        }
        
        if (Array.isArray(rawImages)) {
          product.images = rawImages
            .filter(img => img && typeof img === 'string' && img.trim() !== '')
            .map(img => formatImageUrl(req, img))
        } else {
          product.images = []
        }
      } catch (e) {
        console.error('解析管理后台产品详情图片失败:', e)
        product.images = []
      }
    } else {
      product.images = []
    }
    
    res.json({ code: 200, message: 'success', data: product })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 添加产品
app.post('/api/admin/product/add', authMiddleware, async (req, res) => {
  try {
    const { name, category_id, material, specification, surface, price, stock_status, images, description, status, quality_cert, manual_doc, test_report } = req.body
    
    // 验证必填字段
    if (!name) {
      return res.json({ code: 400, message: '产品名称不能为空', data: null })
    }
    if (!category_id) {
      return res.json({ code: 400, message: '产品分类不能为空', data: null })
    }
    
    // 过滤掉空图片路径和 blob: 预览路径，并将完整URL转换为相对路径
    const cleanedImages = Array.isArray(images) ? images
      .filter(img => img && typeof img === 'string' && img.trim() !== '' && !img.startsWith('blob:'))
      .map(img => formatImageUrlRelative(img))
      .filter(img => img !== '') : []
    
    const result = await query(
      'INSERT INTO product_info (name, category_id, material, specification, surface, price, stock_status, images, description, status, quality_cert, manual_doc, test_report) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [name, category_id, material, specification, surface, price, stock_status, JSON.stringify(cleanedImages), description, status !== undefined ? status : 1, quality_cert || null, manual_doc || null, test_report || null]
    )
    
    const product = await query('SELECT * FROM product_info WHERE id = ?', [result.insertId])
    
    // 处理图片URL为完整URL
    if (product[0].images) {
      try {
        // 如果已经是对象/数组，则直接使用
        let rawImages = product[0].images
        if (typeof product[0].images === 'string') {
          rawImages = JSON.parse(product[0].images)
        }
        
        if (Array.isArray(rawImages)) {
          product[0].images = rawImages
            .filter((img) => img && typeof img === 'string' && img.trim() !== '')
            .map((img) => formatImageUrl(req, img))
        } else {
          product[0].images = []
        }
      } catch (e) {
        console.error('解析新增产品返回图片失败:', e)
        product[0].images = []
      }
    } else {
      product[0].images = []
    }
    
    res.json({ code: 200, message: '添加成功', data: product[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新产品
app.post('/api/admin/product/update', authMiddleware, async (req, res) => {
  try {
    const { id, name, category_id, material, specification, surface, price, stock_status, images, description, status, quality_cert, manual_doc, test_report } = req.body
    
    // 过滤掉空图片路径和 blob: 预览路径，并将完整URL转换为相对路径
    const cleanedImages = Array.isArray(images) ? images
      .filter(img => img && typeof img === 'string' && img.trim() !== '' && !img.startsWith('blob:'))
      .map(img => formatImageUrlRelative(img))
      .filter(img => img !== '') : []
    
    await query(
      'UPDATE product_info SET name = ?, category_id = ?, material = ?, specification = ?, surface = ?, price = ?, stock_status = ?, images = ?, description = ?, status = ?, quality_cert = ?, manual_doc = ?, test_report = ? WHERE id = ?',
      [name, category_id, material, specification, surface, price, stock_status, JSON.stringify(cleanedImages), description, status, quality_cert || null, manual_doc || null, test_report || null, id]
    )
    
    const product = await query('SELECT * FROM product_info WHERE id = ?', [id])
    
    // 处理图片URL为完整URL
    if (product[0].images) {
      try {
        // 如果已经是对象/数组，则直接使用
        let rawImages = product[0].images
        if (typeof product[0].images === 'string') {
          rawImages = JSON.parse(product[0].images)
        }
        
        if (Array.isArray(rawImages)) {
          product[0].images = rawImages
            .filter((img) => img && typeof img === 'string' && img.trim() !== '')
            .map((img) => formatImageUrl(req, img))
        } else {
          product[0].images = []
        }
      } catch (e) {
        console.error('解析更新产品返回图片失败:', e)
        product[0].images = []
      }
    } else {
      product[0].images = []
    }
    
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
    const { product_id, material, specification, warehouse, quantity, unit, price, min_order, can_retail, status } = req.body
    
    // 验证必填字段
    if (!product_id) {
      return res.json({ code: 400, message: '产品不能为空', data: null })
    }
    if (!material) {
      return res.json({ code: 400, message: '材质不能为空', data: null })
    }
    if (!specification) {
      return res.json({ code: 400, message: '规格不能为空', data: null })
    }
    if (!warehouse) {
      return res.json({ code: 400, message: '仓库不能为空', data: null })
    }
    
    const result = await query(
      'INSERT INTO stock_info (product_id, material, specification, warehouse, quantity, unit, price, min_order, can_retail, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [product_id, material, specification, warehouse, quantity || 0, unit || '吨', price, min_order || 1, can_retail !== undefined ? can_retail : 1, status !== undefined ? status : 1]
    )
    
    const stock = await query('SELECT * FROM stock_info WHERE id = ?', [result.insertId])
    res.json({ code: 200, message: '添加成功', data: stock[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/stock/update', authMiddleware, async (req, res) => {
  try {
    const { id, product_id, material, specification, warehouse, quantity, unit, price, min_order, can_retail, status } = req.body
    
    await query(
      'UPDATE stock_info SET product_id = ?, material = ?, specification = ?, warehouse = ?, quantity = ?, unit = ?, price = ?, min_order = ?, can_retail = ?, status = ? WHERE id = ?',
      [product_id, material, specification, warehouse, quantity, unit, price, min_order, can_retail, status, id]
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
    const { title, image, link_type, link_value, sort_order, status } = req.body
    const result = await query(
      'INSERT INTO banner_info (title, image, link_type, link_value, sort_order, status) VALUES (?, ?, ?, ?, ?, ?)',
      [title, image, link_type || 0, link_value || '', sort_order || 0, status || 1]
    )
    const banner = await query('SELECT * FROM banner_info WHERE id = ?', [result.insertId])
    res.json({ code: 200, message: '添加成功', data: banner[0] })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/banner/update', authMiddleware, async (req, res) => {
  try {
    const { id, title, image, link_type, link_value, sort_order, status } = req.body
    await query(
      'UPDATE banner_info SET title = ?, image = ?, link_type = ?, link_value = ?, sort_order = ?, status = ? WHERE id = ?',
      [title, image, link_type, link_value, sort_order, status, id]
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

app.post('/api/admin/message/read', authMiddleware, async (req, res) => {
  try {
    const { id } = req.body
    // 标记为已查看（状态保持为0待回复，只是记录已读时间）
    await query('UPDATE message_info SET update_time = NOW() WHERE id = ?', [id])
    res.json({ code: 200, message: '标记已读成功', data: { success: true } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

app.post('/api/admin/message/reply', authMiddleware, async (req, res) => {
  try {
    const { id, reply } = req.body
    await query('UPDATE message_info SET reply = ?, reply_time = NOW(), status = 1 WHERE id = ?', [reply, id])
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
    // 对于小程序端，返回相对路径即可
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
      company: '亿诚不锈钢特种材料有限公司',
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
app.post('/api/message/submit', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { name, phone, content } = req.body
    const result = await query(
      'INSERT INTO message_info (wechat, name, phone, content, status) VALUES (?, ?, ?, ?, 0)',
      [wechat, name, phone, content]
    )
    res.json({ code: 200, message: '提交成功', data: { id: result.insertId } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 提交询价 ====================
app.post('/api/inquiry/submit', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { product_id, product_name, material, specification, quantity, delivery_address, contact_name, contact_phone, company_name, remark } = req.body
    const inquiry_no = generateOrderNo('XQ')

    const result = await query(
      'INSERT INTO inquiry_order (wechat, inquiry_no, product_id, product_name, material, specification, quantity, delivery_address, contact_name, contact_phone, company_name, remark, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
      [wechat, inquiry_no, product_id || null, product_name || '', material, specification, quantity, delivery_address, contact_name, contact_phone, company_name || '', remark || '']
    )

    res.json({ code: 200, message: '提交成功', data: { id: result.insertId, inquiry_no } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 提交加工单 ====================
app.post('/api/process/submit', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { material, specification, process_type, quantity, tolerance, surface_req, delivery_date, usage, contact_name, contact_phone, company_name, remark, drawings } = req.body
    const order_no = generateOrderNo('JG')

    // 将 process_type 转换为 JSON 数组格式存储到 process_types 字段
    const process_types_json = JSON.stringify([process_type])

    const result = await query(
      'INSERT INTO processing_order (wechat, order_no, material, specification, process_types, quantity, tolerance, surface_req, delivery_date, `usage`, contact_name, contact_phone, company_name, remark, drawings, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)',
      [wechat, order_no, material, specification || '', process_types_json, quantity, tolerance || '', surface_req || '', delivery_date, usage || '', contact_name, contact_phone, company_name || '', remark || '', drawings ? JSON.stringify(drawings) : '[]']
    )

    res.json({ code: 200, message: '提交成功', data: { id: result.insertId, order_no } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 查询我的询价单 ====================
app.get('/api/inquiry/my-list', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { status, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM inquiry_order WHERE wechat = ?'
    const params = [wechat]
    
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY create_time DESC LIMIT ?, ?'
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

// 支付询价单（模拟支付，直接关闭订单）
app.post('/api/inquiry/pay', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { inquiry_no } = req.body
    
    // 检查订单是否属于当前用户
    const order = await query('SELECT * FROM inquiry_order WHERE inquiry_no = ? AND wechat = ?', [inquiry_no, wechat])
    if (order.length === 0) {
      return res.json({ code: 404, message: '订单不存在', data: null })
    }
    
    // 检查订单状态是否为已报价
    if (order[0].status !== 1) {
      return res.json({ code: 400, message: '订单状态不正确', data: null })
    }
    
    // 更新状态为已关闭
    await query('UPDATE inquiry_order SET status = 2 WHERE inquiry_no = ? AND wechat = ?', [inquiry_no, wechat])
    
    res.json({ code: 200, message: '支付成功', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 查询我的加工单 ====================
app.get('/api/process/my-list', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { status, page = 1, page_size = 10 } = req.query
    
    let sql = 'SELECT * FROM processing_order WHERE wechat = ?'
    const params = [wechat]
    
    if (status !== undefined && status !== '') {
      sql += ' AND status = ?'
      params.push(status)
    }
    
    const countResult = await query(sql.replace('SELECT *', 'SELECT COUNT(*) as total'), params)
    const total = countResult[0].total
    
    sql += ' ORDER BY create_time DESC LIMIT ?, ?'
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

// ==================== 手机端 - 查询加工单详情 ====================
app.get('/api/process/detail', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { id } = req.query
    
    const orders = await query('SELECT * FROM processing_order WHERE id = ? AND wechat = ?', [id, wechat])
    
    if (orders.length === 0) {
      return res.json({ code: 404, message: '加工单不存在', data: null })
    }
    
    res.json({ code: 200, message: 'success', data: orders[0] })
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

// ==================== 手机端 - 添加收藏 ====================
app.post('/api/favorite/add', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { product_id } = req.body
    
    // 检查是否已收藏
    const exists = await query('SELECT * FROM user_favorites WHERE wechat = ? AND product_id = ?', [wechat, product_id])
    if (exists.length > 0) {
      return res.json({ code: 200, message: '已收藏', data: null })
    }
    
    await query('INSERT INTO user_favorites (wechat, product_id) VALUES (?, ?)', [wechat, product_id])
    res.json({ code: 200, message: '收藏成功', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 取消收藏 ====================
app.post('/api/favorite/remove', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { product_id } = req.body
    
    await query('DELETE FROM user_favorites WHERE wechat = ? AND product_id = ?', [wechat, product_id])
    res.json({ code: 200, message: '取消收藏成功', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 查询收藏列表 ====================
app.get('/api/favorite/list', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { page = 1, page_size = 10 } = req.query
    
    let sql = `
      SELECT f.*, p.name, p.material, p.specification, p.surface, p.price, p.stock_status, p.images
      FROM user_favorites f
      LEFT JOIN product_info p ON f.product_id = p.id
      WHERE f.wechat = ?
    `
    const params = [wechat]
    
    const countResult = await query('SELECT COUNT(*) as total FROM user_favorites WHERE wechat = ?', [wechat])
    const total = countResult[0].total
    
    sql += ' ORDER BY f.create_time DESC LIMIT ?, ?'
    params.push((page - 1) * page_size, parseInt(page_size))
    
    const favorites = await query(sql, params)
    
    // 处理图片字段
    favorites.forEach(item => {
      if (item.images && typeof item.images === 'string') {
        try {
          item.images = JSON.parse(item.images)
        } catch (e) {
          item.images = []
        }
      }
    })
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: favorites }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 检查是否已收藏 ====================
app.get('/api/favorite/check', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { product_id } = req.query
    
    const exists = await query('SELECT * FROM user_favorites WHERE wechat = ? AND product_id = ?', [wechat, product_id])
    
    res.json({
      code: 200,
      message: 'success',
      data: { isFavorite: exists.length > 0 }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 添加浏览历史 ====================
app.post('/api/history/add', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { product_id, product_name, product_image } = req.body
    
    // 先删除已存在的相同记录
    await query('DELETE FROM user_browse_history WHERE wechat = ? AND product_id = ?', [wechat, product_id])
    
    // 添加新记录
    await query(
      'INSERT INTO user_browse_history (wechat, product_id, product_name, product_image) VALUES (?, ?, ?, ?)',
      [wechat, product_id, product_name, product_image]
    )
    
    // 只保留最近50条记录
    await query(`
      DELETE FROM user_browse_history 
      WHERE wechat = ? AND id NOT IN (
        SELECT id FROM (
          SELECT id FROM user_browse_history WHERE wechat = ? ORDER BY view_time DESC LIMIT 50
        ) AS tmp
      )
    `, [wechat, wechat])
    
    res.json({ code: 200, message: 'success', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 查询浏览历史 ====================
app.get('/api/history/list', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { page = 1, page_size = 10 } = req.query
    
    const countResult = await query('SELECT COUNT(*) as total FROM user_browse_history WHERE wechat = ?', [wechat])
    const total = countResult[0].total
    
    const history = await query(
      'SELECT * FROM user_browse_history WHERE wechat = ? ORDER BY view_time DESC LIMIT ?, ?',
      [wechat, (page - 1) * page_size, parseInt(page_size)]
    )
    
    // 格式化图片 URL
    history.forEach(item => {
      if (item.product_image) {
        item.product_image = formatImageUrl(req, item.product_image)
      }
    })
    
    res.json({
      code: 200,
      message: 'success',
      data: { total, page: parseInt(page), page_size: parseInt(page_size), list: history }
    })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 清空浏览历史 ====================
app.post('/api/history/clear', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    await query('DELETE FROM user_browse_history WHERE wechat = ?', [wechat])
    res.json({ code: 200, message: 'success', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// ==================== 手机端 - 地址管理 ====================

// 获取地址列表
app.get('/api/address/list', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const addresses = await query(
      'SELECT * FROM user_address WHERE wechat = ? ORDER BY is_default DESC, create_time DESC',
      [wechat]
    )
    res.json({ code: 200, message: 'success', data: addresses })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 获取默认地址
app.get('/api/address/default', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const addresses = await query(
      'SELECT * FROM user_address WHERE wechat = ? AND is_default = 1 LIMIT 1',
      [wechat]
    )
    res.json({ code: 200, message: 'success', data: addresses[0] || null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 添加地址
app.post('/api/address/add', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { name, phone, province, city, district, detail, is_default } = req.body
    
    if (!name || !phone || !province || !city || !district || !detail) {
      return res.json({ code: 400, message: '请填写完整的地址信息', data: null })
    }
    
    // 如果设为默认地址，先将其他地址设为非默认
    if (is_default) {
      await query('UPDATE user_address SET is_default = 0 WHERE wechat = ?', [wechat])
    }
    
    const result = await query(
      'INSERT INTO user_address (wechat, name, phone, province, city, district, detail, is_default) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [wechat, name, phone, province, city, district, detail, is_default ? 1 : 0]
    )
    
    res.json({ code: 200, message: '添加成功', data: { id: result.insertId } })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 更新地址
app.post('/api/address/update/:id', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { id } = req.params
    const { name, phone, province, city, district, detail, is_default } = req.body
    
    if (!name || !phone || !province || !city || !district || !detail) {
      return res.json({ code: 400, message: '请填写完整的地址信息', data: null })
    }
    
    // 检查地址是否属于当前用户
    const existing = await query('SELECT * FROM user_address WHERE id = ? AND wechat = ?', [id, wechat])
    if (existing.length === 0) {
      return res.json({ code: 404, message: '地址不存在', data: null })
    }
    
    // 如果设为默认地址，先将其他地址设为非默认
    if (is_default) {
      await query('UPDATE user_address SET is_default = 0 WHERE wechat = ?', [wechat])
    }
    
    await query(
      'UPDATE user_address SET name = ?, phone = ?, province = ?, city = ?, district = ?, detail = ?, is_default = ? WHERE id = ? AND wechat = ?',
      [name, phone, province, city, district, detail, is_default ? 1 : 0, id, wechat]
    )
    
    res.json({ code: 200, message: '更新成功', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 删除地址
app.post('/api/address/delete/:id', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { id } = req.params
    
    // 检查地址是否属于当前用户
    const existing = await query('SELECT * FROM user_address WHERE id = ? AND wechat = ?', [id, wechat])
    if (existing.length === 0) {
      return res.json({ code: 404, message: '地址不存在', data: null })
    }
    
    await query('DELETE FROM user_address WHERE id = ? AND wechat = ?', [id, wechat])
    res.json({ code: 200, message: '删除成功', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 设置默认地址
app.post('/api/address/set-default/:id', userAuthMiddleware, async (req, res) => {
  try {
    const wechat = req.user.wechat
    const { id } = req.params
    
    // 检查地址是否属于当前用户
    const existing = await query('SELECT * FROM user_address WHERE id = ? AND wechat = ?', [id, wechat])
    if (existing.length === 0) {
      return res.json({ code: 404, message: '地址不存在', data: null })
    }
    
    // 先将所有地址设为非默认
    await query('UPDATE user_address SET is_default = 0 WHERE wechat = ?', [wechat])
    
    // 设置当前地址为默认
    await query('UPDATE user_address SET is_default = 1 WHERE id = ? AND wechat = ?', [id, wechat])
    
    res.json({ code: 200, message: '设置成功', data: null })
  } catch (error) {
    res.json({ code: 500, message: error.message, data: null })
  }
})

// 初始化数据库表
const initDatabase = async () => {
  try {
    // 创建地址表
    await query(`
      CREATE TABLE IF NOT EXISTS user_address (
        id INT NOT NULL AUTO_INCREMENT,
        wechat VARCHAR(100) NOT NULL COMMENT '微信号，用户标识',
        name VARCHAR(50) NOT NULL COMMENT '收货人姓名',
        phone VARCHAR(20) NOT NULL COMMENT '手机号',
        province VARCHAR(50) NOT NULL COMMENT '省',
        city VARCHAR(50) NOT NULL COMMENT '市',
        district VARCHAR(50) NOT NULL COMMENT '区县',
        detail VARCHAR(255) NOT NULL COMMENT '详细地址',
        is_default TINYINT(1) DEFAULT 0 COMMENT '是否默认地址：0-否，1-是',
        create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_wechat (wechat),
        INDEX idx_is_default (is_default)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户地址表'
    `)
    console.log('✅ 地址表初始化完成')
    
    // 创建留言表
    await query(`
      CREATE TABLE IF NOT EXISTS message_info (
        id INT NOT NULL AUTO_INCREMENT,
        wechat VARCHAR(100) DEFAULT NULL COMMENT '微信号，用户标识',
        name VARCHAR(50) NOT NULL COMMENT '留言人姓名',
        phone VARCHAR(20) NOT NULL COMMENT '联系电话',
        content TEXT NOT NULL COMMENT '留言内容',
        reply TEXT DEFAULT NULL COMMENT '回复内容',
        reply_time TIMESTAMP NULL DEFAULT NULL COMMENT '回复时间',
        status TINYINT(1) DEFAULT 0 COMMENT '状态：0-待回复，1-已回复',
        create_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        update_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        PRIMARY KEY (id),
        INDEX idx_wechat (wechat),
        INDEX idx_status (status),
        INDEX idx_create_time (create_time)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='留言信息表'
    `)
    console.log('✅ 留言表初始化完成')

    // 创建用户浏览历史表（按 wechat 标识用户）
    await query(`
      CREATE TABLE IF NOT EXISTS user_browse_history (
        id INT NOT NULL AUTO_INCREMENT,
        wechat VARCHAR(100) NOT NULL COMMENT '微信号，用户标识',
        product_id INT NOT NULL COMMENT '产品ID',
        product_name VARCHAR(200) DEFAULT NULL COMMENT '产品名称',
        product_image VARCHAR(500) DEFAULT NULL COMMENT '产品图片',
        view_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP COMMENT '浏览时间',
        PRIMARY KEY (id),
        INDEX idx_wechat (wechat),
        INDEX idx_product_id (product_id),
        INDEX idx_view_time (view_time)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户浏览历史表'
    `)
    console.log('✅ 浏览历史表初始化完成')
  } catch (error) {
    console.error('❌ 数据库初始化失败:', error.message)
  }
}

// 全局错误处理 - 防止未捕获的异常导致服务崩溃
process.on('uncaughtException', (err) => {
  console.error('未捕获的异常:', err)
  // 如果是端口占用错误，退出进程以便nodemon重启
  if (err.code === 'EADDRINUSE') {
    process.exit(1)
  }
})

process.on('unhandledRejection', (reason, promise) => {
  console.error('未处理的Promise拒绝:', reason)
})

// 启动服务器
const server = app.listen(port, '0.0.0.0', async () => {
  const dbConnected = await testConnection()
  if (!dbConnected) {
    console.log('⚠️  警告: 数据库连接失败，请检查MySQL配置')
  } else {
    // 初始化数据库表
    await initDatabase()
  }

  console.log(`
╔═══════════════════════════════════════════════════════╗
║                                                       ║
║   🏭 亿诚不锈钢特种材料有限公司后端服务已启动           ║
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

// 处理服务器错误
server.on('error', (err) => {
  console.error('服务器错误:', err)
  if (err.code === 'EADDRINUSE') {
    console.log('端口被占用，退出进程以便重新启动...')
    process.exit(1)
  }
})
