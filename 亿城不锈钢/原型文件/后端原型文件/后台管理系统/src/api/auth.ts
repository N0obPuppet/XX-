import request from './request'

export interface LoginParams {
  username: string
  password: string
}

export interface LoginResult {
  token: string
  expires_in: number
  admin_info: {
    id: string
    username: string
    real_name: string
    role: number
  }
}

// 管理员登录
export const login = (params: LoginParams): Promise<LoginResult> => {
  return request.post('/admin/login', params) as Promise<LoginResult>
}

// 获取管理员信息
export const getUserInfo = () => {
  return request.get('/admin/info')
}

// 退出登录
export const logout = () => {
  return request.post('/admin/logout')
}
