import request from '@/utils/request'

export function GetSysPodPermissionByUserID(data) {
    return request({
      url: '/PodPermission/GetSysPodPermissionByUserID?userId='+data,
      method: 'get'
    })
  }

  export function DelPerm(data) {
    return request({
      url: '/PodPermission/DelPerm',
      method: 'post',
      data:data
    })
  }

  export function AddPerm(data) {
    return request({
      url: '/PodPermission/AddPerm',
      method: 'post',
      data:data
    })
  }