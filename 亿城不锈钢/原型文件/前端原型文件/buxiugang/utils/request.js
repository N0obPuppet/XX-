// API 基础配置
const API_BASE_URL = 'https://your-api-domain.com/api'

// 请求拦截
const request = (options) => {
  return new Promise((resolve, reject) => {
    const token = wx.getStorageSync('token')
    
    wx.request({
      url: `${API_BASE_URL}${options.url}`,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        'Authorization': token ? `Bearer ${token}` : ''
      },
      success: (res) => {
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
          wx.navigateTo({ url: '/pages/user/index' })
          reject(new Error('登录已过期'))
        } else {
          wx.showToast({ title: '网络错误', icon: 'none' })
          reject(new Error('网络错误'))
        }
      },
      fail: (err) => {
        wx.showToast({ title: '网络请求失败', icon: 'none' })
        reject(err)
      }
    })
  })
}

// GET 请求
const get = (url, params = {}) => {
  const queryString = Object.keys(params)
    .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')
  const fullUrl = queryString ? `${url}?${queryString}` : url
  return request({ url: fullUrl, method: 'GET' })
}

// POST 请求
const post = (url, data = {}) => {
  return request({ url, method: 'POST', data })
}

module.exports = {
  request,
  get,
  post
}
