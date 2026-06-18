const api = require('../../utils/api.js')

Page({
  data: {
    product: {},
    isCollected: false,
    currentImageIndex: 0
  },

  onLoad(options) {
    console.log('页面加载, options:', options)
    const id = options.id
    console.log('产品ID:', id)
    if (!id) {
      console.error('错误: 没有传入产品ID')
      wx.showToast({ title: '产品ID不能为空', icon: 'none' })
      return
    }
    this.loadProductDetail(Number(id))
    this.checkCollected(Number(id))
  },

  onShow() {
    // 页面显示时记录浏览历史
    if (this.data.product && this.data.product.id) {
      this.addToHistory(this.data.product)
    }
    // 检查收藏状态
    this.checkFavoriteStatus()
  },

  // 添加到浏览历史
  addToHistory(product) {
    // 调用API添加到后端
    api.addHistory({
      product_id: product.id,
      product_name: product.name,
      product_image: product.images && product.images.length > 0 ? product.images[0] : '/images/特种不锈钢材料供应.png'
    })
      .then(() => {
        console.log('浏览历史已记录')
      })
      .catch((err) => {
        console.error('记录浏览历史失败:', err)
      })
  },

  // 格式化时间
  formatTime(date) {
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hour = date.getHours().toString().padStart(2, '0')
    const minute = date.getMinutes().toString().padStart(2, '0')
    return `${month}-${day} ${hour}:${minute}`
  },

  onShareAppMessage() {
    return {
      title: this.data.product.name,
      path: `/pages/product/detail?id=${this.data.product.id}`,
      imageUrl: this.data.product.images[0]
    }
  },

  // 加载产品详情
  async loadProductDetail(id) {
    try {
      console.log('开始加载产品详情, ID:', id)
      // 从API获取产品详情
      const productData = await api.getProductDetail(id)
      console.log('API返回数据:', productData)
      
      // 使用API返回的图片，如果没有则使用默认图片
      let productImages = productData.images && productData.images.length > 0 
        ? productData.images 
        : ['/images/特种不锈钢材料供应.png']
      
      // 过滤掉空字符串或 null 值的图片路径，防止轮播图出现空白页
      productImages = productImages.filter(img => img && img.trim() !== '')
      
      // 将相对路径转换为完整URL
      const API_BASE = 'http://localhost:3000'
      productImages = productImages.map(img => {
        if (img.startsWith('http')) return img
        return API_BASE + (img.startsWith('/') ? img : '/' + img)
      })
      
      console.log('处理后的产品图片:', productImages)
      
      // 构建文档列表（只显示存在的文档）
      const documents = []
      if (productData.quality_cert) {
        documents.push({ name: '质保书', url: productData.quality_cert, icon: 'certificate' })
      }
      if (productData.manual_doc) {
        documents.push({ name: '产品说明书', url: productData.manual_doc, icon: 'description' })
      }
      if (productData.test_report) {
        documents.push({ name: '检测报告', url: productData.test_report, icon: 'records' })
      }

      // 转换数据格式
      const product = {
        id: productData.id,
        name: productData.name,
        material: productData.material,
        specification: productData.specification,
        standard: productData.standard || 'GB/T 3280',
        surface: productData.surface,
        stockStatus: productData.stock_status === 1 ? '现货' : '订货',
        priceType: productData.price_type === 1 ? '参考价' : '面议',
        price: productData.price || 0,
        description: productData.description || '暂无描述',
        images: productImages,
        documents: documents,
        applicationScenarios: ['食品机械设备', '化工容器制造', '建筑装饰材料', '医疗器械配件', '家用电器外壳'],
        technicalParams: [
          { key: '密度', value: productData.params?.density || '7.93g/cm³' },
          { key: '硬度', value: productData.params?.hardness || '≤187HB' },
          { key: '材质', value: productData.material },
          { key: '规格', value: productData.specification },
          { key: '表面', value: productData.surface }
        ]
      }
      
      this.setData({ product }, () => {
        // 数据设置完成后，主动触发一次历史记录添加
        this.addToHistory(product)
      })
      console.log('产品数据已设置:', product)
    } catch (err) {
      console.log('获取产品详情失败', err)
      // 使用默认数据
      this.loadDefaultProductDetail(id)
    }
  },

  // 加载默认产品详情
  loadDefaultProductDetail(id) {
    // 生成随机图片数组
    const randomImages = this.generateRandomImages(5)
    
    // 模拟产品数据
    const products = [
      {
        id: '2',
        name: '316L不锈钢冷轧板',
        material: '316L',
        specification: '2.0×1219×2438',
        standard: 'GB/T 3280',
        surface: '2B',
        tolerance: '±0.05mm',
        stockStatus: '现货',
        priceType: '参考价',
        price: 18500,
        description: '316L不锈钢是含钼不锈钢种，由于钢中含钼，该钢种总的性能优于310和304不锈钢。在高温条件下，当硫酸的浓度低于15%或高于85%时，316L不锈钢具有广泛的用途。',
        applicationScenarios: ['化工设备制造', '海洋工程结构', '医疗器械生产', '食品加工设备', '制药行业设备'],
        technicalParams: [
          { key: '密度', value: '7.98g/cm³' },
          { key: '屈服强度', value: '≥170MPa' },
          { key: '抗拉强度', value: '≥485MPa' },
          { key: '延伸率', value: '≥40%' },
          { key: '硬度', value: '≤217HB' }
        ]
      },
      {
        id: '3',
        name: '201不锈钢装饰板',
        material: '201',
        specification: '1.0×1219×2438',
        standard: 'GB/T 3280',
        surface: 'BA',
        tolerance: '±0.03mm',
        stockStatus: '现货',
        priceType: '参考价',
        price: 12800,
        description: '201不锈钢是节镍型不锈钢，具有较好的耐酸、耐碱性能，密度高、抛光无气泡、无针孔等特点，是生产各种表壳、表带底盖优质材料等。',
        applicationScenarios: ['装饰材料制造', '家电外壳生产', '厨房用具制造', '酒店用品加工', '广告标识制作'],
        technicalParams: [
          { key: '密度', value: '7.93g/cm³' },
          { key: '屈服强度', value: '≥275MPa' },
          { key: '抗拉强度', value: '≥520MPa' },
          { key: '延伸率', value: '≥40%' },
          { key: '硬度', value: '≤241HB' }
        ]
      },
      {
        id: '4',
        name: '310S不锈钢耐高温板',
        material: '310S',
        specification: '5.0×1500×6000',
        standard: 'GB/T 4237',
        surface: 'NO.1',
        tolerance: '±0.15mm',
        stockStatus: '期货',
        priceType: '面议',
        price: 0,
        description: '310S不锈钢是奥氏体铬镍不锈钢，具有很好的抗氧化性、耐腐蚀性，因为较高百分比的铬和镍，310S拥有好得多的蠕变强度，在高温下能持续作业，具有良好的耐高温性。',
        applicationScenarios: ['高温炉具制造', '热处理设备', '锅炉管道配件', '石化工业设备', '电力设备制造'],
        technicalParams: [
          { key: '密度', value: '7.98g/cm³' },
          { key: '屈服强度', value: '≥205MPa' },
          { key: '抗拉强度', value: '≥520MPa' },
          { key: '延伸率', value: '≥40%' },
          { key: '硬度', value: '≤187HB' }
        ]
      },
      {
        id: '5',
        name: '430不锈钢拉丝板',
        material: '430',
        specification: '1.5×1219×2438',
        standard: 'GB/T 3280',
        surface: 'HL',
        tolerance: '±0.05mm',
        stockStatus: '现货',
        priceType: '参考价',
        price: 9800,
        description: '430不锈钢是具有良好的耐腐蚀性能的通用钢种，导热性能比奥氏体好，热膨胀系数比奥氏体小，耐热疲劳，添加稳定化元素钛，焊缝部位机械性能好。',
        applicationScenarios: ['家用电器面板', '汽车排气管', '建筑装饰材料', '厨房设备制造', '电子产品外壳'],
        technicalParams: [
          { key: '密度', value: '7.75g/cm³' },
          { key: '屈服强度', value: '≥205MPa' },
          { key: '抗拉强度', value: '≥450MPa' },
          { key: '延伸率', value: '≥22%' },
          { key: '硬度', value: '≤200HB' }
        ]
      },
      {
        id: '6',
        name: '2205双相不锈钢板',
        material: '2205',
        specification: '8.0×2000×6000',
        standard: 'GB/T 21833',
        surface: 'NO.1',
        tolerance: '±0.2mm',
        stockStatus: '期货',
        priceType: '面议',
        price: 0,
        description: '2205双相不锈钢是由22%铬，2.5%钼及4.5%镍氮合金构成的复式不锈钢。它具有高强度、良好的冲击韧性以及良好的整体和局部的抗应力腐蚀能力。',
        applicationScenarios: ['油气管道工程', '海水淡化装置', '化工压力容器', '造纸工业设备', '海洋平台结构'],
        technicalParams: [
          { key: '密度', value: '7.8g/cm³' },
          { key: '屈服强度', value: '≥450MPa' },
          { key: '抗拉强度', value: '≥620MPa' },
          { key: '延伸率', value: '≥25%' },
          { key: '硬度', value: '≤293HB' }
        ]
      }
    ]
    
    // 根据ID查找产品，如果没有找到则使用默认产品
    let product = products.find(p => p.id === id)
    if (!product) {
      // 根据ID生成不同的产品数据
      const index = parseInt(id) % products.length || 0
      product = { ...products[index], id: id }
    }
    
    // 添加图片和文档
    product.images = randomImages
    product.documents = [
      { name: '质保书', url: 'https://example.com/quality-cert.pdf', icon: 'certificate' },
      { name: '产品说明书', url: 'https://example.com/product-manual.pdf', icon: 'description' },
      { name: '检测报告', url: 'https://example.com/test-report.pdf', icon: 'records' }
    ]
    
    this.setData({ product })
  },

  // 生成随机图片数组
  generateRandomImages(count) {
    const images = []
    const availableImages = [
      '/images/特种不锈钢材料供应.png',
      '/images/特种不锈钢材料供应 (1).png',
      '/images/特种不锈钢材料供应 (2).png',
      '/images/特种不锈钢材料供应 (3).png',
      '/images/特种不锈钢材料供应 (4).png',
      '/images/特种不锈钢材料供应 (5).png',
      '/images/特种不锈钢材料供应 (6).png',
      '/images/特种不锈钢材料供应 (7).png',
      '/images/特种不锈钢材料供应 (8).png',
      '/images/特种不锈钢材料供应 (9).png'
    ]
    
    // 随机选择不重复的图片
    const shuffled = [...availableImages].sort(() => 0.5 - Math.random())
    return shuffled.slice(0, count)
  },

  // 检查是否已收藏
  checkCollected(id) {
    const collectionList = wx.getStorageSync('collectionList') || []
    const isCollected = collectionList.some(item => item.id === id)
    this.setData({ isCollected })
  },

  // 图片切换
  onImageChange(e) {
    this.setData({
      currentImageIndex: e.detail.current
    })
  },

  // 预览图片
  previewImage(e) {
    const url = e.currentTarget.dataset.url
    wx.previewImage({
      current: url,
      urls: this.data.product.images
    })
  },

  // 联系客服
  contactService() {
    wx.navigateTo({
      url: '/pages/service/qr-code'
    })
  },

  // 收藏/取消收藏
  toggleCollect() {
    const product = this.data.product
    const isCollected = this.data.isCollected
    
    wx.showLoading({ title: '处理中...' })
    
    if (isCollected) {
      // 取消收藏
      api.removeFavorite({ product_id: product.id })
        .then(() => {
          wx.hideLoading()
          this.setData({ isCollected: false })
          wx.showToast({ title: '已取消收藏', icon: 'success' })
        })
        .catch((err) => {
          wx.hideLoading()
          console.error('取消收藏失败:', err)
          wx.showToast({ title: '操作失败', icon: 'none' })
        })
    } else {
      // 添加收藏
      api.addFavorite({ product_id: product.id })
        .then(() => {
          wx.hideLoading()
          this.setData({ isCollected: true })
          wx.showToast({ title: '收藏成功', icon: 'success' })
        })
        .catch((err) => {
          wx.hideLoading()
          console.error('收藏失败:', err)
          wx.showToast({ title: '操作失败', icon: 'none' })
        })
    }
  },

  // 检查收藏状态
  checkFavoriteStatus() {
    if (!this.data.product.id) return
    
    api.checkFavorite({ product_id: this.data.product.id })
      .then((res) => {
        this.setData({ isCollected: res.isFavorite })
      })
      .catch((err) => {
        console.error('检查收藏状态失败:', err)
      })
  },

  // 加入询价单 - 直接提交到后端
  async addToInquiry() {
    const product = this.data.product
    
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
        product_id: product.id,
        product_name: product.name,
        material: product.material,
        specification: product.specification,
        quantity: 1,
        delivery_address: defaultAddress ? `${defaultAddress.province}${defaultAddress.city}${defaultAddress.district}${defaultAddress.detail}` : '',
        contact_name: defaultAddress ? defaultAddress.name : '',
        contact_phone: defaultAddress ? defaultAddress.phone : '',
        remark: '从商品详情页加入'
      }
      
      console.log('提交的询价数据:', inquiryData)
      
      // 调用API提交
      await api.submitInquiry(inquiryData)
      
      wx.hideLoading()
      wx.showToast({ title: '已加入询价单', icon: 'success' })
    } catch (err) {
      wx.hideLoading()
      console.error('加入询价单失败:', err)
      if (err.message === '登录已过期') {
        wx.showToast({ title: '请先登录', icon: 'none' })
      } else {
        wx.showToast({ title: '提交失败，请重试', icon: 'none' })
      }
    }
  },

  // 立即询价 - 和加入询价单一样直接提交
  quickInquiry() {
    this.addToInquiry()
  },

  // 下载文档
  downloadDocument(e) {
    const { url, name } = e.currentTarget.dataset
    
    if (!url) {
      wx.showToast({ title: '文档链接无效', icon: 'none' })
      return
    }

    wx.showLoading({ title: '下载中...' })
    
    // 使用微信下载文件API
    wx.downloadFile({
      url: url,
      success: (res) => {
        wx.hideLoading()
        if (res.statusCode === 200) {
          const filePath = res.tempFilePath
          // 打开文档
          wx.openDocument({
            filePath: filePath,
            showMenu: true,
            success: () => {
              console.log('打开文档成功')
            },
            fail: (err) => {
              console.error('打开文档失败:', err)
              wx.showToast({ title: '打开文档失败', icon: 'none' })
            }
          })
        } else {
          wx.showToast({ title: '下载失败', icon: 'none' })
        }
      },
      fail: (err) => {
        wx.hideLoading()
        console.error('下载失败:', err)
        wx.showToast({ title: '下载失败，请检查网络', icon: 'none' })
      }
    })
  },

})
