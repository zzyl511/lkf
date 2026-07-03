import request from '@/utils/request'
const mainApi = {
    getList(data, controller) {
        return request({
            url: '/' + controller + '/GetList',
            method: 'post',
            data: data
        })
    },
    add(data, controller) {
        return request({
            url: '/' + controller + '/Add',
            method: 'post',
            data: data
        })
    },
    edit(data, controller) {
        return request({
            url: '/' + controller + '/Edit',
            method: 'post',
            data: data
        })
    },
    get(id, controller) {
        return request({
            url: '/' + controller + '/GetModelById?id=' + id,
            method: 'get'
        })
    },
    del(id, controller) {
        return request({
            url: '/' + controller + '/Delete?id=' + id,
            method: 'post'
        })
    },
    dels(data, controller) {
        return request({
            url: '/' + controller + '/DeleteByIds',
            method: 'post',
            data:data
        })
    }

}
export default mainApi