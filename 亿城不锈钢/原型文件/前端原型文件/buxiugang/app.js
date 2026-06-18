App({
  globalData: {
    userInfo: null,
    baseUrl: 'https://api.example.com',
    token: null
  },

  onLaunch() {
    // 初始化
    this.checkUpdate()
    this.loadUserInfo()
  },

  // 检查更新
  checkUpdate() {
    if (wx.canIUse('getUpdateManager')) {
      const updateManager = wx.getUpdateManager()
      updateManager.onCheckForUpdate((res) => {
        if (res.hasUpdate) {
          updateManager.onUpdateReady(() => {
            wx.showModal({
              title: '更新提示',
              content: '新版本已经准备好，是否重启应用？',
              success: (res) => {
                if (res.confirm) {
                  updateManager.applyUpdate()
                }
              }
            })
          })
        }
      })
    }
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = wx.getStorageSync('userInfo')
    const token = wx.getStorageSync('token')
    this.globalData.userInfo = userInfo
    this.globalData.token = token
  },

  // 封装请求方法
  request(options) {
    return new Promise((resolve, reject) => {
      // 如果是模拟环境，直接返回空或模拟数据
      if (this.globalData.baseUrl.includes('example.com')) {
        console.warn('正在使用模拟接口地址，请求将被跳过:', options.url)
        setTimeout(() => resolve({}), 500)
        return
      }

      wx.request({
        url: this.globalData.baseUrl + options.url,
        method: options.method || 'GET',
        data: options.data || {},
        timeout: 10000, // 设置超时时间为10秒
        header: {
          'Content-Type': 'application/json',
          'Authorization': this.globalData.token ? `Bearer ${this.globalData.token}` : ''
        },
        success: (res) => {
          if (res.statusCode === 200) {
            resolve(res.data)
          } else if (res.statusCode === 401) {
            // token过期，重新登录
            wx.removeStorageSync('token')
            wx.showToast({
              title: '登录已过期，请重新登录',
              icon: 'none'
            })
            reject(res)
          } else {
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            })
            reject(res)
          }
        },
        fail: (err) => {
          console.error('请求失败:', err)
          wx.showToast({
            title: '网络错误或请求超时',
            icon: 'none'
          })
          reject(err)
        }
      })
    })
  },

  // 添加到浏览历史
  addToHistory(product) {
    let historyList = wx.getStorageSync('historyList') || []
    // 去重
    historyList = historyList.filter(item => item.id !== product.id)
    // 添加到开头
    historyList.unshift({
      ...product,
      viewTime: new Date().toLocaleString()
    })
    // 最多保留50条
    if (historyList.length > 50) {
      historyList = historyList.slice(0, 50)
    }
    wx.setStorageSync('historyList', historyList)
  }
})
