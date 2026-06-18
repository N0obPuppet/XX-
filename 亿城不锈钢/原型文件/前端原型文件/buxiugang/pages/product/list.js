const api = require('../../utils/api.js')

Page({
  data: {
    products: [],
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10,
    categoryId: '',
    filter: {
      material: '',
      surface: '',
      stock: '',
      keyword: ''
    },
    materialOptions: [
      { text: '全部材质', value: '' },
      { text: '304', value: '304' },
      { text: '316L', value: '316L' },
      { text: '321', value: '321' },
      { text: '310S', value: '310S' },
      { text: '2205', value: '2205' },
      { text: '2507', value: '2507' }
    ],
    surfaceOptions: [
      { text: '全部表面', value: '' },
      { text: '2B', value: '2B' },
      { text: 'BA', value: 'BA' },
      { text: 'NO.1', value: 'NO.1' },
      { text: '拉丝', value: '拉丝' },
      { text: '镜面', value: '镜面' }
    ],
    stockOptions: [
      { text: '全部', value: '' },
      { text: '现货', value: '1' },
      { text: '订货', value: '0' }
    ]
  },

  onLoad(options) {
    // 获取页面参数
    if (options.categoryId) {
      this.setData({
        categoryId: options.categoryId
      })
      
      // 动态设置导航栏标题（先从现有数据查，查不到则不设，由loadProducts返回后补充）
      const categoryData = {
        '1': { name: '板材', materials: ['304', '316L', '321', '310S', '2205', '2507'] },
        '2': { name: '卷材', materials: ['304', '316L', '201', '430'] },
        '3': { name: '管材', materials: ['304', '316L', '321', '310S'] },
        '4': { name: '棒材', materials: ['304', '316L', '303', '630'] },
        '5': { name: '型材', materials: ['角钢', '槽钢', '工字钢', '扁钢'] },
        '6': { name: '高温合金', materials: ['GH4169', 'GH3128', 'GH3044', 'GH2132'] },
        '7': { name: '不锈钢丸', materials: ['410', '430', '304'] },
        '8': { name: '镍网', materials: ['纯镍网', '镍铬合金网'] }
      }
      
      const currentCategory = categoryData[options.categoryId]
      if (currentCategory) {
        wx.setNavigationBarTitle({
          title: currentCategory.name
        })
        
        const materialOptions = [
          { text: '全部材质', value: '' },
          ...currentCategory.materials.map(m => ({ text: m, value: m }))
        ]
        this.setData({ materialOptions })
      } else {
        // 如果是新分类，尝试获取分类信息
        this.updateCategoryInfo(options.categoryId)
      }
    }
    // ... 后面的逻辑保持不变 ...
    if (options.keyword) {
      this.setData({
        'filter.keyword': options.keyword
      })
    }
    if (options.material) {
      this.setData({
        'filter.material': options.material
      })
    }
    this.loadProducts()
  },

  // 动态更新分类信息（针对新分类）
  async updateCategoryInfo(id) {
    try {
      const tree = await api.getCategoryList()
      const findCategory = (nodes, targetId) => {
        for (const node of nodes) {
          if (String(node.id) === String(targetId)) return node
          if (node.children) {
            const found = findCategory(node.children, targetId)
            if (found) return found
          }
        }
        return null
      }
      const category = findCategory(tree, id)
      if (category) {
        wx.setNavigationBarTitle({ title: category.name })
        // 如果有子分类，将子分类作为材质选项
        if (category.children && category.children.length > 0) {
          const materialOptions = [
            { text: '全部材质', value: '' },
            ...category.children.map(c => ({ text: c.name, value: c.name }))
          ]
          this.setData({ materialOptions })
        }
      }
    } catch (e) {
      console.log('获取分类详情失败', e)
    }
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadProducts()
    }
  },

  onPullDownRefresh() {
    this.setData({
      page: 1,
      products: [],
      hasMore: true
    })
    this.loadProducts().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  async loadProducts() {
    if (this.data.loading) return
    
    this.setData({ loading: true })
    
    try {
      const { categoryId, filter, page, pageSize } = this.data
      
      // 构建请求参数
      const params = {
        page: page,
        page_size: pageSize
      }
      
      if (categoryId) {
        params.category_id = categoryId
      }
      if (filter.material) {
        params.material = filter.material
      }
      if (filter.surface) {
        params.surface = filter.surface
      }
      if (filter.stock) {
        params.stock_status = filter.stock
      }
      if (filter.keyword) {
        params.keyword = filter.keyword
      }
      
      const res = await api.getProductList(params)
      
      // 转换数据格式
      const products = res.list.map(p => ({
        id: p.id,
        categoryId: p.category_id,
        name: p.name,
        material: p.material,
        specification: p.specification,
        surface: p.surface,
        stockStatus: p.stock_status === 1 ? '现货' : '订货',
        priceType: p.price_type === 1 ? '参考价' : '面议',
        price: p.price,
        images: p.images && p.images.length > 0 ? p.images : ['/images/特种不锈钢材料供应.png']
      }))
      
      const newProducts = page === 1 ? products : [...this.data.products, ...products]
      
      this.setData({
        products: newProducts,
        page: page + 1,
        loading: false,
        hasMore: products.length === pageSize
      })
    } catch (err) {
      console.log('获取产品列表失败', err)
      this.setData({ loading: false })
      
      // 使用默认数据
      const mockProducts = [
        {
          id: 1,
          categoryId: '1',
          name: '304不锈钢冷轧板',
          material: '304',
          specification: '2.0×1219×2438',
          surface: '2B',
          stockStatus: '现货',
          priceType: '参考价',
          price: 18500,
          images: ['/images/特种不锈钢材料供应.png']
        },
        {
          id: 2,
          categoryId: '1',
          name: '316L不锈钢板',
          material: '316L',
          specification: '3.0×1500×3000',
          surface: 'NO.1',
          stockStatus: '订货',
          priceType: '面议',
          images: ['/images/特种不锈钢材料供应 (1).png']
        }
      ]
      
      this.setData({
        products: mockProducts,
        loading: false,
        hasMore: false
      })
    }
  },

  // 材质筛选
  onMaterialChange(e) {
    this.setData({
      'filter.material': e.detail,
      page: 1,
      products: []
    })
    this.loadProducts()
  },

  // 表面筛选
  onSurfaceChange(e) {
    this.setData({
      'filter.surface': e.detail,
      page: 1,
      products: []
    })
    this.loadProducts()
  },

  // 库存筛选
  onStockChange(e) {
    this.setData({
      'filter.stock': e.detail,
      page: 1,
      products: []
    })
    this.loadProducts()
  },

  // 跳转到详情
  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    })
  },

  // 加入询价单
  addToInquiry(e) {
    const item = e.currentTarget.dataset.item
    // 获取本地询价单
    let inquiryList = wx.getStorageSync('inquiryList') || []
    
    // 检查是否已存在
    const exists = inquiryList.some(p => p.id === item.id)
    if (exists) {
      wx.showToast({
        title: '已在询价单中',
        icon: 'none'
      })
      return
    }
    
    // 添加到询价单
    inquiryList.push(item)
    wx.setStorageSync('inquiryList', inquiryList)
    
    wx.showToast({
      title: '已加入询价单',
      icon: 'success'
    })
  }
})
