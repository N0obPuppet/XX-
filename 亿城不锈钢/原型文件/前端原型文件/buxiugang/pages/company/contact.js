const api = require('../../utils/api.js')

Page({
  data: {
    markers: [{
      id: 1,
      latitude: 31.5,
      longitude: 120.3,
      title: '亿城不锈钢特种材料有限公司',
      iconPath: '/images/特种不锈钢材料供应 (8).png',
      width: 40,
      height: 40
    }],
    form: {
      name: '',
      phone: '',
      content: ''
    }
  },

  onLoad() {
    // 页面加载
  },

  // 拨打电话
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '0510-XXXXXXXX'
    })
  },

  // 打开地图导航
  openLocation() {
    wx.openLocation({
      latitude: 31.5,
      longitude: 120.3,
      name: '亿城不锈钢特种材料有限公司',
      address: '江苏省无锡市XX区XX路XX号',
      scale: 14
    })
  },

  // 标记点点击
  onMarkerTap(e) {
    this.openLocation()
  },

  // 姓名输入
  onNameChange(e) {
    this.setData({
      'form.name': e.detail
    })
  },
  
  // 电话输入
  onPhoneChange(e) {
    this.setData({
      'form.phone': e.detail
    })
  },
  
  // 内容输入
  onContentChange(e) {
    this.setData({
      'form.content': e.detail
    })
  },

  // 提交留言
  async onSubmit(e) {
    const formData = this.data.form
    
    // 验证姓名
    if (!formData.name) {
      wx.showToast({
        title: '请输入姓名',
        icon: 'none'
      })
      return
    }
    
    // 验证手机号
    if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }
    
    // 验证留言内容
    if (!formData.content) {
      wx.showToast({
        title: '请输入留言内容',
        icon: 'none'
      })
      return
    }
    
    // 提交留言
    wx.showLoading({ title: '提交中...' })
    
    try {
      await api.submitMessage(formData)
      wx.hideLoading()
      wx.showToast({
        title: '提交成功',
        icon: 'success'
      })
      // 清空表单
      this.setData({
        form: {
          name: '',
          phone: '',
          content: ''
        }
      })
    } catch (err) {
      wx.hideLoading()
      console.error('提交留言失败:', err)
      if (err.message === '登录已过期') {
        wx.showToast({ title: '请先登录', icon: 'none' })
      } else {
        wx.showToast({ title: '提交失败，请重试', icon: 'none' })
      }
    }
  }
})
