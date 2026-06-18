const api = require('../../utils/api.js')

Page({
  data: {
    order: {},
    steps: [
      { text: '待受理' },
      { text: '已报价' },
      { text: '生产中' },
      { text: '已完成' }
    ],
    activeStep: 0,
    loading: false
  },

  onLoad(options) {
    const id = options.id
    this.loadOrderDetail(id)
  },

  loadOrderDetail(id) {
    this.setData({ loading: true })
    
    api.getProcessDetail(id)
      .then((data) => {
        // 解析process_types字段
        let processTypes = []
        try {
          if (data.process_types) {
            processTypes = typeof data.process_types === 'string' 
              ? JSON.parse(data.process_types) 
              : data.process_types
          }
        } catch (e) {
          processTypes = []
        }
        
        // 格式化订单数据
        const order = {
          id: data.id,
          orderNo: data.order_no,
          processTypes: processTypes,
          material: data.material,
          specification: data.specification,
          quantity: data.quantity,
          tolerance: data.tolerance,
          surface: data.surface_req,
          deliveryDate: data.delivery_date,
          usage: data.usage,
          contactName: data.contact_name,
          contactPhone: data.contact_phone,
          companyName: data.company_name,
          remark: data.remark,
          status: this.formatStatus(data.status),
          statusCode: data.status,
          price: data.quoted_price,
          quoteRemark: data.quoted_remark,
          createTime: this.formatTime(data.create_time),
          quotedTime: this.formatTime(data.quoted_time)
        }
        
        // 计算当前步骤
        const statusMap = {
          0: 0,  // 待受理
          1: 1,  // 已报价
          2: 2,  // 生产中
          3: 3,  // 已完成
          4: 3   // 已发货也显示为已完成步骤
        }
        
        this.setData({
          order,
          activeStep: statusMap[data.status] || 0,
          loading: false
        })
      })
      .catch((err) => {
        console.error('获取加工单详情失败:', err)
        wx.showToast({
          title: '获取详情失败',
          icon: 'none'
        })
        this.setData({ loading: false })
      })
  },

  // 格式化状态
  formatStatus(status) {
    const statusMap = {
      0: '待受理',
      1: '已报价',
      2: '生产中',
      3: '已完成',
      4: '已发货'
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
    return `${year}-${month}-${day}`
  },

  contactService() {
    wx.makePhoneCall({
      phoneNumber: '0510-XXXXXXXX'
    })
  }
})
