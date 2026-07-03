import request from '@/utils/request'
const codeChargeAll = {
  getChargeList(data) {
    return request({
      url: '/CodeCharge/GetList',
      method: 'post',
      data: data
    })
  },
  addCharge(data) {
    return request({
      url: '/CodeCharge/Add',
      method: 'post',
      data: data
    })
  },
 editCharge(data) {
    return request({
      url: '/CodeCharge/Edit',
      method: 'post',
      data: data
    })
  },
  getCharge(id) {
    return request({
      url: '/CodeCharge/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delCharge(id) {
  console.log('delete')
    return request({
      url: '/CodeCharge/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeChargeAll