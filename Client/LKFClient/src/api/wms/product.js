import request from '@/utils/request'
const productAll = {
  getProductList(data) {
    return request({
      url: '/CodeProduct/GetList',
      method: 'post',
      data: data
    })
  },
  addProduct(data) {
    return request({
      url: '/CodeProduct/Add',
      method: 'post',
      data: data
    })
  },
  editProduct(data) {
    return request({
      url: '/CodeProduct/Edit',
      method: 'post',
      data: data
    })
  },
  getProduct(id) {
    return request({
      url: '/CodeProduct/GetModelById?id=' + id,
      method: 'get'
    })
  },
  delProduct(id) {
    return request({
      url: '/CodeProduct/Delete',
      method: 'post',
      data: { id: id }
    })
  }
}
export default productAll
