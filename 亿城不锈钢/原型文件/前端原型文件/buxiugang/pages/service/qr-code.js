Page({
  data: {
    qrCodeUrl: '',
    serviceName: '在线客服',
    serviceTime: '周一至周日 9:00-18:00'
  },

  onLoad() {
    this.generateQRCode()
  },

  // 生成随机二维码
  generateQRCode() {
    // 生成随机字符串作为二维码内容
    const randomStr = this.generateRandomString(32)
    const timestamp = Date.now()
    const qrContent = `https://service.buxiugang.com/contact?t=${timestamp}&k=${randomStr}`
    
    // 使用微信的二维码生成API
    // 这里使用一个在线二维码生成服务
    const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(qrContent)}`
    
    this.setData({
      qrCodeUrl: qrCodeUrl
    })
  },

  // 生成随机字符串
  generateRandomString(length) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
    let result = ''
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length))
    }
    return result
  },

  // 预览二维码
  previewQRCode() {
    wx.previewImage({
      urls: [this.data.qrCodeUrl],
      current: this.data.qrCodeUrl
    })
  },

  // 刷新二维码
  refreshQRCode() {
    wx.showLoading({ title: '刷新中...' })
    setTimeout(() => {
      this.generateQRCode()
      wx.hideLoading()
      wx.showToast({
        title: '已刷新',
        icon: 'success'
      })
    }, 500)
  },

  // 拨打电话
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '0510-XXXXXXXX'
    })
  },

  // 复制微信号
  copyWechat() {
    wx.setClipboardData({
      data: 'buxiugang_kefu',
      success: () => {
        wx.showToast({
          title: '微信号已复制',
          icon: 'success'
        })
      }
    })
  },

  // 返回上一页
  goBack() {
    wx.navigateBack()
  }
})
