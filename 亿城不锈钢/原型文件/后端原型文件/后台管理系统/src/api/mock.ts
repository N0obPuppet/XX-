// 模拟数据

// 分类数据
export const mockCategories = [
  { id: '1', name: '板材' },
  { id: '2', name: '卷材' },
  { id: '3', name: '管材' },
  { id: '4', name: '棒材' },
  { id: '5', name: '型材' },
  { id: '6', name: '高温合金' },
  { id: '7', name: '不锈钢丸' },
  { id: '8', name: '镍网' }
]

// 产品数据
export const mockProducts = [
  {
    id: '1',
    name: '304不锈钢冷轧板',
    categoryId: '1',
    material: '304',
    specification: '2.0×1219×2438',
    standard: 'GB/T 3280-2015',
    surface: '2B',
    priceType: '参考价',
    price: 18500,
    stockStatus: '现货',
    images: ['/images/特种不锈钢材料供应.png'],
    description: '304不锈钢是不锈钢中常见的一种材质，密度为7.93 g/cm³，业内也叫做18/8不锈钢。耐高温800℃，具有加工性能好，韧性高的特点，广泛使用于工业和家具装饰行业和食品医疗行业。',
    params: {
      density: '7.93g/cm³',
      yieldStrength: '205MPa',
      tensileStrength: '520MPa',
      hardness: 'HB187'
    },
    status: 1
  },
  {
    id: '2',
    name: '316L不锈钢板',
    categoryId: '1',
    material: '316L',
    specification: '3.0×1500×3000',
    standard: 'GB/T 3280-2015',
    surface: '2B',
    priceType: '面议',
    stockStatus: '订货',
    images: ['/images/特种不锈钢材料供应 (1).png'],
    description: '316L不锈钢是一种奥氏体不锈钢，因添加Mo元素，使其耐蚀性、和高温强度有较大的提高，耐高温可达到1200-1300度，可在苛酷的条件下使用。',
    params: {
      density: '7.98g/cm³',
      yieldStrength: '170MPa',
      tensileStrength: '480MPa',
      hardness: 'HB170'
    },
    status: 1
  },
  {
    id: '3',
    name: '2205双相不锈钢板',
    categoryId: '1',
    material: '2205',
    specification: '4.0×1500×6000',
    standard: 'GB/T 21832-2008',
    surface: '2B',
    priceType: '参考价',
    price: 32000,
    stockStatus: '现货',
    images: ['/images/特种不锈钢材料供应 (2).png'],
    description: '2205双相不锈钢是由22%铬，2.5%钼及4.5%镍氮合金构成的复式不锈钢。它具有高强度、良好的冲击韧性以及良好的整体和局部的抗应力腐蚀能力。',
    params: {
      density: '7.80g/cm³',
      yieldStrength: '450MPa',
      tensileStrength: '620MPa',
      hardness: 'HB290'
    },
    status: 1
  },
  {
    id: '4',
    name: '304不锈钢圆管',
    categoryId: '3',
    material: '304',
    specification: 'Φ25×2',
    standard: 'GB/T 14976-2012',
    surface: '抛光',
    priceType: '参考价',
    price: 22000,
    stockStatus: '现货',
    images: ['/images/特种不锈钢材料供应 (3).png'],
    description: '304不锈钢圆管具有良好的耐腐蚀性，耐热性，低温强度和机械特性；冲压、弯曲等热加工性好，无热处理硬化现象。',
    params: {
      density: '7.93g/cm³',
      yieldStrength: '205MPa',
      tensileStrength: '520MPa',
      hardness: 'HB187'
    },
    status: 1
  },
  {
    id: '5',
    name: '316L不锈钢棒',
    categoryId: '4',
    material: '316L',
    specification: 'Φ20',
    standard: 'GB/T 1220-2007',
    surface: '黑皮',
    priceType: '参考价',
    price: 25000,
    stockStatus: '现货',
    images: ['/images/特种不锈钢材料供应 (4).png'],
    description: '316L不锈钢棒是一种耐酸、耐碱的不锈钢材料，适用于化工、食品、医药等行业。',
    params: {
      density: '7.98g/cm³',
      yieldStrength: '170MPa',
      tensileStrength: '480MPa',
      hardness: 'HB170'
    },
    status: 1
  },
  {
    id: '6',
    name: 'GH4169高温合金',
    categoryId: '6',
    material: 'GH4169',
    specification: 'Φ16',
    standard: 'GB/T 14992-2005',
    surface: '磨光',
    priceType: '面议',
    stockStatus: '订货',
    images: ['/images/特种不锈钢材料供应 (5).png'],
    description: 'GH4169是一种沉淀强化型镍基高温合金，在-253℃～650℃温度范围内具有良好的综合性能，650℃以下的屈服强度居变形高温合金的首位。',
    params: {
      density: '8.24g/cm³',
      yieldStrength: '1000MPa',
      tensileStrength: '1300MPa',
      hardness: 'HRC36'
    },
    status: 1
  }
]

