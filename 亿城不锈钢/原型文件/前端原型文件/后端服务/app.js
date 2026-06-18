const express = require('express')
const cors = require('cors')
const path = require('path')
const app = express()
const port = 3000

// 中间件
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// 静态资源服务 - 将小程序项目的 images 目录映射出来
app.use('/images', express.static(path.join(__dirname, '../buxiugang/images')))

// 静态资源服务 - 后台管理门户
app.use('/admin', express.static(path.join(__dirname, 'admin')))

// 请求日志
app.use((req, res, next) => {
  const start = Date.now()
  res.on('finish', () => {
    const duration = Date.now() - start
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`)
  })
  next()
})

// 助手函数：处理图片路径为绝对URL
const formatImageUrl = (req, url) => {
  if (!url) return ''
  if (url.startsWith('http')) return url
  const protocol = req.protocol
  const host = req.get('host')
  return `${protocol}://${host}${url.startsWith('/') ? '' : '/'}${url}`
}

// 模拟数据库
const db = require('./mock-data')

// 处理所有初始数据的图片路径
const initData = (req) => {
  db.products.forEach(p => {
    if (p.images) p.images = p.images.map(img => formatImageUrl(req, img))
  })
  db.banners.forEach(b => {
    if (b.image) b.image = formatImageUrl(req, b.image)
  })
}

// 在每个请求前初始化数据路径（简单模拟）
app.use((req, res, next) => {
  // 只在第一次或需要时处理，这里为了原型演示每次处理
  // 注意：真实开发中应该在数据库层面或返回时处理
  next()
})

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
  const data = JSON.parse(JSON.stringify(db.categories))
  data.forEach(c => {
    if (c.icon) c.icon = formatImageUrl(req, c.icon)
  })
  res.json({ code: 200, message: 'success', data })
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
  
  const resultList = list.slice(start, end).map(p => {
    if (p.images) p.images = p.images.map(img => formatImageUrl(req, img))
    return p
  })
  
  res.json({
    code: 200,
    message: 'success',
    data: {
      total,
      page: parseInt(page),
      page_size: parseInt(page_size),
      list: resultList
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
  let list = [...db.products]
  
  if (keyword) {
    const kw = keyword.toLowerCase()
    list = list.filter(p => p.name.toLowerCase().includes(kw))
  }
  if (category_id) list = list.filter(p => p.category_id == category_id)
  if (status !== undefined) list = list.filter(p => p.status == status)
  
  const total = list.length
  const start = (page - 1) * page_size
  const end = start + parseInt(page_size)
  
  res.json({
    code: 200,
    message: 'success',
    data: {
      total,
      page: parseInt(page),
      page_size: parseInt(page_size),
      list: list.slice(start, end)
    }
  })
})

app.get('/api/admin/product/detail', authMiddleware, (req, res) => {
  const { id } = req.query
  // 统一转为字符串进行查找，或使用 == 模糊匹配，因为 db 中 id 可能是数字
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
  res.json({ code: 200, message: '添加成功', data: product })
})

app.post('/api/admin/product/update', authMiddleware, (req, res) => {
  const { id, ...data } = req.body
  const index = db.products.findIndex(p => p.id == id)
  if (index !== -1) {
    db.products[index] = { ...db.products[index], ...data, update_time: new Date().toISOString() }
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
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '产品不存在', data: null })
  }
})

// ==================== 后台管理 - 库存管理 ====================
app.get('/api/admin/stock/list', authMiddleware, (req, res) => {
  const { material, warehouse, status, page = 1, page_size = 10 } = req.query
  let list = [...db.stocks]
  
  if (material) list = list.filter(s => s.material === material)
  if (warehouse) list = list.filter(s => s.warehouse === warehouse)
  if (status !== undefined) list = list.filter(s => s.status == status)
  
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
  const stock = db.stocks.find(s => s.id == id)
  if (stock) {
    res.json({ code: 200, message: 'success', data: stock })
  } else {
    res.json({ code: 404, message: '库存不存在', data: null })
  }
})

app.post('/api/admin/stock/add', authMiddleware, (req, res) => {
  const stock = { id: Date.now(), ...req.body, create_time: new Date().toISOString(), update_time: new Date().toISOString() }
  db.stocks.unshift(stock)
  res.json({ code: 200, message: '添加成功', data: stock })
})

app.post('/api/admin/stock/update', authMiddleware, (req, res) => {
  const { id, ...data } = req.body
  const index = db.stocks.findIndex(s => s.id == id)
  if (index !== -1) {
    db.stocks[index] = { ...db.stocks[index], ...data, update_time: new Date().toISOString() }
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
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '库存不存在', data: null })
  }
})

