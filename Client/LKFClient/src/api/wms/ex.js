import request from '@/utils/request'
const codeExAll = {
  getExList(data) {
    return request({
      url: '/CodeEx/GetList',
      method: 'post',
      data: data
    })
  },
  addEx(data) {
    return request({
      url: '/CodeEx/Add',
      method: 'post',
      data: data
    })
  },
 editEx(data) {
    return request({
      url: '/CodeEx/Edit',
      method: 'post',
      data: data
    })
  },
  getEx(id) {
    return request({
      url: '/CodeEx/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delEx(id) {
  console.log('delete')
    return request({
      url: '/CodeEx/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeExAll