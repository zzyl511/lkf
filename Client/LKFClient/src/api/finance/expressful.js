import request from '@/utils/request'
const codeExpressFulAll = {
  getExpressFulList(data) {
    return request({
      url: '/CodeExpressFul/GetList',
      method: 'post',
      data: data
    })
  },
  addExpressFul(data) {
    return request({
      url: '/CodeExpressFul/Add',
      method: 'post',
      data: data
    })
  },
 editExpressFul(data) {
    return request({
      url: '/CodeExpressFul/Edit',
      method: 'post',
      data: data
    })
  },
  getExpressFul(id) {
    return request({
      url: '/CodeExpressFul/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delExpressFul(id) {
  console.log('delete')
    return request({
      url: '/CodeExpressFul/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeExpressFulAll