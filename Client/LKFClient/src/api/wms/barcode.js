import request from '@/utils/request'
const barCodeAll = {
  getBarCodeList(data) {
    return request({
      url: '/CodeBarCode/GetList',
      method: 'post',
      data: data
    })
  },
  addBarCode(data) {
    return request({
      url: '/CodeBarCode/Add',
      method: 'post',
      data: data
    })
  },
  editBarCode(data) {
    return request({
      url: '/CodeBarCode/Edit',
      method: 'post',
      data: data
    })
  },
  getBarCode(id) {
    return request({
      url: '/CodeBarCode/GetModelById?id=' + id,
      method: 'get'
    })
  },
  delBarCode(id) {
    return request({
      url: '/CodeBarCodeDelete',
      method: 'post',
      data: { id: id }
    })
  }
}
export default barCodeAll
