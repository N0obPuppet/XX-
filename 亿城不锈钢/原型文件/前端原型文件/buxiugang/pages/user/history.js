const api = require('../../utils/api.js')

Page({
  data: {
    historyList: [],
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadHistoryList()
  },

  onShow() {
    this.loadHistoryList()
  },

  // 加载浏览历史列表
  loadHistoryList() {
    this.setData({ loading: true })
    
    api.getHistoryList({
      page: this.data.page,
      page_size: this.data.pageSize
    })
      .then((res) => {
        // 转换数据格式
        const list = res.list.map(item => ({
          id: item.product_id,
          name: item.product_name,
          image: item.product_image || '/images/特种不锈钢材料供应.png',
          viewTime: this.formatTime(item.view_time)
        }))
        
        this.setData({ 
          historyList: list,
          loading: false,
          hasMore: list.length < res.total
        })
      })
      .catch((err) => {
        console.error('获取浏览历史失败:', err)
        this.setData({ loading: false })
      })
  },

  // 格式化时间
  formatTime(timeStr) {
    if (!timeStr) return ''
    const date = new Date(timeStr)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hour = date.getHours().toString().padStart(2, '0')
    const minute = date.getMinutes().toString().padStart(2, '0')
    return `${month}-${day} ${hour}:${minute}`
  },

  goToDetail(e) {
    const id = e.currentTarget.dataset.id
    wx.navigateTo({
      url: `/pages/product/detail?id=${id}`
    })
  },

  clearHistory() {
    wx.showModal({
      title: '提示',
      content: '确定要清空浏览记录吗？',
      success: (res) => {
        if (res.confirm) {
          api.clearHistory()
            .then(() => {
              this.setData({ historyList: [] })
              wx.showToast({ title: '已清空', icon: 'success' })
            })
            .catch((err) => {
              console.error('清空浏览记录失败:', err)
            })
        }
      }
    })
  },

  goToProduct() {
    wx.switchTab({
      url: '/pages/product/category'
    })
  }
})
