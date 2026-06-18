const api = require('../../utils/api.js')

Page({
  data: {
    id: null,
    name: '',
    phone: '',
    province: '',
    city: '',
    district: '',
    detail: '',
    isDefault: false,
    region: []
  },

  onLoad(options) {
    if (options.id) {
      // 编辑模式
      this.loadAddress(options.id)
      wx.setNavigationBarTitle({ title: '编辑地址' })
    } else {
      wx.setNavigationBarTitle({ title: '添加地址' })
    }
  },

  // 加载地址信息
  async loadAddress(id) {
    try {
      const addressList = await api.get('/address/list')
      const address = addressList.find(item => item.id == id)
      
      if (address) {
        this.setData({
          id: address.id,
          name: address.name,
          phone: address.phone,
          province: address.province,
          city: address.city,
          district: address.district,
          detail: address.detail,
          isDefault: address.is_default === 1,
          region: [address.province, address.city, address.district]
        })
      }
    } catch (error) {
      console.error('加载地址失败:', error)
      wx.showToast({ title: '加载失败', icon: 'none' })
    }
  },

  // 输入姓名
  onNameInput(e) {
    this.setData({ name: e.detail })
  },

  // 输入手机号
  onPhoneInput(e) {
    this.setData({ phone: e.detail })
  },

  // 选择地区
  onRegionChange(e) {
    const region = e.detail.value
    this.setData({
      region,
      province: region[0],
      city: region[1],
      district: region[2]
    })
  },

  // 输入详细地址
  onDetailInput(e) {
    this.setData({ detail: e.detail })
  },

  // 切换默认地址
  onDefaultChange(e) {
    this.setData({ isDefault: e.detail })
  },

  // 保存地址
  async saveAddress() {
    const { id, name, phone, province, city, district, detail, isDefault } = this.data
    
    // 验证
    if (!name || !name.trim()) {
      wx.showToast({ title: '请输入收货人姓名', icon: 'none' })
      return
    }
    if (!phone || !phone.trim()) {
      wx.showToast({ title: '请输入手机号', icon: 'none' })
      return
    }
    if (!/^1[3-9]\d{9}$/.test(phone)) {
      wx.showToast({ title: '请输入正确的手机号', icon: 'none' })
      return
    }
    if (!province || !city || !district) {
      wx.showToast({ title: '请选择所在地区', icon: 'none' })
      return
    }
    if (!detail || !detail.trim()) {
      wx.showToast({ title: '请输入详细地址', icon: 'none' })
      return
    }
    
    const addressData = {
      name: name.trim(),
      phone: phone.trim(),
      province,
      city,
      district,
      detail: detail.trim(),
      is_default: isDefault
    }
    
    try {
      if (id) {
        // 编辑模式
        await api.post(`/address/update/${id}`, addressData)
        wx.showToast({
          title: '修改成功',
          icon: 'success',
          success: () => {
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          }
        })
      } else {
        // 添加模式
        await api.post('/address/add', addressData)
        wx.showToast({
          title: '添加成功',
          icon: 'success',
          success: () => {
            setTimeout(() => {
              wx.navigateBack()
            }, 1500)
          }
        })
      }
    } catch (error) {
      console.error('保存地址失败:', error)
      wx.showToast({ title: error.message || '保存失败', icon: 'none' })
    }
  }
})
