import request from '@/utils/request'
const codeFormulaAll = {
  getFormulaList(data) {
    return request({
      url: '/CodeFormula/GetList',
      method: 'post',
      data: data
    })
  },
  addFormula(data) {
    return request({
      url: '/CodeFormula/Add',
      method: 'post',
      data: data
    })
  },
  editFormula(data) {
    return request({
      url: '/CodeFormula/Edit',
      method: 'post',
      data: data
    })
  },
  getFormula(id) {
    return request({
      url: '/CodeFormula/GetModelById?id=' + id,
      method: 'get'
    })
  },
  delFormula(id) {
    return request({
      url: '/CodeFormula/Delete',
      method: 'post',
      data: { id: id }
    })
  }
}
export default codeFormulaAll
