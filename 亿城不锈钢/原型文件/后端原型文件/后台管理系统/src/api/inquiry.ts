import request from './request'

export interface InquiryOrder {
  id?: number
  inquiry_no?: string
  user_id: number
  product_id?: number
  product_name?: string
  material: string
  specification: string
  quantity: number
  delivery_address?: string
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

export interface InquiryQuery {
  page?: number
  page_size?: number
  status?: number
  start_date?: string
  end_date?: string
  keyword?: string
}

// 查询询价单列表
export const getInquiryList = (params: InquiryQuery) => {
  return request.get('/admin/inquiry/list', { params })
}

// 查询询价单详情
export const getInquiryDetail = (id: number) => {
  return request.get('/admin/inquiry/detail', { params: { id } })
}

// 修改询价单状态（报价）
export const updateInquiryStatus = (id: number, status: number, quoted_price?: number, quoted_remark?: string) => {
  return request.post('/admin/inquiry/status', { id, status, quoted_price, quoted_remark })
}
