import request from '@/utils/request'

// 登录方法
// 获取用户详细信息
export function getIndexData() {
    return request({
      url: '/Manager/GetIndexData',
      method: 'get'
    })
  }