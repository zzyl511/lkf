import request from '@/utils/request'
const homeDepotOrderApi = {
    import(data) {
        return request({
            url: '/HomeDepotOrder/ImportPdf',
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },
    importOtherOrder(data) {
        return request({
            url: '/HomeDepotOrder/ImportOtherOrder',
            method: 'post',
            data: data
        })
    },
    importUPS(data) {
        return request({
            url: '/HomeDepotOrder/ImportUps',
            method: 'post',
            data: data
        })
    },
    voidShipment(data) {
        return request({
            url: '/HomeDepotOrder/VoidShipment',
            method: 'post',
            data: data
        })
    }
}
export default homeDepotOrderApi