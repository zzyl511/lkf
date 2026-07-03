import request from '@/utils/request'
const codeStockRentAll = {
  getStockRentList(data) {
    return request({
      url: '/CodeStockRent/GetList',
      method: 'post',
      data: data
    })
  },
  addStockRent(data) {
    return request({
      url: '/CodeStockRent/Add',
      method: 'post',
      data: data
    })
  },
 editStockRent(data) {
    return request({
      url: '/CodeStockRent/Edit',
      method: 'post',
      data: data
    })
  },
  getStockRent(id) {
    return request({
      url: '/CodeStockRent/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delStockRent(id) {
  console.log('delete')
    return request({
      url: '/CodeStockRent/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeStockRentAll