import request from '@/utils/request'
const wayfairOrderApi = {
    import(data) {
        return request({
            url: '/WayfairOrder/ImportPdf',
            method: 'post',
            headers: {
                'Content-Type': "multipart/form-data",
              },
            data: data
        })
    },
    importOtherOrder(data) {
        return request({
            url: '/WayfairOrder/ImportOtherOrder',
            method: 'post',
            data: data
        })
    }
}
export default wayfairOrderApi