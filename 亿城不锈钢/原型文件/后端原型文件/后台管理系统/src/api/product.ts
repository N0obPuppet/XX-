import request from './request'

export interface Product {
  id?: number
  category_id: number
  name: string
  material: string
  specification: string
  standard: string
  surface: string
  price_type: number
  price?: number
  stock_status: number
  images: string[]
  description: string
  params: Record<string, any>
  status: number
  view_count?: number
}

export interface ProductQuery {
  page?: number
  page_size?: number
  keyword?: string
  category_id?: number
  status?: number
}

// 查询产品列表
export const getProductList = (params: ProductQuery) => {
  return request.get('/admin/product/list', { params })
}

// 查询产品详情
export const getProductDetail = (id: number) => {
  return request.get('/admin/product/detail', { params: { id } })
}

// 新增产品
export const createProduct = (data: Product) => {
  return request.post('/admin/product/add', data)
}

// 修改产品
export const updateProduct = (id: number, data: Product) => {
  return request.post('/admin/product/update', { id, ...data })
}

// 删除产品
export const deleteProduct = (id: number) => {
  return request.post('/admin/product/delete', { id })
}

// 上下架产品
export const updateProductStatus = (id: number, status: number) => {
  return request.post('/admin/product/status', { id, status })
}
