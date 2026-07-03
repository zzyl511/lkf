import { createApiModule } from '../api-template'

import request from '@/utils/request'
const apiexpressclaim = createApiModule({
  controller: 'expressclaim',
  customApis: {
      addWithFile(data) {
          return request({
              url: '/ExpressClaim/add',
              method: 'post',
              headers: {
                'Content-Type': "multipart/form-data",
              },
              data: data
          })
          
      },
      editWithFile(data) {
          return request({
              url: '/ExpressClaim/edit',
              method: 'post',
              data: data,
              headers: {
                'Content-Type': "multipart/form-data",
              },
          })
          
      }
  }
})

export default apiexpressclaim
