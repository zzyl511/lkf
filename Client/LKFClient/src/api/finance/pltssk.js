import request from '@/utils/request'
const codePltsSkAll = {
  getPltsSkList(data) {
    return request({
      url: '/CodePltsSk/GetList',
      method: 'post',
      data: data
    })
  },
  addPltsSk(data) {
    return request({
      url: '/CodePltsSk/Add',
      method: 'post',
      data: data
    })
  },
  editPltsSk(data) {
    return request({
      url: '/CodePltsSk/Edit',
      method: 'post',
      data: data
    })
  },
  getPltsSk(id) {
    return request({
      url: '/CodePltsSk/GetModelById?id=' + id,
      method: 'get'
    })
  },
  delPltsSk(id) {
    return request({
      url: '/CodePltsSk/Delete',
      method: 'post',
      data: { id: id }
    })
  }
}
export default codePltsSkAll
