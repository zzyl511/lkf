import request from '@/utils/request'

// 查询角色列表
export function listRole(data) {
  return request({
    url: '/Role/GetList',
    method: 'post',
    data: data
  })
}
// 查询全部角色列表
export function allListRole(data) {
  return request({
    url: '/Role/GetAllList',
    method: 'post',
    data: data
  })
}

// 查询角色详细
export function getRole(roleId) {
  return request({
    url: '/Role/GetModelById?id=' + roleId,
    method: 'get'
  })
}

// 新增角色
export function addRole(data) {
  return request({
    url: '/Role/Add',
    method: 'post',
    data: data
  })
}

// 修改角色
export function updateRole(data) {
  return request({
    url: '/Role/Edit',
    method: 'post',
    data: data
  })
}
// 角色管理中的分配用户确认
export function UpdateUserRoleByRoleId(data) {
  return request({
    url: '/Role/UpdateUserRoleByRoleId',
    method: 'post',
    data: data
  })
}
// 角色数据权限
export function dataScope(data) {
  return request({
    url: '/system/role/dataScope',
    method: 'put',
    data: data
  })
}

// 角色状态修改
export function changeRoleStatus(roleId, status) {
  const data = {
    roleId,
    status
  }
  return request({
    url: '/system/role/changeStatus',
    method: 'put',
    data: data
  })
}

// 删除角色
export function delRole( data) {
  return request({
    url: '/Role/Delete',
    method: 'post',
     data: data
  })
}

// 查询角色已授权用户列表
export function allocatedUserList(query) {
  return request({
    url: '/system/role/authUser/allocatedList',
    method: 'get',
    params: query
  })
}

// 查询角色未授权用户列表
export function unallocatedUserList(query) {
  return request({
    url: '/system/role/authUser/unallocatedList',
    method: 'get',
    params: query
  })
}

// 取消用户授权角色
export function authUserCancel(data) {
  return request({
    url: '/system/role/authUser/cancel',
    method: 'put',
    data: data
  })
}

// 批量取消用户授权角色
export function authUserCancelAll(data) {
  return request({
    url: '/system/role/authUser/cancelAll',
    method: 'put',
    params: data
  })
}

// 授权用户选择
export function authUserSelectAll(data) {
  return request({
    url: '/system/role/authUser/selectAll',
    method: 'put',
    params: data
  })
}

// 根据角色ID查询部门树结构
export function deptTreeSelect(roleId) {
  return request({
    url: '/system/role/deptTree/' + roleId,
    method: 'get'
  })
}
// 查询角色权限管理中的角色列表
export function listRolePerm(query) {
  return request({
    url: '/RolePerm/GetList',
    method: 'get',
    params: query
  })
}
// 查询角色权限管理中的添加
export function RolePermAdd(data) {
  return request({
    url: '/RolePerm/Add',
    method: 'post',
    data: data
  })
}
// 查询角色权限管理中的删除
export function RolePermDel(data) {
  return request({
    url: '/RolePerm/Del',
    method: 'post',
    data: data
  })
}
// 根据用户id查询角色权限管理中的树结构数据
export function GetTreeList(roleId) {
  return request({
    url: '/RolePerm/GetTreeList?roleId='+roleId,
    method: 'get',
  })
}
// 查询角色单独权限的右侧树双击时打开的弹框中的按钮权限
export function GetOptList(permId,roleId) {
  return request({
    url: '/RolePerm/GetOptList?permId='+permId+'&roleId='+roleId,
    method: 'get'
  })
}
//查询角色单独权限的右侧树双击时打开的弹框中的按钮权限的添加
export function AddOptUserPerm(data) {
  return request({
    url: '/RolePerm/AddOpt',
    method: 'post',
    data: data
  })
}