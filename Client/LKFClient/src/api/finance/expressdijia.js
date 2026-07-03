import request from '@/utils/request'
const codeExpressDijiaAll = {
  getExpressDijiaList(data) {
    return request({
      url: '/CodeExpressDijia/GetList',
      method: 'post',
      data: data
    })
  },
  addExpressDijia(data) {
    return request({
      url: '/CodeExpressDijia/Add',
      method: 'post',
      data: data
    })
  },
 editExpressDijia(data) {
    return request({
      url: '/CodeExpressDijia/Edit',
      method: 'post',
      data: data
    })
  },
  getExpressDijia(id) {
    return request({
      url: '/CodeExpressDijia/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delExpressDijia(id) {
  console.log('delete')
    return request({
      url: '/CodeExpressDijia/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeExpressDijiaAll
