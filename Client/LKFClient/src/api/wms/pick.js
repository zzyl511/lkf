import request from '@/utils/request'
import { createApiModule } from '@/api/api-template'

// 拣货单页面接口。生成拣货单和打印都放在这里，避免各业务页面各写一套锁库存逻辑。
const pickApi = {
  ...createApiModule({ controller: 'WMSPick' }),
  getLtlGenerateInfo(ids) {
    return request({
      url: '/WMSPick/GetLtlGenerateInfo',
      method: 'post',
      data: ids
    })
  },
  generateLtlPick(ids) {
    return request({
      url: '/WMSPick/GenerateLtlPick',
      method: 'post',
      data: ids
    })
  },
  getPrintData(id) {
    return request({
      url: '/WMSPick/GetPrintData',
      method: 'get',
      params: { id }
    })
  },
  exportPdf(id) {
    return request({
      url: '/WMSPick/ExportPdf',
      method: 'post',
      data: { id },
      responseType: 'blob'
    })
  },
  deletePick(ids) {
    return request({
      url: '/WMSPick/DeleteByIds',
      method: 'post',
      data: ids
    })
  }
}

export default pickApi
