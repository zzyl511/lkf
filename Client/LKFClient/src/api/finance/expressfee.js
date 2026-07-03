import request from '@/utils/request'
const codeExpressFeeAll = {
  getExpressFeeList(data) {
    return request({
      url: '/CodeExpressFee/GetList',
      method: 'post',
      data: data
    })
  },
  addExpressFee(data) {
    return request({
      url: '/CodeExpressFee/Add',
      method: 'post',
      data: data
    })
  },
 editExpressFee(data) {
    return request({
      url: '/CodeExpressFee/Edit',
      method: 'post',
      data: data
    })
  },
  getExpressFee(id) {
    return request({
      url: '/CodeExpressFee/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delExpressFee(id) {
  console.log('delete')
    return request({
      url: '/CodeExpressFee/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeExpressFeeAll
