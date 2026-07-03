import { createApiModule } from '../api-template'

import request from '@/utils/request'
const orderApi = createApiModule({
  controller: 'Order',
    customApis: {         
    import(data) {
        return request({
            url: '/Order/Import',
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },
    checkRepeat() {
        return request({
            url: '/Order/CheckRepeat',
            method: 'post'
        })
    }
}
})
export default orderApi 
