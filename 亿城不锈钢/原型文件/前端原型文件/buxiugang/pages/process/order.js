const api = require('../../utils/api.js')

Page({
  data: {
    form: {
      material: '',
      size: '',
      quantity: '',
      tolerance: '',
      surface: '',
      deliveryDate: '',
      usage: '',
      contactName: '',
      contactPhone: '',
      companyName: '',
      remark: ''
    },
    processTypes: [],
    processTypesText: '',
    fileList: [],
    showProcessType: false,
    showDate: false,
    currentDate: new Date().getTime(),
    minDate: new Date().getTime(),
    processTypeColumns: ['切割', '折弯', '焊接', '抛光', '拉丝', '冲孔', '激光切割', '非标件加工']
  },

  onLoad() {
    // 页面加载
  },

  // 显示加工类型选择
  showProcessTypePicker() {
    this.setData({ showProcessType: true })
  },

  closeProcessTypePicker() {
    this.setData({ showProcessType: false })
  },

  onProcessTypeConfirm(e) {
    const { value, index } = e.detail
    this.setData({
      processTypes: [value],
      processTypesText: value,
      showProcessType: false
    })
  },

  // 显示日期选择
  showDatePicker() {
    this.setData({ showDate: true })
  },

  closeDatePicker() {
    this.setData({ showDate: false })
  },

  onDateConfirm(e) {
    const date = new Date(e.detail)
    const dateStr = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    this.setData({
      'form.deliveryDate': dateStr,
      showDate: false
    })
  },

  // 文件上传
  afterRead(e) {
    const { file } = e.detail
    // 模拟上传
    wx.showLoading({ title: '上传中...' })
    setTimeout(() => {
      const newFile = { url: file.url, name: file.name || '图纸文件' }
      this.setData({
        fileList: [...this.data.fileList, newFile]
      })
      wx.hideLoading()
      wx.showToast({ title: '上传成功', icon: 'success' })
    }, 1000)
  },

  deleteFile(e) {
    const { index } = e.detail
    const fileList = this.data.fileList.filter((_, i) => i !== index)
    this.setData({ fileList })
  },

  // 输入处理 - 使用 change 事件
  onInputChange(e) {
    const field = e.currentTarget.dataset.field
    const value = e.detail
    this.setData({
      [`form.${field}`]: value
    })
  },

  // 提交表单
  onSubmit(e) {
    const formData = this.data.form

    // 验证加工类型
    if (this.data.processTypes.length === 0) {
      wx.showToast({
        title: '请选择加工类型',
        icon: 'none'
      })
      return
    }

    // 验证材质要求
    if (!formData.material || formData.material.trim() === '') {
      wx.showToast({
        title: '请输入材质要求',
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

    // 验证交货时间
    if (!formData.deliveryDate) {
      wx.showToast({
        title: '请选择交货时间',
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

    // 构建提交数据
    const submitData = {
      material: formData.material,
      specification: formData.size || '',
      process_type: this.data.processTypes[0],
      quantity: formData.quantity,
      tolerance: formData.tolerance || '',
      surface_req: formData.surface || '',
      delivery_date: formData.deliveryDate,
      usage: formData.usage || '',
      contact_name: formData.contactName,
      contact_phone: formData.contactPhone,
      company_name: formData.companyName || '',
      remark: formData.remark || '',
      drawings: this.data.fileList.map(f => f.url)
    }

    this.submitOrder(submitData)
  },

  submitOrder(data) {
    wx.showLoading({ title: '提交中...' })

    // 调用API提交
    api.submitProcess(data)
      .then(() => {
        wx.hideLoading()
        wx.showToast({
          title: '提交成功',
          icon: 'success'
        })

        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/process/my-list'
          })
        }, 1500)
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('提交加工单失败:', err)
        wx.showToast({
          title: '提交失败，请重试',
          icon: 'none'
        })
      })
  }
})
