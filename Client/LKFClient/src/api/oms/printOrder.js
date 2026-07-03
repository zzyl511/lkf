import { createApiModule } from '@/api/api-template'
import request from '@/utils/request'
const printOrderApi = createApiModule({
  controller: 'printOrder',
  customApis: {
    PickListReport(data) {
        return request({
            url: this.generateUrl('PickListReport'),
            method: 'post',
            data: data
        })
    },         
    ExportPDF(data)
    {
        return request({
            url: this.generateUrl('ExportPdf'),
            method: 'post',
            data: data,
            responseType: 'blob',
        })
    }    
      }})
  export default printOrderApi 