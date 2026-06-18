const api = require('../../utils/api.js')

Page({
  data: {
    addressList: [],
    loading: false,
    defaultAddressId: null
  },

  onLoad() {
    this.loadAddressList()
  },

  onShow() {
    this.loadAddressList()
  },

  // 加载地址列表
  async loadAddressList() {
    this.setData({ loading: true })
    
    try {
      const addressList = await api.get('/address/list')
      const defaultAddress = addressList.find(item => item.is_default === 1)
      this.setData({
        addressList: addressList || [],
        defaultAddressId: defaultAddress ? defaultAddress.id : null,
        loading: false
      })
    } catch (error) {
      console.error('加载地址列表失败:', error)
      // 如果是401错误，会由api.js自动处理
      if (error.message !== '登录已过期') {
        wx.showToast({ title: '网络错误', icon: 'none' })
      }
      this.setData({ loading: false })
    }
  },

  // 添加新地址
  addAddress() {
    wx.navigateTo({
      url: '/pages/user/address-edit'
    })
  },

  // 编辑地址
  editAddress(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/user/address-edit?id=${id}`
    })
  },

  // 删除地址
  async deleteAddress(e) {
    const id = e.currentTarget.dataset.id
    
    const res = await wx.showModal({
      title: '提示',
      content: '确定要删除该地址吗？'
    })
    
    if (res.confirm) {
      try {
        await api.post(`/address/delete/${id}`)
        wx.showToast({ title: '删除成功', icon: 'success' })
        this.loadAddressList()
      } catch (error) {
        console.error('删除地址失败:', error)
        wx.showToast({ title: '删除失败', icon: 'none' })
      }
    }
  },

  // 设置默认地址
  async setDefaultAddress(e) {
    const id = e.currentTarget.dataset.id
    
    try {
      await api.post(`/address/set-default/${id}`)
      wx.showToast({ title: '已设为默认', icon: 'success' })
      this.loadAddressList()
    } catch (error) {
      console.error('设置默认地址失败:', error)
      wx.showToast({ title: '设置失败', icon: 'none' })
    }
  },

  // 选择地址（从下单页面跳转过来时）
  selectAddress(e) {
    const id = e.currentTarget.dataset.id
    const address = this.data.addressList.find(item => item.id === id)
    
    if (address) {
      // 将选择的地址传回上一页
      const pages = getCurrentPages()
      const prevPage = pages[pages.length - 2]
      if (prevPage && prevPage.setSelectedAddress) {
        prevPage.setSelectedAddress(address)
        wx.navigateBack()
      }
    }
  }
})
