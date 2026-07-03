import request from '@/utils/request'
const codeLocation2All = {
  getLocation2List(data) {
    return request({
      url: '/CodeLocation2/GetList',
      method: 'post',
      data: data
    })
  },
  addLocation2(data) {
    return request({
      url: '/CodeLocation2/Add',
      method: 'post',
      data: data
    })
  },
 editLocation2(data) {
    return request({
      url: '/CodeLocation2/Edit',
      method: 'post',
      data: data
    })
  },
  getLocation2(id) {
    return request({
      url: '/CodeLocation2/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delLocation2(id) {
  console.log('delete')
    return request({
      url: '/CodeLocation2/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeLocation2All