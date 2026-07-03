import request from '@/utils/request'
const codeOtherSkAll = {
  getOtherSkList(data) {
    return request({
      url: '/CodeOtherSk/GetList',
      method: 'post',
      data: data
    })
  },
  addOtherSk(data) {
    return request({
      url: '/CodeOtherSk/Add',
      method: 'post',
      data: data
    })
  },
  editOtherSk(data) {
    return request({
      url: '/CodeOtherSk/Edit',
      method: 'post',
      data: data
    })
  },
  getOtherSk(id) {
    return request({
      url: '/CodeOtherSk/GetModelById?id=' + id,
      method: 'get'
    })
  },
  delOtherSk(id) {
    return request({
      url: '/CodeOtherSk/Delete',
      method: 'post',
      data: { id: id }
    })
  }
}
export default codeOtherSkAll
