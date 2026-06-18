const api = require('../../utils/api.js')

Page({
  data: {
    activeTab: '',
    processList: [],
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadProcessList()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadProcessList()
    }
  },

  onPullDownRefresh() {
    this.setData({
      page: 1,
      processList: [],
      hasMore: true
    })
    this.loadProcessList().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  loadProcessList() {
    return new Promise((resolve) => {
      if (this.data.loading) {
        resolve()
        return
      }
      
      this.setData({ loading: true })
      
      // 调用API获取数据
      const params = {
        page: this.data.page,
        page_size: this.data.pageSize
      }
      
      // 如果有状态筛选，添加状态参数
      if (this.data.activeTab) {
        params.status = this.data.activeTab
      }
      
      api.getMyProcessList(params)
        .then((res) => {
          // 转换数据格式
          const list = res.list.map(item => {
            // 解析process_types字段
            let processTypes = []
            try {
              if (item.process_types) {
                processTypes = typeof item.process_types === 'string' 
                  ? JSON.parse(item.process_types) 
                  : item.process_types
              }
            } catch (e) {
              processTypes = []
            }
            
            return {
              id: item.order_no || item.id,
              processTypes: processTypes,
              material: item.material,
              quantity: item.quantity,
              status: this.formatStatus(item.status),
              createTime: this.formatTime(item.create_time),
              price: item.quoted_price
            }
          })
          
          const newList = this.data.page === 1 ? list : [...this.data.processList, ...list]
          
          this.setData({
            processList: newList,
            page: this.data.page + 1,
            loading: false,
            hasMore: newList.length < res.total
          })
          resolve()
        })
        .catch((err) => {
          console.error('获取加工单列表失败:', err)
          this.setData({ loading: false })
          resolve()
        })
    })
  },

  // 格式化状态
  formatStatus(status) {
    const statusMap = {
      0: '待受理',
      1: '已报价',
      2: '生产中',
      3: '已完成'
    }
    return statusMap[status] || '待受理'
  },

  // 格式化时间
  formatTime(time) {
    if (!time) return ''
    const date = new Date(time)
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, '0')
    const day = String(date.getDate()).padStart(2, '0')
    const hour = String(date.getHours()).padStart(2, '0')
    const minute = String(date.getMinutes()).padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  },

  onTabChange(e) {
    this.setData({
      activeTab: e.detail.name,
      page: 1,
      processList: [],
      hasMore: true
    })
    this.loadProcessList()
  },

  getStatusType(status) {
    const map = {
      '待受理': 'warning',
      '已报价': 'primary',
      '生产中': 'success',
      '已完成': 'default'
    }
    return map[status] || 'default'
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/process/detail?id=${id}`
    })
  },

  goToOrder() {
    wx.navigateTo({
      url: '/pages/process/order'
    })
  }
})
