import request from '@/utils/request'
const codeBanStateAll = {
  getBanStateList(data) {
    return request({
      url: '/CodeBanState/GetList',
      method: 'post',
      data: data
    })
  },
  addBanState(data) {
    return request({
      url: '/CodeBanState/Add',
      method: 'post',
      data: data
    })
  },
 editBanState(data) {
    return request({
      url: '/CodeBanState/Edit',
      method: 'post',
      data: data
    })
  },
  getBanState(id) {
    return request({
      url: '/CodeBanState/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delBanState(id) {
  console.log('delete')
    return request({
      url: '/CodeBanState/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeBanStateAll