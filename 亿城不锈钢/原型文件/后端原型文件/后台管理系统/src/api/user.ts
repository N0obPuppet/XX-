import request from './request'

export interface User {
  id: number
  username?: string
  phone: string
  wechat?: string
  avatar?: string
  status: number
  last_login_time?: string
  create_time?: string
}

export interface UserQuery {
  page?: number
  page_size?: number
  status?: number
  keyword?: string
}

// 查询用户列表
export const getUserList = (params: UserQuery) => {
  return request.get('/admin/user/list', { params })
}

// 查询用户详情
export const getUserDetail = (id: number) => {
  return request.get('/admin/user/detail', { params: { id } })
}

// 修改用户状态
export const updateUserStatus = (id: number, status: number) => {
  return request.post('/admin/user/status', { id, status })
}

// 查询用户地址
export const getUserAddress = (user_id: number) => {
  return request.get('/admin/user/address', { params: { user_id } })
}

// 查询用户收藏
export const getUserCollection = (user_id: number, page?: number, page_size?: number) => {
  return request.get('/admin/user/collection', { params: { user_id, page, page_size } })
}

// 查询用户浏览历史
export const getUserBrowseHistory = (user_id: number, page?: number, page_size?: number) => {
  return request.get('/admin/user/browse_history', { params: { user_id, page, page_size } })
}
