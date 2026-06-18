import request from './request'

export interface Banner {
  id?: number
  title?: string
  image: string
  link_type: number
  link_value?: string
  sort_order: number
  status: number
}

// 查询轮播图列表
export const getBannerList = () => {
  return request.get('/admin/banner/list')
}

// 新增轮播图
export const createBanner = (data: Banner) => {
  return request.post('/admin/banner/add', data)
}

// 修改轮播图
export const updateBanner = (id: number, data: Banner) => {
  return request.post('/admin/banner/update', { id, ...data })
}

// 删除轮播图
export const deleteBanner = (id: number) => {
  return request.post('/admin/banner/delete', { id })
}

// 修改轮播图状态
export const updateBannerStatus = (id: number, status: number) => {
  return request.post('/admin/banner/status', { id, status })
}
