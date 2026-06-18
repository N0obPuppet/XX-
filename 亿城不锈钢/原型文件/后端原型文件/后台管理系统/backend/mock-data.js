// 模拟数据库数据

// 产品分类
const categories = [
  {
    id: 1,
    parent_id: 0,
    name: '板材',
    icon: '/images/特种不锈钢材料供应.png',
    sort_order: 1,
    status: 1,
    children: [
      { id: 9, parent_id: 1, name: '304', sort_order: 1, status: 1 },
      { id: 10, parent_id: 1, name: '316L', sort_order: 2, status: 1 },
      { id: 11, parent_id: 1, name: '2205', sort_order: 3, status: 1 },
      { id: 12, parent_id: 1, name: '2507', sort_order: 4, status: 1 }
    ]
  },
  {
    id: 2,
    parent_id: 0,
    name: '卷材',
    icon: '/images/特种不锈钢材料供应 (1).png',
    sort_order: 2,
    status: 1,
    children: [
      { id: 13, parent_id: 2, name: '304', sort_order: 1, status: 1 },
      { id: 14, parent_id: 2, name: '316L', sort_order: 2, status: 1 }
    ]
  },
  {
    id: 3,
    parent_id: 0,
    name: '管材',
    icon: '/images/特种不锈钢材料供应 (2).png',
    sort_order: 3,
    status: 1,
    children: [
      { id: 15, parent_id: 3, name: '304', sort_order: 1, status: 1 },
      { id: 16, parent_id: 3, name: '316L', sort_order: 2, status: 1 }
    ]
  },
  {
    id: 4,
    parent_id: 0,
    name: '棒材',
    icon: '/images/特种不锈钢材料供应 (3).png',
    sort_order: 4,
    status: 1,
    children: []
  },
  {
    id: 5,
    parent_id: 0,
    name: '型材',
    icon: '/images/特种不锈钢材料供应 (4).png',
    sort_order: 5,
    status: 1,
    children: []
  },
  {
    id: 6,
    parent_id: 0,
    name: '高温合金',
    icon: '/images/特种不锈钢材料供应 (6).png',
    sort_order: 6,
    status: 1,
    children: []
  },
  {
    id: 7,
    parent_id: 0,
    name: '不锈钢丸',
    icon: '/images/特种不锈钢材料供应 (7).png',
    sort_order: 7,
    status: 1,
    children: []
  },
  {
    id: 8,
    parent_id: 0,
    name: '镍网',
    icon: '/images/特种不锈钢材料供应 (8).png',
    sort_order: 8,
    status: 1,
    children: []
  }
]

// 产品数据
const products = [
  {
    id: 1,
    category_id: 1,
    name: '304不锈钢冷轧板',
    material: '304',
    specification: '2.0×1219×2438',
    standard: 'GB/T 3280-2015',
    surface: '2B',
    price_type: 1,
    price: 18500.00,
    stock_status: 1,
    images: ['/images/特种不锈钢材料供应.png'],
    description: '优质304不锈钢冷轧板，表面光洁，平整度好',
    params: { density: '7.93g/cm³', hardness: 'HB 187' },
    status: 1,
    view_count: 1000,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  },
  {
    id: 2,
    category_id: 1,
    name: '316L不锈钢板',
    material: '316L',
    specification: '3.0×1500×3000',
    standard: 'GB/T 3280-2015',
    surface: '2B',
    price_type: 0,
    price: null,
    stock_status: 0,
    images: ['/images/特种不锈钢材料供应 (1).png'],
    description: '316L不锈钢板，耐腐蚀性能优异',
    params: { density: '8.0g/cm³', hardness: 'HB 187' },
    status: 1,
    view_count: 800,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  },
  {
    id: 3,
    category_id: 1,
    name: '2205双相不锈钢板',
    material: '2205',
    specification: '4.0×1500×6000',
    standard: 'GB/T 3280-2015',
    surface: 'NO.1',
    price_type: 1,
    price: 32000.00,
    stock_status: 1,
    images: ['/images/特种不锈钢材料供应 (2).png'],
    description: '2205双相不锈钢，高强度高耐蚀',
    params: { density: '7.8g/cm³', hardness: 'HB 290' },
    status: 1,
    view_count: 500,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  },
  {
    id: 4,
    category_id: 3,
    name: '304不锈钢圆管',
    material: '304',
    specification: 'Φ25×2',
    standard: 'GB/T 14976-2012',
    surface: '光亮',
    price_type: 1,
    price: 22000.00,
    stock_status: 1,
    images: ['/images/特种不锈钢材料供应 (3).png'],
    description: '304不锈钢精密管',
    params: { density: '7.93g/cm³' },
    status: 1,
    view_count: 600,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  }
]

