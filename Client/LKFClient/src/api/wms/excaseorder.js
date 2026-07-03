import { createApiModule } from '../api-template'

import request from '@/utils/request'
const apiexcaseorder = createApiModule({
  controller: 'excaseorder',
  customApis: {         
      save(data) {
          return request({
              url: '/ExCaseOrder/Save',
              method: 'post',
              data: data
          })
          
      }
  }
})

export default apiexcaseorder