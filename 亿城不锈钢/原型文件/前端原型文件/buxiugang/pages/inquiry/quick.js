const api = require('../../utils/api.js')

Page({
  data: {
    form: {
      productName: '',
      material: '',
      specification: '',
      quantity: '',
      deliveryAddress: '',
      contactName: '',
      contactPhone: '',
      companyName: '',
      remark: ''
    }
  },

  onLoad(options) {
    // 如果带产品信息过来，自动填充
    if (options.productId) {
      this.setData({
        'form.productName': options.productName || '',
        'form.productId': options.productId
      })
    }
  },

  // 输入处理 - 使用 change 事件
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail
    this.setData({
      [`form.${field}`]: value
    })
  },

  onSubmit(e) {
    const formData = this.data.form

    // 验证产品名称
    if (!formData.productName || formData.productName.trim() === '') {
      wx.showToast({
        title: '请输入产品名称',
        icon: 'none'
      })
      return
    }

    // 验证材质
    if (!formData.material || formData.material.trim() === '') {
      wx.showToast({
        title: '请输入材质',
        icon: 'none'
      })
      return
    }

    // 验证规格
    if (!formData.specification || formData.specification.trim() === '') {
      wx.showToast({
        title: '请输入规格',
        icon: 'none'
      })
      return
    }

    // 验证数量
    if (!formData.quantity || formData.quantity.trim() === '') {
      wx.showToast({
        title: '请输入数量',
        icon: 'none'
      })
      return
    }

    // 验证联系人
    if (!formData.contactName || formData.contactName.trim() === '') {
      wx.showToast({
        title: '请输入联系人姓名',
        icon: 'none'
      })
      return
    }

    // 验证手机号
    if (!formData.contactPhone || formData.contactPhone.trim() === '') {
      wx.showToast({
        title: '请输入联系电话',
        icon: 'none'
      })
      return
    }

    if (!/^1[3-9]\d{9}$/.test(formData.contactPhone)) {
      wx.showToast({
        title: '请输入正确的手机号',
        icon: 'none'
      })
      return
    }

    this.submitInquiry(formData)
  },

  submitInquiry(data) {
    wx.showLoading({ title: '提交中...' })

    // 构建提交数据
    const submitData = {
      product_name: data.productName,
      material: data.material,
      specification: data.specification,
      quantity: data.quantity,
      delivery_address: data.deliveryAddress,
      contact_name: data.contactName,
      contact_phone: data.contactPhone,
      company_name: data.companyName || '',
      remark: data.remark || ''
    }

    // 如果有产品ID，也带上
    if (data.productId) {
      submitData.product_id = data.productId
    }

    // 调用API提交
    api.submitInquiry(submitData)
      .then(() => {
        wx.hideLoading()
        wx.showToast({
          title: '提交成功',
          icon: 'success'
        })

        // 跳转到询价列表
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/inquiry/my-list'
          })
        }, 1500)
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('提交询价失败:', err)
        wx.showToast({
          title: '提交失败，请重试',
          icon: 'none'
        })
      })
  }
})
