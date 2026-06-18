const api = require('../../utils/api.js')

Page({
  data: {
    userInfo: {},
    isLoggedIn: false
  },

  onLoad() {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
  },

  // 检查登录状态
  checkLoginStatus() {
    const token = wx.getStorageSync('token')
    const userInfo = wx.getStorageSync('userInfo')
    if (token && userInfo) {
      this.setData({
        userInfo,
        isLoggedIn: true
      })
    } else {
      this.setData({
        userInfo: {},
        isLoggedIn: false
      })
    }
  },

  // 用户登录
  login() {
    // 弹出输入框让用户输入微信号
    wx.showModal({
      title: '登录',
      content: '请输入您的微信号',
      editable: true,
      placeholderText: '例如：zhangsan123',
      success: (modalRes) => {
        if (modalRes.confirm && modalRes.content) {
          const wechat = modalRes.content.trim()
          
          if (!wechat) {
            wx.showToast({ title: '微信号不能为空', icon: 'none' })
            return
          }
          
          wx.showLoading({ title: '正在登录...' })
          
          // 调用后端登录接口
          api.userLogin({ wechat })
            .then((data) => {
              // 保存token和微信号
              wx.setStorageSync('token', data.token)
              wx.setStorageSync('wechat', data.wechat)
              
              // 设置用户信息
              const userInfo = {
                nickName: `用户_${wechat}`,
                avatarUrl: '/images/特种不锈钢材料供应 (6).png',
                phone: '',
                wechat: wechat
              }
              wx.setStorageSync('userInfo', userInfo)
              
              this.setData({
                userInfo,
                isLoggedIn: true
              })
              
              wx.hideLoading()
              wx.showToast({ title: '登录成功', icon: 'success' })
            })
            .catch((err) => {
              wx.hideLoading()
              wx.showToast({ title: '登录失败', icon: 'none' })
              console.error('登录失败:', err)
            })
        }
      }
    })
  },

  // 退出登录
  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          wx.removeStorageSync('token')
          wx.removeStorageSync('wechat')
          wx.removeStorageSync('userInfo')
          this.setData({
            userInfo: {},
            isLoggedIn: false
          })
          wx.showToast({ title: '已退出登录', icon: 'none' })
        }
      }
    })
  },

  // 选择头像
  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    this.setData({
      'userInfo.avatarUrl': avatarUrl
    })
    wx.setStorageSync('userInfo', this.data.userInfo)
  },

  // 页面跳转（需要登录）
  goToPage(e) {
    // 检查是否登录
    if (!this.data.isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      })
      return
    }
    const url = e.currentTarget.dataset.url
    wx.navigateTo({ url })
  },

  // 联系客服
  contactService() {
    wx.navigateTo({
      url: '/pages/service/qr-code'
    })
  },

  // 一键拨号
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '0510-XXXXXXXX'
    })
  },

  // 一键导航
  goToNavigation() {
    wx.navigateTo({
      url: '/pages/company/navigation'
    })
  }
})
