import request from '@/utils/request'
import { createApiModule } from '@/api/api-template'

export function createLtlApi(controller) {
  return {
    ...createApiModule({ controller }),
    upload(data) {
      return request({
        url: `/${controller}/Upload`,
        method: 'post',
        data,
        headers: { 'Content-Type': 'multipart/form-data' }
      })
    },
    deleteFile(data) {
      return request({
        url: `/${controller}/DeleteFile`,
        method: 'post',
        data
      })
    },
    editFinishInfo(data) {
      return request({
        url: `/${controller}/EditFinishInfo`,
        method: 'post',
        data
      })
    },
    generatePick(ids) {
      return request({
        url: `/${controller}/GeneratePick`,
        method: 'post',
        data: ids
      })
    },
    getPickGenerateInfo(ids) {
      return request({
        url: `/${controller}/GetPickGenerateInfo`,
        method: 'post',
        data: ids
      })
    },
    exportPickPdf(id) {
      return request({
        url: `/${controller}/ExportPickPdf`,
        method: 'post',
        data: { id },
        responseType: 'blob'
      })
    },
    previewFile(params) {
      return request({
        url: `/${controller}/PreviewFile`,
        method: 'get',
        params,
        responseType: 'blob'
      })
    }
  }
}
