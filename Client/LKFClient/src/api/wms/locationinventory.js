import request from '@/utils/request'

const locationInventoryApi = {
  // 查询库位库存视图列表，只用于报表展示。
  getList(data) {
    return request({
      url: '/wms/LocationInventory/GetList',
      method: 'post',
      data: data,
      headers: {
        repeatSubmit: false
      }
    })
  },
  move(data) {
    return request({
      url: '/wms/LocationInventory/Move',
      method: 'post',
      data: data
    })
  },
  stocktake(data) {
    return request({
      url: '/wms/LocationInventory/Stocktake',
      method: 'post',
      data: data
    })
  },
  getLockedSummary(data) {
    return request({
      url: '/wms/LocationInventory/GetLockedSummary',
      method: 'post',
      data: data
    })
  },
  getLockedDetails(data) {
    return request({
      url: '/wms/LocationInventory/GetLockedDetails',
      method: 'post',
      data: data
    })
  }
}

export default locationInventoryApi
