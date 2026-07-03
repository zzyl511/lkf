import request from '@/utils/request'
const codeExpressAll = {
  getExpressList(data) {
    return request({
      url: '/CodeExpress/GetList',
      method: 'post',
      data: data
    })
  },
  addExpress(data) {
    return request({
      url: '/CodeExpress/Add',
      method: 'post',
      data: data
    })
  },
 editExpress(data) {
    return request({
      url: '/CodeExpress/Edit',
      method: 'post',
      data: data
    })
  },
  getExpress(id) {
    return request({
      url: '/CodeExpress/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delExpress(id) {
  console.log('delete')
    return request({
      url: '/CodeExpress/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeExpressAll