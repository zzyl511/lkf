import request from '@/utils/request'
import { parseStrEmpty } from "@/utils/ruoyi";

// 查询用户列表
export function GetList(data) {
  return request({
    url: '/User/GetList',
    method: 'post',
    data: data
  })
}
// 查询全部用户列表
export function GetAllList(data) {
  return request({
    url: '/User/GetAllList',
    method: 'post',
    data: data
  })
}

// 查询用户详细
export function getUser(userId) {
  return request({
    url: '/system/user/' + parseStrEmpty(userId),
    method: 'get'
  })
}
 export function  getUserById(id) {
    return request({
      url: '/User/GetModelById?id=' + id,
      method: 'get'
    })
  }
// 新增用户
export function addUser(data) {
  return request({
    url: '/User/Add',
    method: 'post',
    data: data
  })
}

// 修改用户
export function updateUser(data) {
  return request({
    url: '/User/Edit',
    method: 'post',
    data: data
  })
}

// 删除用户
export function delUser(userId) {
  return request({
    url: '/User/Delete',
      method: 'post',
      data: { id: userId }
  })
}

// 用户密码重置
export function resetUserPwd(userId, password) {
  const data = {
    userId,
    password
  }
  return request({
    url: '/system/user/resetPwd',
    method: 'put',
    data: data
  })
}

// 用户状态修改
export function changeUserStatus(userId, status) {
  const data = {
    userId,
    status
  }
  return request({
    url: '/system/user/changeStatus',
    method: 'put',
    data: data
  })
}

// 查询用户个人信息
export function getUserProfile(userId) {
  return request({
    url: '/User/GetModelById?id='+userId,
    method: 'get'
  })
}

// 修改用户个人信息
export function updateUserProfile(data) {
  return request({
    url: '/system/user/profile',
    method: 'put',
    data: data
  })
}
// 用户管理中的分配角色确认
export function UpdateUserRoleByUserId(data) {
  return request({
    url: '/User/UpdateUserRoleByUserId',
    method: 'post',
    data: data
  })
}

// 用户密码重置
export function updateUserPwd(userid, newpwd) {
  const data = {
    userid,
    newpwd
  }
  return request({
    url: '/User/ReSet',
    method: 'post',
    data: data
  })
}
// 用户密码重置
export function EditPwd(data) {
  return request({
    url: '/User/EditPwd',
    method: 'post',
    data: data
  })
}
// 用户头像上传
export function uploadAvatar(data) {
  return request({
    url: '/system/user/profile/avatar',
    method: 'post',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    data: data
  })
}

// 查询授权角色
export function getAuthRole(userId) {
  return request({
    url: '/system/user/authRole/' + userId,
    method: 'get'
  })
}

// 保存授权角色
export function updateAuthRole(data) {
  return request({
    url: '/system/user/authRole',
    method: 'put',
    params: data
  })
}

// 查询部门下拉树结构
export function deptTreeSelect() {
  return request({
    url: '/system/user/deptTree',
    method: 'get'
  })
}


//以下是用户单独权限接口
// 查询用户单独权限列表
export function GetUserList(data) {
  return request({
    url: '/UserPerm/GetUserList',
    method: 'get'
  })
}
// 查询用户单独权限部门下拉树结构
export function GetTreeList(userId) {
  return request({
    url: '/UserPerm/GetTreeList?userId='+userId,
    method: 'get'
  })
}

// 新增用户单独权限中的用户
export function addUserPerm(data) {
  return request({
    url: '/UserPerm/Add',
    method: 'post',
    data: data
  })
}

// 删除用户单独权限中的用户
export function delUserPerm(data) {
  return request({
    url: '/UserPerm/Del',
    method: 'post',
    data: data
  })
}
//查询用户单独权限的右侧树双击时打开的弹框中的按钮权限的添加
export function AddOptUserPerm(data) {
  return request({
    url: '/UserPerm/AddOpt',
    method: 'post',
    data: data
  })
}
// 查询用户单独权限的右侧树双击时打开的弹框中的按钮权限
export function GetOptList(permId,userId) {
  return request({
    url: '/UserPerm/GetOptList?permId='+permId+'&userId='+userId,
    method: 'get'
  })
}

///获取操作人员权限用户信息
export function GetGroupUsers() {
    return request({
      url: '/User/GetGroupUsers',
      method: 'get'
    })
  }
  export function GetGroupUsersByRole(role) {
    return request({
      url: '/User/GetGroupUsersByRole?role='+role,
      method: 'get'
    })
  }