import request from '@/utils/request'
const Logs = {
    getContaierGroupList(data) {
        return request({
            url: '/LogContaier/GetList',
            method: 'post',
            data: data
        })
    },
    getContaierDetailList(data) {
        return request({
            url: '/LogContaier/GetDetailList',
            method: 'post',
            data: data
        })
    },
     getOperRecordDetailList(data) {
        return request({
            url: '/LogRecord/GetDetailList',
            method: 'post',
            data: data
        })
    },
    getLtlRecordList(data) {
        return request({
            url: '/LogRecord/GetLtlList',
            method: 'post',
            data: data
        })
    },
    getLocInOutList(data) {
        return request({
            url: '/LogLocInOut/GetList',
            method: 'post',
            data: data
        })
    }
}
export default Logs
