import request from './request'

export interface Message {
  id?: number
  wechat?: string
  name: string
  phone: string
  content: string
  reply?: string
  reply_time?: string
  status: number
  create_time?: string
  update_time?: string
}

export interface MessageQuery {
  page?: number
  page_size?: number
  status?: number
}

// 查询留言列表
export const getMessageList = (params: MessageQuery) => {
  return request.get('/admin/message/list', { params })
}

// 标记留言已读
export const readMessage = (id: number) => {
  return request.post('/admin/message/read', { id })
}

// 回复留言
export const replyMessage = (id: number, reply: string) => {
  return request.post('/admin/message/reply', { id, reply })
}

// 删除留言
export const deleteMessage = (id: number) => {
  return request.post('/admin/message/delete', { id })
}
