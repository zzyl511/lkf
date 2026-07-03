import request from '@/utils/request'
const codeAll = {
  getEnableOwnerList(data) {
    return request({
      url: '/Code/GetEnableOwnerList',
      method: 'get',
      data: data
    })
  },
   getDicListByType(q) {
    return request({
      url: '/Code/GetDicList?type='+q,
      method: 'get',
    })
  }


}
export default codeAll