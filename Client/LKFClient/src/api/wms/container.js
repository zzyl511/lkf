import { createApiModule } from '../api-template'

import request from '@/utils/request'
const apiconstainer = createApiModule({
  controller: 'container',
    customApis: {
      getPurchaseList(params) {
            return request({
              url: this.generateUrl('GetPurchaseList'),
              method: 'post',
              data: params
            })
          },
    },
})
// 使用默认的 controller 名称导出

export default apiconstainer 