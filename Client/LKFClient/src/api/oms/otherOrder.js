import { createApiModule } from '../api-template'
import request from '@/utils/request'
const otherOrderApi =createApiModule({
  controller: 'otherOrder',
    customApis: {
    Sign(data) {
        return request({
            url: '/otherOrder/Sign',
            method: 'post',
            data: data
        })
    },
    ChangeWarehouse(data,warehouseId) {
        return request({
            url: '/otherOrder/ChangeWarehouse?warehouseId='+warehouseId,
            method: 'post',
            data: data
        })
    },
    import(data) {
        return request({
            url: '/otherOrder/Import',
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },   
    importPDF(data,type,isTrackNo) {
        return request({
            url: '/otherOrder/ImportPDF?type='+type + '&isTrackNo='+isTrackNo,
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },  
    add(data) {
        return request({
            url: '/otherOrder/Add',
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },
    edit(data) {
        return request({
            url: '/otherOrder/Edit',
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },
    downloadFile(id,pdfType){
        return request({
            url: '/otherOrder/DownloadFile?id='+id + '&pdfType='+pdfType,
            method: 'post',
            headers: {
                'Content-Type': 'application/json;charset=utf-8',
              },
            responseType: 'blob',
        })
    },
    delete(data) {
        return request({
            url: '/otherOrder/Delete',
            method: 'post',
            data: data
        })
    }
}
})
export default otherOrderApi