import request from './request'

export interface Stock {
  id?: number
  product_id: number
  material: string
  specification: string
  warehouse: string
  quantity: number
  unit: string
  price?: number
  min_order: number
  can_retail: number
  status: number
  create_time?: string
  update_time?: string
}

export interface StockQuery {
  page?: number
  page_size?: number
  material?: string
  warehouse?: string
  status?: number
}

// 查询库存列表
export const getStockList = (params: StockQuery) => {
  return request.get('/admin/stock/list', { params })
}

// 查询库存详情
export const getStockDetail = (id: number) => {
  return request.get('/admin/stock/detail', { params: { id } })
}

// 新增库存
export const createStock = (data: Partial<Stock>) => {
  return request.post('/admin/stock/add', data)
}

// 修改库存
export const updateStock = (id: number, data: Partial<Stock>) => {
  return request.post('/admin/stock/update', { id, ...data })
}

// 删除库存
export const deleteStock = (id: number) => {
  return request.post('/admin/stock/delete', { id })
}
