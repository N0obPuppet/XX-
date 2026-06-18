import request from './request'

export interface ProcessOrder {
  id?: number
  order_no?: string
  user_id: number
  process_type?: string
  process_types?: string[]
  material: string
  specification?: string
  drawings?: string[]
  quantity: number
  tolerance?: string
  surface_req?: string
  delivery_date?: string
  usage?: string
  contact_name: string
  contact_phone: string
  company_name?: string
  remark?: string
  status: number
  quoted_price?: number
  quoted_remark?: string
  quoted_time?: string
  create_time?: string
}

export interface ProcessQuery {
  page?: number
  page_size?: number
  status?: number
  start_date?: string
  end_date?: string
  keyword?: string
}

// 查询加工单列表
export const getProcessList = (params: ProcessQuery) => {
  return request.get('/admin/process/list', { params })
}

// 查询加工单详情
export const getProcessDetail = (id: number) => {
  return request.get('/admin/process/detail', { params: { id } })
}

// 修改加工单状态
export const updateProcessStatus = (id: number, status: number, quoted_price?: number, quoted_remark?: string) => {
  return request.post('/admin/process/status', { id, status, quoted_price, quoted_remark })
}