// 库存数据
const stocks = [
  {
    id: 1,
    product_id: 1,
    material: '304',
    specification: '2.0×1219×2438',
    warehouse: '一号仓库',
    quantity: 50.50,
    unit: '吨',
    price: 18500.00,
    min_order: 1.00,
    can_retail: 1,
    status: 1,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  },
  {
    id: 2,
    product_id: 3,
    material: '2205',
    specification: '4.0×1500×6000',
    warehouse: '二号仓库',
    quantity: 30.00,
    unit: '吨',
    price: 32000.00,
    min_order: 2.00,
    can_retail: 1,
    status: 1,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  }
]

// 询价单数据
const inquiryOrders = [
  {
    id: 1,
    inquiry_no: 'XQ202604070001',
    user_id: 1,
    product_id: 1,
    material: '304',
    specification: '2.0×1219×2438',
    quantity: 10.00,
    delivery_address: '江苏省无锡市',
    contact_name: '张三',
    contact_phone: '13800138000',
    company_name: '某某机械厂',
    remark: '急需',
    status: 0,
    quoted_price: null,
    quoted_remark: null,
    quoted_time: null,
    create_time: '2026-04-07T10:00:00Z',
    update_time: '2026-04-07T10:00:00Z'
  },
  {
    id: 2,
    inquiry_no: 'XQ202604070002',
    user_id: 2,
    product_id: 2,
    material: '316L',
    specification: '3.0×1500×3000',
    quantity: 5.00,
    delivery_address: '江苏省苏州市',
    contact_name: '李四',
    contact_phone: '13900139000',
    company_name: '某某科技公司',
    remark: '',
    status: 1,
    quoted_price: 28000.00,
    quoted_remark: '量大从优',
    quoted_time: '2026-04-07T14:00:00Z',
    create_time: '2026-04-07T11:00:00Z',
    update_time: '2026-04-07T14:00:00Z'
  }
]

// 加工单数据
const processOrders = [
  {
    id: 1,
    order_no: 'JG202604070001',
    user_id: 1,
    process_types: ['切割', '折弯'],
    material: '304不锈钢板',
    drawings: [],
    quantity: 100.00,
    tolerance: '±0.5mm',
    surface_req: '拉丝',
    delivery_date: '2026-04-30',
    usage: '设备外壳',
    contact_name: '张三',
    contact_phone: '13800138000',
    company_name: '某某机械厂',
    remark: '精度要求高',
    status: 0,
    quoted_price: null,
    quoted_remark: null,
    quoted_time: null,
    create_time: '2026-04-07T10:00:00Z',
    update_time: '2026-04-07T10:00:00Z'
  }
]

// 用户数据
const users = [
  {
    id: 1,
    username: '用户13800138000',
    phone: '13800138000',
    wechat: 'wx_abc123',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
    openid: 'o123456789',
    status: 0,
    last_login_time: '2026-04-07T10:00:00Z',
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-07T10:00:00Z'
  },
  {
    id: 2,
    username: '用户13900139000',
    phone: '13900139000',
    wechat: 'wx_def456',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
    openid: 'o987654321',
    status: 0,
    last_login_time: '2026-04-07T11:00:00Z',
    create_time: '2026-04-02T10:00:00Z',
    update_time: '2026-04-07T11:00:00Z'
  }
]

// 轮播图数据
const banners = [
  {
    id: 1,
    title: '不锈钢板材批发',
    image: '/images/banner1.png',
    link_type: 0,
    link_value: '',
    sort_order: 1,
    status: 1,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  },
  {
    id: 2,
    title: '特种合金材料',
    image: '/images/banner2.png',
    link_type: 0,
    link_value: '',
    sort_order: 2,
    status: 1,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  },
  {
    id: 3,
    title: '加工定制服务',
    image: '/images/banner3.png',
    link_type: 0,
    link_value: '',
    sort_order: 3,
    status: 1,
    create_time: '2026-04-01T10:00:00Z',
    update_time: '2026-04-01T10:00:00Z'
  }
]

// 留言数据
const messages = [
  {
    id: 1,
    user_id: 1,
    name: '张三',
    phone: '13800138000',
    company: '某某机械厂',
    content: '请问304不锈钢板有现货吗？',
    reply: null,
    reply_time: null,
    status: 0,
    create_time: '2026-04-07T10:00:00Z',
    update_time: '2026-04-07T10:00:00Z'
  },
  {
    id: 2,
    user_id: 2,
    name: '李四',
    phone: '13900139000',
    company: '某某科技公司',
    content: '可以定制加工吗？',
    reply: '可以的，我们提供切割、折弯、焊接等加工服务',
    reply_time: '2026-04-07T15:00:00Z',
    status: 1,
    create_time: '2026-04-07T12:00:00Z',
    update_time: '2026-04-07T15:00:00Z'
  }
]

module.exports = {
  categories,
  products,
  stocks,
  inquiryOrders,
  processOrders,
  users,
  banners,
  messages
}
