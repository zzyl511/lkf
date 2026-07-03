import { createApiModule } from '@/api/api-template'
import request from '@/utils/request'
const printOtherOrderApi = createApiModule({
  controller: 'PrintOtherOrder',
  customApis: {
    getPrintPDF(data) {
        return request({
            url: this.generateUrl('GetPrintPDF'),
            method: 'post',
            data: data
        })
    },         
    primary(data)
    {
        return request({
            url: this.generateUrl('Primary'),
            method: 'post',
            data: data,
        })
    },
    getPrintMergePDF(data) {
        return request({
            url: this.generateUrl('GetPrintMergePDF'),
            method: 'post',
            data: data
        })
    },  
      }})
  export default printOtherOrderApi 