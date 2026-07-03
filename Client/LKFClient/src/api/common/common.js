import request from '@/utils/request'
const commonApi = {
  getList(method,data) {
    return request({
      url: '/'+method+'/GetList',
      method: 'post',
      data: data
    })
  },
  add(method,data) {
    return request({
      url: '/'+method+'/Add',
      method: 'post',
      data: data
    })
  },
 edit(method,data) {
    return request({
      url: '/'+method+'/Edit',
      method: 'post',
      data: data
    })
  },
  getModelById(method,id) {
    return request({
      url: '/'+method+'/GetModelById?id=' + id,
      method: 'get'
    })
  },
 delById(method,id) {
    return request({
      url: '/'+method+'/Delete?id='+id,
      method: 'post',
    })
  },
 delByIds(method,ids) {
    return request({
      url: '/'+method+'/DeleteByIds',
      method: 'post',
        data: ids
    })
  },
   primaryByIds(method,ids) {
    return request({
      url: '/'+method+'/Primary',
      method: 'post',
        data: ids
    })
  },

  primaryByIds(method,ids, type) {
    return request({
      url: '/'+method+'/Primary?type='+type,
      method: 'post',
        data: ids
    })
  },

   unprimaryByIds(method,ids) {
    return request({
      url: '/'+method+'/UnPrimary',
      method: 'post',
        data: ids
    })
  },
     handleByIds(method,action,ids) {
    return request({
      url: '/'+method+'/'+action,
      method: 'post',
        data: ids
    })
  }
}
export default commonApi