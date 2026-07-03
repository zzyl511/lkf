import request from '@/utils/request'
const codeLocationAll = {
  getLocationList(data) {
    return request({
      url: '/CodeLocation/GetList',
      method: 'post',
      data: data
    })
  },
  addLocation(data) {
    return request({
      url: '/CodeLocation/Add',
      method: 'post',
      data: data
    })
  },
 editLocation(data) {
    return request({
      url: '/CodeLocation/Edit',
      method: 'post',
      data: data
    })
  },
  getLocation(id) {
    return request({
      url: '/CodeLocation/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delLocation(id) {
  console.log('delete')
    return request({
      url: '/CodeLocation/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeLocationAll