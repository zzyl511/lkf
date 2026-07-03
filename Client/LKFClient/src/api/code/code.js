import request from '@/utils/request'
import { getFirstValidNode } from 'element-plus/es/utils/index.mjs'
const codeAll = {
     getCodeWarehouseProvider(data) {
    return request({
      url: '/Code/getCodeWarehouseProvider',
      method: 'get',
      data:data
    })
  },
  getCodeTaxRate(data){
return request({
  url:'/code/getCodeTaxRate',
  method:'post',
  data:data
})
  } ,   
  getVatRates(productIds, date){
    return request({
      url:'/code/getVatRates',
      method:'post',
      data:{ids:productIds,tag:date}      
    })
  },
   getCodeWarehouse(data) {
    return request({
      url: '/Code/getCodeWarehouse',
      method: 'get',
      data:data
    })
  },

  getCodeWarehouseLocation(data) {
    return request({
      url: '/Code/getCodeWarehouseLocation',
      method: 'get',
      data:data
    })
  },
       getCodePlatform(data) {
    return request({
      url: '/Code/getCodePlatform',
      method: 'get',
      data:data
    })
  },
    getCodeShop(data) {
    return request({
      url: '/Code/getCodeShop',
      method: 'get',
      data:data
    })
  },
    getCodeProduct(data){
        return request({
            url: '/Code/GetCodeProduct',
            method: 'post',
            data:data
          })
      },
    getCodeProductClassTree(data){
        return request({
            url: '/Code/GetCodeProductClassTree',
            method: 'get',
            data:data
          })
      },
  getEnableOwnerList(data) {
    return request({
      url: '/Code/GetEnableOwnerList',
      method: 'get',
      data: data
    })
  },
    getEnableGrillageList(data) {
    return request({
      url: '/Code/GetEnableGrillageList',
      method: 'get',
      data: data
    })
  },
   getEnableTruckList(data) {
    return request({
      url: '/Code/GetEnableTruckList',
      method: 'get',
      data: data
    })
  },
   getEnableDriverList(data) {
    return request({
      url: '/Code/GetEnableDriverList',
      method: 'get',
      data: data
    })
  },
   getDicListByType(q) {
    return request({
      url: '/Code/GetDicList?type='+q,
      method: 'get',
    })
  },
 getEnablePodList(data) {
    return request({
      url: '/Code/GetEnablePodList',
      method: 'get',
      data: data
    })
  },
 getEnablePodAddressList(data) {
    return request({
      url: '/Code/GetEnablePodAddressList',
      method: 'get',
      data: data
    })
  },
  getEnableOwnerAdderssesByOwnIdList(ownId) {
    return request({
      url: '/Code/GetEnableOwnerAdderssesByOwnIdList?ownId='+ownId,
      method: 'get',
    })
  },
  getEnableOwnerAdderssesList() {
    return request({
      url: '/Code/GetEnableOwnerAdderssesList',
      method: 'get',
    })
  },
  getEnableCodeReimburseTypeList() {
    return request({
      url: '/Code/GetEnableCodeReimburseTypeList',
      method: 'get',
    })
  },
    getAddContainer(ownId) {
    return request({
      url: '/Code/GetAddContainer?ownId='+ownId,
      method: 'get',
    })
  },
   getEditLogListByOrderIdAndActName(orderId,name) {
    return request({
      url: '/Code/GetEditLogListByOrderIdAndActName?orderId='+orderId+'&name='+name,
      method: 'get',
    })
  },
  getContainerFeeListByContainerId(containerId){
     return request({
      url: '/ContainerFee/GetListByContainerId?containerId='+containerId,
      method: 'post',
    })
  },
  getCodeDeliveryAddressesList(data){
    return request({
        url: '/Code/GetCodeDeliveryAddressesList',
        method: 'Post',
        data:data
      })
  },
    downloadPdf(url,data){
        return request({
            url: url,
            method: 'post',
            data:data,
            headers: {
                'Content-Type': 'application/json;charset=utf-8',
              },
            responseType: 'blob',
        })
    },
    getEnableCompanyList(data) {
        return request({
          url: '/Code/GetEnableCompanyList',
          method: 'get',
          data: data
        })
      },
      getEnableSupplierList(data) {
        return request({
          url: '/Code/GetEnableSupplierList',
          method: 'get',
          data: data
        })
      },
      getCodeProductList(data) {
        return request({
          url: '/Code/GetCodeProductList',
          method: 'post',
          data: data
        })
      },
      getCodeLocationList(q, warehouseId, rows = 20) {
        // 入库明细绑定库位弹窗使用：按库位名称远程模糊查询。
        return request({
          url: '/Code/GetCodeLocationList',
          method: 'get',
          params: { q, warehouseId, rows }
        })
      },
      getOutboundAvailableLocationList(q, warehouseId, sku, owner, rows = 20) {
        // 出库已审核页面填写库位使用：只查当前仓库/SKU 未锁定可用库位。
        return request({
          url: '/Code/GetOutboundAvailableLocationList',
          method: 'get',
          params: { q, warehouseId, sku, owner, rows }
        })
      },
      getInvAndOccList(data)
      {
        return request({
          url: '/Code/GetInvAndOccList',
          method: 'post',
          data: data
        })
      },
      getLtlSkuList(q, warehouseId, owner, rows = 20) {
        // LTL打托SKU下拉：按当前仓库和货主Code取可选SKU，并带出长宽高重量。
        return request({
          url: '/Code/GetLtlSkuList',
          method: 'get',
          params: { q, warehouseId, owner, rows }
        })
      },
        getTransshipmentAvailableSkuList(q, warehouseId, ownerId, rows = 30) {
          // 转运打托录入SKU下拉：只传有效查询参数，避免空值被后端模型绑定拦成400。
          const params = { warehouseId, rows }
          if (q !== undefined && q !== null && q !== '') params.q = q
          if (ownerId !== undefined && ownerId !== null && ownerId !== '') params.ownerId = ownerId
          return request({
            url: '/TransshipmentInventory/GetAvailableSkuList',
            method: 'post',
            params
          })
        },
       getCodeOrgTree(data)
      {
        return request({
          url: '/Code/GetCodeOrgTree',
          method: 'post',
          data: data
        })
      },
      getGroupUsers(data)
      {
        return request({
          url: '/Code/GetGroupUsers',
          method: 'get',
          data: data
        })
      },
      getGroupUsersByRole(role) {
    return request({
      url: '/User/GetGroupUsersByRole?role='+role,
      method: 'get'
    })
    },
      getImage(path){
        return request({
          url:'/Code/GetImage?path='+path,
          method:'get',
          responseType:'blob'
        })
      },
      getProductImage(id){
        return request({
          url:'/Code/GetProductImage?id='+id,
          method:'get',
          responseType:'blob'
        })
      },
      getChargesList(data) {
        return request({
          url: '/Code/GetChargeList',
          method: 'get',
          data: data
        })
      },
      getExpressList(data) {
        return request({
          url: '/Code/GetExpressList',
          method: 'get',
          data: data
        })
      },
      getByTrackNo(trackNo){
        return request({
          url:'/Code/GetByTrackNo?trackNo='+trackNo,
          method:'get',
        })
      },
    }
export default codeAll
