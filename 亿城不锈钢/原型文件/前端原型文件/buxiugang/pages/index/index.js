const api = require('../../utils/api.js')

// 可用的分类图标图片列表（排除tabbar文件夹）
const CATEGORY_ICONS = [
  '/images/特种不锈钢材料供应.png',
  '/images/特种不锈钢材料供应 (1).png',
  '/images/特种不锈钢材料供应 (2).png',
  '/images/特种不锈钢材料供应 (3).png',
  '/images/特种不锈钢材料供应 (4).png',
  '/images/特种不锈钢材料供应 (5).png',
  '/images/特种不锈钢材料供应 (6).png',
  '/images/特种不锈钢材料供应 (7).png',
  '/images/特种不锈钢材料供应 (8).png',
  '/images/特种不锈钢材料供应 (9).png',
  '/images/1.png'
]

Page({
  data: {
    banners: [],
    categories: [],
    hotProducts: []
  },

  onLoad() {
    this.loadData()
  },

  onPullDownRefresh() {
    this.loadData().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadData()
  },

  async loadData() {
    // 获取轮播图
    try {
      const banners = await api.getBannerList()
      this.setData({ banners })
    } catch (err) {
      console.log('获取轮播图失败', err)
      this.setData({
        banners: [
          { id: 1, image: '/images/banner1.png', link: '' },
          { id: 2, image: '/images/banner2.png', link: '' },
          { id: 3, image: '/images/banner3.png', link: '' }
        ]
      })
    }

    // 获取产品分类
    try {
      const categoryTree = await api.getCategoryList()
      // 只取一级分类，并为每个分类分配图标
      const categories = this.processCategories(categoryTree)
      this.setData({ categories })
    } catch (err) {
      console.log('获取分类失败', err)
      // 使用默认数据
      this.setData({
        categories: [
          { id: 1, name: '板材', icon: '/images/特种不锈钢材料供应.png' },
          { id: 2, name: '卷材', icon: '/images/特种不锈钢材料供应 (1).png' },
          { id: 3, name: '管材', icon: '/images/特种不锈钢材料供应 (2).png' },
          { id: 4, name: '棒材', icon: '/images/特种不锈钢材料供应 (3).png' },
          { id: 5, name: '型材', icon: '/images/特种不锈钢材料供应 (4).png' },
          { id: 6, name: '高温合金', icon: '/images/特种不锈钢材料供应 (6).png' },
          { id: 7, name: '不锈钢丸', icon: '/images/特种不锈钢材料供应 (7).png' },
          { id: 8, name: '镍网', icon: '/images/特种不锈钢材料供应 (8).png' }
        ]
      })
    }

    // 获取热门产品
    try {
      const productData = await api.getProductList({ page: 1, page_size: 4 })
      const hotProducts = productData.list.map(p => ({
        id: p.id,
        name: p.name,
        material: p.material,
        specification: p.specification,
        stockStatus: p.stock_status === 1 ? '现货' : '订货',
        priceType: p.price_type === 1 ? '参考价' : '面议',
        price: p.price,
        images: p.images
      }))
      this.setData({ hotProducts })
    } catch (err) {
      console.log('获取产品失败', err)
      this.setData({ hotProducts: [] })
    }
  },

  // 处理分类数据，使用数据库中的icon字段
  processCategories(tree) {
    // 只取一级分类（parent_id = 0）
    const mainCategories = tree.filter(item => item.parent_id === 0)

    // 使用数据库返回的icon，如果没有则使用默认图标
    return mainCategories.map((item, index) => ({
      id: item.id,
      name: item.name,
      // 优先使用数据库的icon字段，没有则使用默认图标
      icon: item.icon || CATEGORY_ICONS[index % CATEGORY_ICONS.length],
      // 保留子分类信息（如果有）
      children: item.children || []
    }))
  },

  // 轮播图点击
  onBannerTap(e) {
    const link = e.currentTarget.dataset.link
    if (link) {
      wx.navigateTo({ url: link })
    }
  },

  // 页面跳转
  goToPage(e) {
    const url = e.currentTarget.dataset.url
    const tabBarPages = ['/pages/index/index', '/pages/product/category', '/pages/inquiry/quick', '/pages/user/index']
    if (tabBarPages.includes(url)) {
      wx.switchTab({ url })
    } else {
      wx.navigateTo({ url })
    }
  },

  // 跳转到产品列表
  goToProductList(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/list?categoryId=${id}`
    })
  },

  // 跳转到产品详情
  goToProductDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    })
  },

  // 拨打电话
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: '0510-88888888'
    })
  },

  // 打开地图导航
  openLocation() {
    wx.openLocation({
      latitude: 31.5,
      longitude: 120.3,
      name: '亿诚不锈钢特种材料有限公司',
      address: '江苏省无锡市新吴区不锈钢市场A区88号'
    })
  },

  // 联系客服
  contactCustomerService() {
    wx.openCustomerServiceChat({
      extInfo: { url: '' },
      corpId: '',
      success(res) {
        console.log('打开客服成功', res)
      },
      fail(err) {
        console.log('打开客服失败', err)
        wx.showToast({
          title: '客服功能开发中',
          icon: 'none'
        })
      }
    })
  }
})
