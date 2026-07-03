import { createApiModule } from '../api-template'
import request from '@/utils/request'
const processOrderApi = createApiModule({
  controller: 'processOrder', 
  customApis: {
    Sign(data) {
        return request({
            url: '/processOrder/Sign',
            method: 'post',
            data: data
        })
    },
      Splite(data) {
        return request({
            url: '/processOrder/AutoSplit',
            method: 'post',
            data: data
        })
    },
    ChangeWarehouse(data,warehouseId) {
        return request({
            url: '/processOrder/ChangeWarehouse?warehouseId='+warehouseId,
            method: 'post',
            data: data
        })
    },
    checkRepeat() {
        return request({
            url: this.generateUrl('CheckRepeat'),
            method: 'post'
        })
    },
     UpdateShipments(data) {
        return request({
            url: '/processOrder/UpdateShipments',
            method: 'post',
            data: data
        })
    },


}})
export default processOrderApi