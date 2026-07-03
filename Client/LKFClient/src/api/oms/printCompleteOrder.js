import { createApiModule } from '@/api/api-template'
import request from '@/utils/request'
const printCompleteOrderApi = createApiModule({
  controller: 'PrintCompleteOrder',
  customApis: {       
    markOutOfStock(data)
    {
        return request({
            url: this.generateUrl('MarkOutOfStock'),
            method: 'post',
            data: data,
        })
    } 
      }})
  export default printCompleteOrderApi 