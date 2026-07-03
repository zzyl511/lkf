import request from '@/utils/request'
const codeHourAll = {
  getHourList(data) {
    return request({
      url: '/CodeHour/GetList',
      method: 'post',
      data: data
    })
  },
  addHour(data) {
    return request({
      url: '/CodeHour/Add',
      method: 'post',
      data: data
    })
  },
 editHour(data) {
    return request({
      url: '/CodeHour/Edit',
      method: 'post',
      data: data
    })
  },
  getHour(id) {
    return request({
      url: '/CodeHour/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delHour(id) {
  console.log('delete')
    return request({
      url: '/CodeHour/Delete',
        method: 'post',
        data: {id:id}
    })
  }

}
export default codeHourAll