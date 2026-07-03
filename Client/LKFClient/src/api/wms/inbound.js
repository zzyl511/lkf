//import request from '@/utils/request'
import { createApiModule } from '../api-template'
const apiinBound = createApiModule({
  controller: 'inBound',
})

/*const apiinBound = createApiModule({
  controller: 'inBound',
  customApis:{
       primaryByIds(generateUrl, ids) {
        return request({
          url: generateUrl('Primary'),
          method: 'post',
            data: ids
        })
      },
       unprimaryByIds(generateUrl, ids) {
        return request({
          url:generateUrl('UnPrimary'),
          method: 'post',
            data: ids
        })
      },
  }
})
*/
export default apiinBound