// ==================== 后台管理 - 询价管理 ====================
app.get('/api/admin/inquiry/list', authMiddleware, (req, res) => {
  const { status, keyword, start_date, end_date, page = 1, page_size = 10 } = req.query
  let list = [...db.inquiryOrders]
  
  if (status !== undefined) list = list.filter(o => o.status == status)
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
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '询价单不存在', data: null })
  }
})

// ==================== 后台管理 - 加工管理 ====================
app.get('/api/admin/process/list', authMiddleware, (req, res) => {
  const { status, keyword, page = 1, page_size = 10 } = req.query
  let list = [...db.processOrders]
  
  if (status !== undefined) list = list.filter(o => o.status == status)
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
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '用户不存在', data: null })
  }
})

// ==================== 后台管理 - 轮播图管理 ====================
app.get('/api/admin/banner/list', authMiddleware, (req, res) => {
  res.json({ code: 200, message: 'success', data: db.banners })
})

app.post('/api/admin/banner/add', authMiddleware, (req, res) => {
  const banner = { id: Date.now(), ...req.body, create_time: new Date().toISOString(), update_time: new Date().toISOString() }
  db.banners.unshift(banner)
  res.json({ code: 200, message: '添加成功', data: banner })
})

app.post('/api/admin/banner/update', authMiddleware, (req, res) => {
  const { id, ...data } = req.body
  const index = db.banners.findIndex(b => b.id == id)
  if (index !== -1) {
    db.banners[index] = { ...db.banners[index], ...data, update_time: new Date().toISOString() }
    res.json({ code: 200, message: '更新成功', data: db.banners[index] })
  } else {
    res.json({ code: 404, message: '轮播图不存在', data: null })
  }
})

app.post('/api/admin/banner/delete', authMiddleware, (req, res) => {
  const { id } = req.body
  const index = db.banners.findIndex(b => b.id == id)
  if (index !== -1) {
    db.banners.splice(index, 1)
    res.json({ code: 200, message: '删除成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '轮播图不存在', data: null })
  }
})

app.post('/api/admin/banner/status', authMiddleware, (req, res) => {
  const { id, status } = req.body
  const index = db.banners.findIndex(b => b.id == id)
  if (index !== -1) {
    db.banners[index].status = status
    res.json({ code: 200, message: '状态更新成功', data: { success: true } })
  } else {
    res.json({ code: 404, message: '轮播图不存在', data: null })
  }
})

// ==================== 后台管理 - 留言管理 ====================
app.get('/api/admin/message/list', authMiddleware, (req, res) => {
  const { status, page = 1, page_size = 10 } = req.query
  let list = [...db.messages]
  
  if (status !== undefined) list = list.filter(m => m.status == status)
  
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
  res.json({ code: 200, message: '提交成功', data: { id: message.id } })
})

// ==================== 手机端 - 轮播图 ====================
app.get('/api/banner/list', (req, res) => {
  const activeBanners = db.banners.filter(b => b.status === 1).sort((a, b) => a.sort_order - b.sort_order)
  res.json({ code: 200, message: 'success', data: activeBanners })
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
app.listen(port, () => {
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
