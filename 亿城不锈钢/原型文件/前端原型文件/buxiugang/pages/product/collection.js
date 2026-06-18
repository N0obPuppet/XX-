const api = require('../../utils/api.js')

Page({
  data: {
    collectionList: [],
    selectedItems: [],
    isAllSelected: false,
    selectedCount: 0,
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadCollectionList()
  },

  onShow() {
    this.loadCollectionList()
  },

  // 加载收藏列表
  loadCollectionList() {
    this.setData({ loading: true })
    
    api.getFavoriteList({
      page: this.data.page,
      page_size: this.data.pageSize
    })
      .then((res) => {
        // 转换数据格式
        const list = res.list.map(item => ({
          id: item.product_id,
          name: item.name,
          material: item.material,
          specification: item.specification,
          surface: item.surface,
          price: item.price,
          stockStatus: item.stock_status === 1 ? '现货' : '订货',
          images: item.images && item.images.length > 0 ? item.images : ['/images/特种不锈钢材料供应.png'],
          selected: false
        }))
        
        this.setData({ 
          collectionList: list,
          selectedItems: [],
          isAllSelected: false,
          selectedCount: 0,
          loading: false,
          hasMore: list.length < res.total
        })
      })
      .catch((err) => {
        console.error('获取收藏列表失败:', err)
        this.setData({ loading: false })
      })
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    })
  },

  // 取消收藏
  removeCollection(e) {
    const id = e.currentTarget.dataset.id
    
    wx.showLoading({ title: '处理中...' })
    
    api.removeFavorite({ product_id: id })
      .then(() => {
        wx.hideLoading()
        // 从列表中移除
        let collectionList = this.data.collectionList.filter(item => item.id !== id)
        this.setData({ collectionList })
        wx.showToast({ title: '已取消收藏', icon: 'success' })
        this.updateSelectedStatus()
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('取消收藏失败:', err)
        wx.showToast({ title: '操作失败', icon: 'none' })
      })
  },

  // 单个商品加入询价单
  addToInquiry(e) {
    const item = e.currentTarget.dataset.item
    
    wx.showLoading({ title: '提交中...' })
    
    // 构建询价数据
    const inquiryData = {
      product_id: item.id,
      product_name: item.name,
      material: item.material,
      specification: item.specification,
      quantity: 1,
      delivery_address: '',
      contact_name: '',
      contact_phone: '',
      remark: '从收藏页加入'
    }
    
    // 调用API提交
    api.submitInquiry(inquiryData)
      .then(() => {
        wx.hideLoading()
        wx.showToast({ title: '已加入询价单', icon: 'success' })
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('加入询价单失败:', err)
        wx.showToast({ title: '提交失败，请重试', icon: 'none' })
      })
  },

  // 全选/取消全选
  selectAll() {
    const isAllSelected = !this.data.isAllSelected
    const collectionList = this.data.collectionList.map(item => ({
      ...item,
      selected: isAllSelected
    }))
    const selectedItems = isAllSelected ? [...collectionList] : []
    
    this.setData({
      collectionList,
      isAllSelected,
      selectedItems,
      selectedCount: selectedItems.length
    })
  },

  // 更新选中状态
  updateSelectedStatus() {
    const selectedItems = this.data.collectionList.filter(item => item.selected)
    const isAllSelected = selectedItems.length === this.data.collectionList.length && this.data.collectionList.length > 0
    
    this.setData({
      selectedItems,
      isAllSelected,
      selectedCount: selectedItems.length
    })
  },

  // 一键询价
  inquiryAll() {
    if (this.data.selectedCount === 0) {
      wx.showToast({ title: '请先选择商品', icon: 'none' })
      return
    }

    wx.showLoading({ title: '提交中...' })
    
    // 逐个提交选中的商品
    const promises = this.data.selectedItems.map(item => {
      const inquiryData = {
        product_id: item.id,
        product_name: item.name,
        material: item.material,
        specification: item.specification,
        quantity: 1,
        delivery_address: '',
        contact_name: '',
        contact_phone: '',
        remark: '从收藏页批量加入'
      }
      return api.submitInquiry(inquiryData)
    })
    
    Promise.all(promises)
      .then(() => {
        wx.hideLoading()
        wx.showToast({ 
          title: `已添加${this.data.selectedCount}件商品`, 
          icon: 'success'
        })
        // 跳转到询价列表页面
        setTimeout(() => {
          wx.navigateTo({
            url: '/pages/inquiry/my-list'
          })
        }, 1000)
      })
      .catch((err) => {
        wx.hideLoading()
        console.error('批量加入询价单失败:', err)
        wx.showToast({ title: '提交失败，请重试', icon: 'none' })
      })
  },

  goToProduct() {
    wx.switchTab({
      url: '/pages/product/category'
    })
  }
})
