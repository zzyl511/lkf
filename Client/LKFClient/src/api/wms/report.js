import request from '@/utils/request'
const wmsreportApi = {
  InventoryReport(data) {
    return request({
      url: '/wms/Report/InventoryReport',
      method: 'post',
      data: data
    })
  },
    InventoryGroupReport(data) {
    return request({
      url: '/wms/Report/InventoryGroupReport',
      method: 'post',
      data: data
    })
  },
InventoryOccReport(data) {
    return request({
      url: '/wms/Report/InventoryOccReport',
      method: 'post',
      data: data
    })
  },
  InventoryOccDetailReport(data) {
    return request({
      url: '/wms/Report/InventoryOccDetailReport',
      method: 'post',
      data: data
    })
  },
  
SkuLogReport(data) {
    return request({
      url: '/wms/Report/SkuLogReport',
      method: 'post',
      data: data
    })
  },
  
}
export default wmsreportApi