import request from '@/utils/request'
const temuOrderManagerApi = {
    getOrderInfo(data) {
        return request({
            url: '/TemuOrderManager/GetOrderInfo',
            method: 'post',
            data: data
        })
    },
    getShipmentDocument(data) {
        return request({
            url: '/TemuOrderManager/GetShipmentDocument',
            method: 'post',
            data: data
        })
    },

    importOtherOrder(data) {
        return request({
            url: '/TemuOrderManager/ImportOtherOrder',
            method: 'post',
            data: data
        })
    },
    downloadFile(id,pdfType){
        return request({
            url: '/TemuOrderManager/DownloadFile?id='+id,
            method: 'post',
            headers: {
                'Content-Type': 'application/json;charset=utf-8',
              },
            responseType: 'blob',
        })
    },
}
export default temuOrderManagerApi