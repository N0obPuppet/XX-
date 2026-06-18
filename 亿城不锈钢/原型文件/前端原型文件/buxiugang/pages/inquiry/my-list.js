const api = require('../../utils/api.js')

Page({
  data: {
    activeTab: '',
    inquiryList: [],
    loading: false,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadInquiryList()
  },

  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadInquiryList()
    }
  },

  onPullDownRefresh() {
    this.setData({
      page: 1,
      inquiryList: [],
      hasMore: true
    })
    this.loadInquiryList().then(() => {
      wx.stopPullDownRefresh()
    })
  },

  // 状态映射：中文 -> 数字
  getStatusCode(statusName) {
    const codeMap = {
      '待报价': 0,
      '已报价': 1,
      '已关闭': 2
    }
    return codeMap[statusName]
  },

  // 加载询价单列表
  loadInquiryList() {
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
      
      // 如果有状态筛选，添加状态参数（转换为数字）
      if (this.data.activeTab) {
        const statusCode = this.getStatusCode(this.data.activeTab)
        if (statusCode !== undefined) {
          params.status = statusCode
        }
      }
      
      api.getMyInquiryList(params)
        .then((res) => {
          // 转换数据格式
          const list = res.list.map(item => ({
            id: item.inquiry_no || item.id,
            material: item.material,
            specification: item.specification,
            quantity: item.quantity,
            status: this.formatStatus(item.status),
            createTime: this.formatTime(item.create_time),
            quotePrice: item.quoted_price
          }))
          
          const newList = this.data.page === 1 ? list : [...this.data.inquiryList, ...list]
          
          this.setData({
            inquiryList: newList,
            page: this.data.page + 1,
            loading: false,
            hasMore: newList.length < res.total
          })
          resolve()
        })
        .catch((err) => {
          console.error('获取询价单列表失败:', err)
          this.setData({ loading: false })
          resolve()
        })
    })
  },

  // 格式化状态
  formatStatus(status) {
    const statusMap = {
      0: '待报价',
      1: '已报价',
      2: '已关闭'
    }
    return statusMap[status] || '待报价'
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

  // 标签切换
  onTabChange(e) {
    this.setData({
      activeTab: e.detail.name,
      page: 1,
      inquiryList: [],
      hasMore: true
    })
    this.loadInquiryList()
  },

  // 获取状态标签类型
  getStatusType(status) {
    const map = {
      '待报价': 'warning',
      '已报价': 'success',
      '已关闭': 'default'
    }
    return map[status] || 'default'
  },

  // 支付按钮点击
  async onPay(e) {
    const id = e.currentTarget.dataset.id
    
    const res = await wx.showModal({
      title: '确认支付',
      content: '确定要支付该询价单吗？'
    })
    
    if (res.confirm) {
      try {
        wx.showLoading({ title: '处理中...' })
        
        // 调用API更新状态为已关闭
        await api.post('/inquiry/pay', { inquiry_no: id })
        
        wx.hideLoading()
        wx.showToast({ title: '支付成功', icon: 'success' })
        
        // 刷新列表
        this.setData({ page: 1, inquiryList: [] })
        this.loadInquiryList()
      } catch (err) {
        wx.hideLoading()
        console.error('支付失败:', err)
        wx.showToast({ title: '支付失败', icon: 'none' })
      }
    }
  }
})
