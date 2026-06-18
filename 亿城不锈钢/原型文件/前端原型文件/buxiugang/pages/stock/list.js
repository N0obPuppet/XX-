const api = require('../../utils/api.js')

Page({
  data: {
    stockList: [],
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    filter: {
      material: '',
      warehouse: '',
      sort: 'latest'
    },
    materialOptions: [
      { text: '全部材质', value: '' },
      { text: '304', value: '304' },
      { text: '316L', value: '316L' },
      { text: '321', value: '321' },
      { text: '2205', value: '2205' }
    ],
    warehouseOptions: [
      { text: '全部仓库', value: '' },
      { text: 'A仓库', value: 'A仓库' },
      { text: 'B仓库', value: 'B仓库' },
      { text: 'C仓库', value: 'C仓库' }
    ],
    sortOptions: [
      { text: '最新发布', value: 'latest' },
      { text: '价格从低到高', value: 'price-asc' },
      { text: '价格从高到低', value: 'price-desc' },
      { text: '库存从多到少', value: 'quantity-desc' }
    ]
  },

  onLoad() {
    this.loadStockList()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadStockList()
    }
  },

  onPullDownRefresh() {
    this.setData({
      page: 1,
      stockList: [],
      hasMore: true
    })
    this.loadStockList().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  async loadStockList() {
    if (this.data.loading) return
    
    this.setData({ loading: true })
    
    try {
      const { filter, page, pageSize } = this.data
      
      // 构建请求参数
      const params = {
        page: page,
        page_size: pageSize
      }
      
      if (filter.material) {
        params.material = filter.material
      }
      if (filter.warehouse) {
        params.warehouse = filter.warehouse
      }
      
      const res = await api.getStockList(params)
      
      // 转换数据格式
      let stockList = res.list.map(item => ({
        id: item.id,
        material: item.material,
        specification: item.specification,
        quantity: item.quantity,
        price: item.price,
        saleType: item.sale_type === 1 ? '可零切' : '整卷',
        warehouse: item.warehouse,
        createTime: item.create_time,
        productId: item.product_id
      }))
      
      // 客户端排序（因为API可能不支持所有排序方式）
      if (filter.sort === 'price-asc') {
        stockList.sort((a, b) => a.price - b.price)
      } else if (filter.sort === 'price-desc') {
        stockList.sort((a, b) => b.price - a.price)
      } else if (filter.sort === 'quantity-desc') {
        stockList.sort((a, b) => b.quantity - a.quantity)
      }
      
      const newList = page === 1 ? stockList : [...this.data.stockList, ...stockList]
      
      this.setData({
        stockList: newList,
        page: page + 1,
        loading: false,
        hasMore: stockList.length === pageSize
      })
    } catch (err) {
      console.log('获取库存列表失败', err)
      this.setData({ loading: false })
      wx.showToast({
        title: '获取库存失败',
        icon: 'none'
      })
    }
  },

  onSortChange(e) {
    this.setData({
      'filter.sort': e.detail,
      page: 1,
      stockList: []
    })
    this.loadStockList()
  },

  onMaterialChange(e) {
    this.setData({
      'filter.material': e.detail,
      page: 1,
      stockList: []
    })
    this.loadStockList()
  },

  onWarehouseChange(e) {
    this.setData({
      'filter.warehouse': e.detail,
      page: 1,
      stockList: []
    })
    this.loadStockList()
  },

  async addToInquiry(e) {
    const item = e.currentTarget.dataset.item
    
    // 检查是否已登录
    const token = wx.getStorageSync('token')
    if (!token) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再加入询价单',
        confirmText: '去登录',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({ url: '/pages/user/login' })
          }
        }
      })
      return
    }
    
    wx.showLoading({ title: '提交中...' })
    
    try {
      // 获取用户默认地址
      const addressList = await api.get('/address/list')
      console.log('地址列表:', addressList)
      
      // 如果没有地址，提示用户添加
      if (!addressList || addressList.length === 0) {
        wx.hideLoading()
        const res = await wx.showModal({
          title: '提示',
          content: '您还没有添加收货地址，是否前往添加？',
          confirmText: '去添加'
        })
        if (res.confirm) {
          wx.navigateTo({ url: '/pages/user/address-edit' })
        }
        return
      }
      
      const defaultAddress = addressList.find(addr => addr.is_default === 1) || addressList[0]
      console.log('默认地址:', defaultAddress)
      
      // 构建询价数据，自动填写地址信息
      const inquiryData = {
        product_id: item.id,
        product_name: item.material + ' ' + item.specification,
        material: item.material,
        specification: item.specification,
        quantity: item.quantity || 1,
        delivery_address: defaultAddress ? `${defaultAddress.province}${defaultAddress.city}${defaultAddress.district}${defaultAddress.detail}` : '',
        contact_name: defaultAddress ? defaultAddress.name : '',
        contact_phone: defaultAddress ? defaultAddress.phone : '',
        company_name: '',
        remark: '来自现货库存'
      }
      
      console.log('提交的询价数据:', inquiryData)
      
      // 调用API提交询价单
      await api.submitInquiry(inquiryData)
      
      wx.hideLoading()
      wx.showToast({
        title: '询价成功',
        icon: 'success'
      })
    } catch (err) {
      wx.hideLoading()
      console.error('提交询价失败:', err)
      if (err.message === '登录已过期') {
        wx.showToast({ title: '请先登录', icon: 'none' })
      } else {
        wx.showToast({ title: '询价失败', icon: 'none' })
      }
    }
  },

  quickInquiry(e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: `/pages/inquiry/quick?material=${item.material}&specification=${item.specification}`
    })
  }
})
