Page({
  data: {
    companyName: '亿城不锈钢特种材料有限公司',
    address: '江苏省无锡市XX区XX路XX号',
    phone: '0510-XXXXXXXX',
    latitude: 31.5,
    longitude: 120.3,
    markers: []
  },

  onLoad() {
    this.setData({
      markers: [{
        id: 1,
        latitude: this.data.latitude,
        longitude: this.data.longitude,
        title: this.data.companyName,
        iconPath: '/images/特种不锈钢材料供应 (8).png',
        width: 40,
        height: 40,
        callout: {
          content: this.data.companyName,
          color: '#333',
          fontSize: 14,
          borderRadius: 8,
          bgColor: '#fff',
          padding: 10,
          display: 'ALWAYS'
        }
      }]
    })
  },

  // 打开地图导航
  openLocation() {
    wx.openLocation({
      latitude: this.data.latitude,
      longitude: this.data.longitude,
      name: this.data.companyName,
      address: this.data.address,
      scale: 14
    })
  },

  // 拨打电话
  makePhoneCall() {
    wx.makePhoneCall({
      phoneNumber: this.data.phone
    })
  },

  // 复制地址
  copyAddress() {
    wx.setClipboardData({
      data: this.data.address,
      success: () => {
        wx.showToast({
          title: '地址已复制',
          icon: 'success'
        })
      }
    })
  },

  // 标记点点击
  onMarkerTap(e) {
    this.openLocation()
  },

  // 跳转到联系我们页面
  goToMessage() {
    wx.navigateTo({
      url: '/pages/company/contact'
    })
  }
})