// 库存数据
export const mockStocks = [
  {
    id: '1',
    productId: '1',
    productName: '304不锈钢冷轧板',
    material: '304',
    specification: '2.0×1219×2438',
    quantity: 50,
    unit: '吨',
    warehouse: '一号仓库',
    location: 'A区-01',
    minOrderQuantity: 1,
    price: 18500,
    canCut: true,
    canRoll: false,
    saleType: '可零切',
    createTime: '2026-04-01'
  },
  {
    id: '2',
    productId: '2',
    productName: '316L不锈钢板',
    material: '316L',
    specification: '3.0×1500×3000',
    quantity: 30,
    unit: '吨',
    warehouse: '二号仓库',
    location: 'B区-02',
    minOrderQuantity: 1,
    price: 26500,
    canCut: false,
    canRoll: true,
    saleType: '整卷',
    createTime: '2026-04-05'
  },
  {
    id: '3',
    productId: '3',
    productName: '2205双相不锈钢板',
    material: '2205',
    specification: '4.0×1500×6000',
    quantity: 20,
    unit: '吨',
    warehouse: '一号仓库',
    location: 'A区-02',
    minOrderQuantity: 1,
    price: 32000,
    canCut: true,
    canRoll: false,
    saleType: '可零切',
    createTime: '2026-04-08'
  }
]

// 询价单数据
export const mockInquiries = [
  {
    id: 'INQ20260407001',
    productName: '304不锈钢冷轧板',
    material: '304',
    specification: '2.0×1219×2438',
    quantity: 10,
    unit: '张',
    deliveryAddress: '上海市浦东新区',
    contactName: '张先生',
    contactPhone: '13800138000',
    companyName: '上海机械有限公司',
    remark: '需要10张，用于设备制造',
    status: '待报价',
    createTime: '2026-04-07 09:30:00',
    updateTime: '2026-04-07 09:30:00'
  },
  {
    id: 'INQ20260407002',
    productName: '316L不锈钢板',
    material: '316L',
    specification: '3.0×1500×3000',
    quantity: 5,
    unit: '张',
    deliveryAddress: '江苏省苏州市',
    contactName: '李女士',
    contactPhone: '13900139000',
    companyName: '苏州精密机械有限公司',
    remark: '化工设备使用，需要耐腐蚀',
    status: '已报价',
    quotedPrice: 22000,
    createTime: '2026-04-06 14:20:00',
    updateTime: '2026-04-07 10:15:00'
  },
  {
    id: 'INQ20260407003',
    productName: '2205双相不锈钢板',
    material: '2205',
    specification: '4.0×1500×6000',
    quantity: 3,
    unit: '张',
    deliveryAddress: '浙江省杭州市',
    contactName: '王经理',
    contactPhone: '13700137000',
    companyName: '杭州化工设备有限公司',
    remark: '用于海洋环境，需要高耐腐蚀性',
    status: '已关闭',
    createTime: '2026-04-05 16:45:00',
    updateTime: '2026-04-06 11:30:00'
  }
]

