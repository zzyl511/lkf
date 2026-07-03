import request from '@/utils/request'
const ownerAll = {
  getOwnerList(data) {
    return request({
      url: '/Owner/GetList',
      method: 'post',
      data: data
    })
  },
  addOwner(data) {
    return request({
      url: '/Owner/Add',
      method: 'post',
      data: data
    })
  },
 editOwner(data) {
    return request({
      url: '/Owner/Edit',
      method: 'post',
      data: data
    })
  },
  getOwner(id) {
    return request({
      url: '/Owner/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delOwner(id) {
  console.log('delete')
    return request({
      url: '/Owner/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default ownerAll