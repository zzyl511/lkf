import request from '@/utils/request'

// 查询模块管理中的列表
export function perGetList(query) {
  return request({
    url: '/Permission/GetList',
    method: 'get',
    params: query
  })
}
// 模块管理中的的添加
export function Add(data) {
  return request({
    url: '/Permission/Add',
    method: 'post',
    data: data
  })
}
// 模块管理中的删除
export function Delete(data) {
  return request({
    url: '/Permission/Delete',
    method: 'post',
    data: data
  })
}
// 模块管理中的的
export function Dnd(query) {
  return request({
    url: '/Permission/Dnd',
    method: 'post',
    data: query
  })
}
// 模块管理中的的修改(包括新增中的按钮权限的修改)
export function Edit(data) {
  return request({
    url: '/Permission/Edit',
    method: 'post',
    data: data
  })
}
// 根据用户id查询模块管理中的详情
export function GetModelById(roleId) {
  return request({
    url: '/Permission/GetModelById?id='+roleId,
    method: 'get',
  })
}
