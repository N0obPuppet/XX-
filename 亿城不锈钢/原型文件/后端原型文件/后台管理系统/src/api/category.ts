import request from './request'

export interface Category {
  id?: number
  parent_id: number
  name: string
  icon?: string
  sort_order: number
  status: number
  children?: Category[]
}

// 查询分类列表
export const getCategoryList = () => {
  return request.get('/admin/category/list')
}

// 新增分类
export const createCategory = (data: Category) => {
  return request.post('/admin/category/add', data)
}

// 修改分类
export const updateCategory = (id: number, data: Category) => {
  return request.post('/admin/category/update', { id, ...data })
}

// 删除分类
export const deleteCategory = (id: number) => {
  return request.post('/admin/category/delete', { id })
}

// 修改分类状态
export const updateCategoryStatus = (id: number, status: number) => {
  return request.post('/admin/category/status', { id, status })
}
