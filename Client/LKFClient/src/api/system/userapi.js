import request from '@/utils/request'
import { parseStrEmpty } from "@/utils/ruoyi";
import { createApiModule } from '../api-template'
// 创建一个工厂函数，传入 controller 名称
const createUserApi = (controller) => {
  return createApiModule({
    controller,
    customApis: {
      GetAllList(data) {
          return request({
            url: this.generateUrl('GetAllList'),
            method: 'post',
            data: data
          })
        },
          updateUserPwd(userid, newpwd) {
          const data = {userid,newpwd}
          return request({
            url: this.generateUrl('ReSet'),
            method: 'post',
            data: data
          })},
          getUser(userId) {
  return request({
    url: '/system/user/' + parseStrEmpty(userId),
    method: 'get'
  })
},
 getUserById(id) {
    return request({
      url: '/User/GetModelById?id=' + id,
      method: 'get'
    })
  },
// 新增用户
addUser(data) {
  return request({
    url: '/User/Add',
    method: 'post',
    data: data
  })
},
// 修改用户
updateUser(data) {
  return request({
    url: '/User/Edit',
    method: 'post',
    data: data
  })
},
// 删除用户
delUser(userId) {
  return request({
    url: '/User/Delete',
      method: 'post',
      data: { id: userId }
  })
},
// 用户密码重置
resetUserPwd(userId, password) {
  const data = {
    userId,
    password
  }
  return request({
    url: '/system/user/resetPwd',
    method: 'put',
    data: data
  })
},

// 用户状态修改
changeUserStatus(userId, status) {
  const data = {
    userId,
    status
  }
  return request({
    url: '/system/user/changeStatus',
    method: 'put',
    data: data
  })
},

// 查询用户个人信息
getUserProfile(userId) {
  return request({
    url: '/User/GetModelById?id='+userId,
    method: 'get'
  })
},

// 修改用户个人信息
updateUserProfile(data) {
  return request({
    url: '/system/user/profile',
    method: 'put',
    data: data
  })
},
// 用户管理中的分配角色确认
UpdateUserRoleByUserId(data) {
  return request({
    url: '/User/UpdateUserRoleByUserId',
    method: 'post',
    data: data
  })
},

    }
  })
}

// 使用默认的 controller 名称导出
const userAll = createUserApi('user')

export { createUserApi, userAll as default }
