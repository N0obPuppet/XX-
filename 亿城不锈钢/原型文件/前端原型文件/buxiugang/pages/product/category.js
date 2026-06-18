const api = require('../../utils/api.js')

Page({
  data: {
    searchValue: '',
    mainActiveIndex: 0,
    activeId: null,
    categories: [],
    loading: true
  },

  onLoad() {
    this.loadCategories()
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadCategories()
  },

  async loadCategories() {
    this.setData({ loading: true })
    try {
      const categoryTree = await api.getCategoryList()
      
      // 处理分类数据，转换为树形选择组件需要的格式
      const processedCategories = this.processCategoryTree(categoryTree)
      
      this.setData({
        categories: processedCategories,
        loading: false
      })
    } catch (err) {
      console.log('获取分类失败', err)
      wx.showToast({
        title: '获取分类失败',
        icon: 'none'
      })
      this.setData({ loading: false })
    }
  },

  // 处理分类树数据
  processCategoryTree(tree) {
    // 添加"全部"选项作为第一个
    const allOption = {
      id: 'all',
      text: '全部',
      children: [
        { text: '查看全部商品', id: 'all-products' }
      ]
    }
    
    // 将其他一级分类添加到"全部"的子选项中
    tree.forEach(item => {
      if (item.parent_id === 0) {
        allOption.children.push({
          text: item.name,
          id: `all-${item.id}`
        })
      }
    })
    
    // 处理一级分类及其子分类
    const mainCategories = tree
      .filter(item => item.parent_id === 0)
      .map(item => {
        const children = []
        
        // 添加"全部xxx"选项
        children.push({
          text: `全部${item.name}`,
          id: `${item.id}-all`
        })
        
        // 添加子分类
        if (item.children && item.children.length > 0) {
          item.children.forEach(child => {
            children.push({
              text: child.name,
              id: `${item.id}-${child.id}`
            })
          })
        }
        
        return {
          id: String(item.id),
          text: item.name,
          children: children
        }
      })
    
    return [allOption, ...mainCategories]
  },

  // 搜索
  onSearch(e) {
    const value = e.detail
    wx.navigateTo({
      url: `/pages/product/list?keyword=${value}`
    })
  },

  onSearchChange(e) {
    this.setData({
      searchValue: e.detail
    })
  },

  // 点击左侧导航
  onClickNav(e) {
    this.setData({
      mainActiveIndex: e.detail.index
    })
  },

  // 点击右侧选项
  onClickItem(e) {
    const { text, id } = e.detail
    
    // 处理"全部"分类的跳转
    if (id === 'all-products') {
      // 查看全部商品
      wx.navigateTo({
        url: '/pages/product/list'
      })
    } else if (id.startsWith('all-')) {
      // 从"全部"一级分类点击某个分类
      const categoryId = id.replace('all-', '')
      wx.navigateTo({
        url: `/pages/product/list?categoryId=${categoryId}`
      })
    } else if (id.endsWith('-all')) {
      // 查看某分类的全部商品
      const categoryId = id.replace('-all', '')
      wx.navigateTo({
        url: `/pages/product/list?categoryId=${categoryId}`
      })
    } else {
      // 点击具体材质，跳转到产品列表并筛选
      const parts = id.split('-')
      if (parts.length === 2) {
        const [categoryId, materialId] = parts
        wx.navigateTo({
          url: `/pages/product/list?categoryId=${categoryId}&material=${text}`
        })
      }
    }
  }
})
