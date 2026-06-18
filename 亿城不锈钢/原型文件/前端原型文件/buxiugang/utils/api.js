// API 基础配置
// 使用本地地址，小程序开发工具需要开启"不校验合法域名"
const API_BASE_URL = 'http://localhost:3000/api'

// 请求封装
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    
    // 自动补全基础路径
    const url = options.url.startsWith('http') ? options.url : `${API_BASE_URL}${options.url}`
    
    wx.request({
      url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
        // 打印请求日志，方便调试
        console.log(`[API Request] ${options.method || 'GET'} ${url} -> Status: ${res.statusCode}`)
        
        if (res.statusCode === 200) {
          const { code, message, data } = res.data
          if (code === 200) {
            resolve(data)
          } else {
            wx.showToast({ title: message || '请求失败', icon: 'none' })
            reject(new Error(message))
          }
        } else if (res.statusCode === 401) {
          wx.removeStorageSync('token')
          // 如果已经在登录页或个人中心则不重复跳转
          const pages = getCurrentPages()
          const currentPage = pages[pages.length - 1]
          if (currentPage && currentPage.route !== 'pages/user/index') {
            wx.navigateTo({ url: '/pages/user/index' })
          }
          reject(new Error('登录已过期'))
        } else {
          wx.showToast({ title: '网络请求错误: ' + res.statusCode, icon: 'none' })
          reject(new Error('网络错误'))
        }
      },
      fail: (err) => {
        console.error(`[API Error] ${options.method || 'GET'} ${url}`, err)
        wx.showToast({ 
          title: '无法连接服务器，请确保后端服务已启动', 
          icon: 'none',
          duration: 3000
        })
        reject(err)
      }
    })
  })
}

// GET 请求
const get = (url, params = {}) => {
  return request({ url, method: 'GET', data: params })
}

// POST 请求
const post = (url, data = {}) => {
  return request({ url, method: 'POST', data })
}

// ==================== 轮播图相关 ====================
// 查询首页轮播图
const getBannerList = () => get('/banner/list')

// ==================== 产品相关 ====================
// 查询产品分类
const getCategoryList = () => get('/product/category')

// 查询产品列表
const getProductList = (params) => get('/product/list', params)

// 查询产品详情
const getProductDetail = (id) => get('/product/detail', { id })

// ==================== 现货相关 ====================
// 查询现货列表
const getStockList = (params) => get('/stock/list', params)

// ==================== 询价相关 ====================
// 提交询价单
const submitInquiry = (data) => post('/inquiry/submit', data)

// ==================== 加工相关 ====================
// 提交加工单
const submitProcess = (data) => post('/process/submit', data)

// 查询加工单详情
const getProcessDetail = (id) => get('/process/detail', { id })

// ==================== 留言相关 ====================
// 提交留言
const submitMessage = (data) => post('/message/submit', data)

// ==================== 用户相关 ====================
// 用户登录
const userLogin = (data) => post('/user/login', data)

// 查询我的询价单
const getMyInquiryList = (params) => get('/inquiry/my-list', params)

// 查询我的加工单
const getMyProcessList = (params) => get('/process/my-list', params)

// ==================== 收藏相关 ====================
// 添加收藏
const addFavorite = (data) => post('/favorite/add', data)

// 取消收藏
const removeFavorite = (data) => post('/favorite/remove', data)

// 查询收藏列表
const getFavoriteList = (params) => get('/favorite/list', params)

// 检查是否已收藏
const checkFavorite = (params) => get('/favorite/check', params)

// ==================== 浏览历史相关 ====================
// 添加浏览历史
const addHistory = (data) => post('/history/add', data)

// 查询浏览历史
const getHistoryList = (params) => get('/history/list', params)

// 清空浏览历史
const clearHistory = () => post('/history/clear')

// ==================== 联系相关 ====================
// 获取联系信息
const getContactInfo = () => get('/contact/info')

module.exports = {
  request,
  get,
  post,
  // 轮播图
  getBannerList,
  // 产品
  getCategoryList,
  getProductList,
  getProductDetail,
  // 现货
  getStockList,
  // 用户
  userLogin,
  getMyInquiryList,
  getMyProcessList,
  // 收藏
  addFavorite,
  removeFavorite,
  getFavoriteList,
  checkFavorite,
  // 浏览历史
  addHistory,
  getHistoryList,
  clearHistory,
  // 询价
  submitInquiry,
  // 加工
  submitProcess,
  getProcessDetail,
  // 留言
  submitMessage,
  // 联系
  getContactInfo
}
