Page({
  data: {
    form: {
      name: '',
      phone: '',
      company: '',
      content: ''
    },
    servicePhone: '0510-XXXXXXXX',
    canSubmit: false
  },

  onInput(e) {
    const { field } = e.currentTarget.dataset
    const { value } = e.detail
    
    this.setData({
      [`form.${field}`]: value
    }, () => {
      this.checkCanSubmit()
    })
  },

  checkCanSubmit() {
    const { name, phone, content } = this.data.form
    const canSubmit = name.trim() && phone.trim() && content.trim()
    this.setData({ canSubmit })
  },

  submitMessage() {
    if (!this.data.canSubmit) {
      wx.showToast({
        title: '请填写完整信息',
        icon: 'none'
      })
      return
    }

    const { name, phone, company, content } = this.data.form

    // 验证手机号
    if (!/^1[3-9]\d{9}$/.test(phone) && !/^0\d{2,3}-?\d{7,8}$/.test(phone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    // 保存留言到本地存储
    let messages = wx.getStorageSync('messages') || []
    const message = {
      id: Date.now(),
      name,
      phone,
      company: company || '',
      content,
      createTime: this.formatTime(new Date()),
      status: '待回复'
    }
    messages.unshift(message)
    wx.setStorageSync('messages', messages)

    wx.showToast({
      title: '提交成功',
      icon: 'success',
      duration: 2000
    })

    // 清空表单
    this.setData({
      form: {
        name: '',
        phone: '',
        company: '',
        content: ''
      },
      canSubmit: false
    })

    // 延迟返回
    setTimeout(() => {
      wx.navigateBack()
    }, 1500)
  },

  formatTime(date) {
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hour = date.getHours().toString().padStart(2, '0')
    const minute = date.getMinutes().toString().padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  }
})
