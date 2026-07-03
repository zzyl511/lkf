import request from '@/utils/request'
const codeExpressZoneAll = {
  getExpressZoneList(data) {
    return request({
      url: '/CodeExpressZone/GetList',
      method: 'post',
      data: data
    })
  },
  addExpressZone(data) {
    return request({
      url: '/CodeExpressZone/Add',
      method: 'post',
      data: data
    })
  },
 editExpressZone(data) {
    return request({
      url: '/CodeExpressZone/Edit',
      method: 'post',
      data: data
    })
  },
  getExpressZone(id) {
    return request({
      url: '/CodeExpressZone/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delExpressZone(id) {
    return request({
      url: '/CodeExpressZone/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeExpressZoneAll
