import request from '@/utils/request'
const temuOrderApi = {
    getTemuToken() {
        return request({
            url: '/TemuOrder/GetTemuToken',
            method: 'Post'
        })
    },
    add(data) {
        return request({
            url: '/TemuOrder/AddShipment',
            method: 'post',
            data: data
        })
    },
    getShippingservices(data) {
        return request({
            url: '/TemuOrder/GetShippingservices',
            method: 'post',
            data: data
        })
    },
    getshippinginfo(parentOrderSn,temuTokenID) {
        return request({
            url: '/TemuOrder/Getshippinginfo?parentOrderSn='+parentOrderSn+"&temuTokenID="+temuTokenID,
            method: 'post',
        })
    },
    getWarehouses(temuTokenID) {
        return request({
            url: '/TemuOrder/GetWarehouses?temuTokenID='+temuTokenID,
            method: 'post',
        })
    },
    getSkus(sku,quantity) {
        return request({
            url: '/TemuOrder/GetSkus?sku='+sku+"&quantity="+quantity,
            method: 'post',
        })
    }

    
    
}
export default temuOrderApi