// 加工单数据
export const mockProcessOrders = [
  {
    id: 'PROC20260407001',
    customerName: '张先生',
    customerPhone: '13800138000',
    companyName: '上海机械有限公司',
    processTypes: ['切割', '折弯'],
    material: '304',
    quantity: 20,
    unit: '件',
    tolerance: '±0.5mm',
    surface: '2B',
    deliveryTime: '2026-04-15',
    purpose: '设备制造',
    attachment: '',
    status: '待受理',
    createTime: '2026-04-07 10:00:00',
    updateTime: '2026-04-07 10:00:00'
  },
  {
    id: 'PROC20260407002',
    customerName: '李女士',
    customerPhone: '13900139000',
    companyName: '苏州精密机械有限公司',
    processTypes: ['切割', '焊接'],
    material: '316L',
    quantity: 15,
    unit: '件',
    tolerance: '±0.3mm',
    surface: '抛光',
    deliveryTime: '2026-04-12',
    purpose: '精密仪器',
    attachment: '',
    status: '已报价',
    quotedPrice: 8000,
    createTime: '2026-04-06 14:30:00',
    updateTime: '2026-04-07 09:45:00'
  },
  {
    id: 'PROC20260407003',
    customerName: '王经理',
    customerPhone: '13700137000',
    companyName: '杭州化工设备有限公司',
    processTypes: ['切割', '折弯', '焊接'],
    material: '2205',
    quantity: 8,
    unit: '件',
    tolerance: '±0.2mm',
    surface: '拉丝',
    deliveryTime: '2026-04-20',
    purpose: '化工设备',
    attachment: '',
    status: '生产中',
    createTime: '2026-04-05 16:00:00',
    updateTime: '2026-04-07 11:00:00'
  }
]

// 轮播图数据
export const mockBanners = [
  { id: '1', image: '/images/banner1.png', link: '', title: '特种不锈钢材料供应', sort: 1, status: 1 },
  { id: '2', image: '/images/banner2.png', link: '', title: '高温合金材料', sort: 2, status: 1 },
  { id: '3', image: '/images/banner3.png', link: '', title: '不锈钢加工服务', sort: 3, status: 1 },
  { id: '4', image: '/images/banner4.png', link: '', title: '现货仓储直发', sort: 4, status: 1 },
  { id: '5', image: '/images/banner5.png', link: '', title: '关于我们', sort: 5, status: 1 }
]

// 留言数据
export const mockMessages = [
  {
    id: '1',
    name: '张先生',
    phone: '13800138000',
    email: 'zhangsan@example.com',
    content: '请问304不锈钢板的价格是多少？',
    status: '未回复',
    createTime: '2026-04-07 09:15:00'
  },
  {
    id: '2',
    name: '李女士',
    phone: '13900139000',
    email: 'lisi@example.com',
    content: '想了解一下你们的加工能力',
    status: '已回复',
    reply: '我们提供切割、折弯、焊接等加工服务，精度可达±0.1mm',
    createTime: '2026-04-06 14:00:00',
    replyTime: '2026-04-06 15:30:00'
  }
]

// 仪表盘数据
export const mockDashboardData = {
  totalProducts: 28,
  totalStock: 1250,
  totalInquiries: 156,
  totalProcessOrders: 89,
  salesTrend: [
    { month: '1月', value: 120 },
    { month: '2月', value: 150 },
    { month: '3月', value: 180 },
    { month: '4月', value: 220 },
    { month: '5月', value: 200 },
    { month: '6月', value: 250 }
  ],
  productCategories: [
    { name: '板材', value: 8 },
    { name: '管材', value: 6 },
    { name: '棒材', value: 5 },
    { name: '型材', value: 4 },
    { name: '高温合金', value: 3 },
    { name: '其他', value: 2 }
  ]
}
