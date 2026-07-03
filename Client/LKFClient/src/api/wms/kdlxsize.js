import request from '@/utils/request'
const codeKdlxSizeAll = {
  getKdlxSizeList(data) {
    return request({
      url: '/CodeKdlxSize/GetList',
      method: 'post',
      data: data
    })
  },
  addKdlxSize(data) {
    return request({
      url: '/CodeKdlxSize/Add',
      method: 'post',
      data: data
    })
  },
  editKdlxSize(data) {
    return request({
      url: '/CodeKdlxSize/Edit',
      method: 'post',
      data: data
    })
  },
  getKdlxSize(id) {
    return request({
      url: '/CodeKdlxSize/GetModelById?id=' + id,
      method: 'get'
    })
  },
  delKdlxSize(id) {
    return request({
      url: '/CodeKdlxSize/Delete',
      method: 'post',
      data: { id: id }
    })
  }
}
export default codeKdlxSizeAll
