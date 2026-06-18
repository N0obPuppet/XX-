Page({
  data: {
    services: [
      { name: '切割', icon: '/images/特种不锈钢材料供应 (1).png' },
      { name: '折弯', icon: '/images/特种不锈钢材料供应 (2).png' },
      { name: '焊接', icon: '/images/特种不锈钢材料供应 (3).png' },
      { name: '抛光', icon: '/images/特种不锈钢材料供应 (4).png' },
      { name: '拉丝', icon: '/images/特种不锈钢材料供应 (6).png' },
      { name: '冲孔', icon: '/images/特种不锈钢材料供应 (7).png' },
      { name: '激光', icon: '/images/特种不锈钢材料供应 (8).png' },
      { name: '非标件', icon: '/images/特种不锈钢材料供应 (9).png' }
    ],
    equipments: [
      {
        name: '数控激光切割机',
        description: '切割精度高，速度快，可切割各种复杂形状',
        image: '/images/特种不锈钢材料供应 (4).png'
      },
      {
        name: '数控折弯机',
        description: '多轴联动，折弯精度±0.5°',
        image: '/images/特种不锈钢材料供应 (6).png'
      },
      {
        name: '自动焊接设备',
        description: '氩弧焊、激光焊，焊缝美观牢固',
        image: '/images/特种不锈钢材料供应 (7).png'
      }
    ]
  },

  onLoad() {
    // 页面加载
  },

  // 跳转到下单页面
  goToOrder() {
    wx.navigateTo({
      url: '/pages/process/order'
    })
  }
})
