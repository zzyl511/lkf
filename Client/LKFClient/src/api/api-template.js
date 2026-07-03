import request from '@/utils/request'

/**
 * API通用模板生成器
 * 用于快速创建业务模块的CRUD API接口
 * 
 * @param {Object} config - 配置对象
 * @param {string} config.module - 模块名称
 * @param {string} config.controller - 控制器名称
 * @param {string} config.prefix - API前缀，可选
 * @param {Object} config.customApis - 自定义API方法
 * @returns {Object} API接口对象
 */
export const createApiModule = (config = {}) => {
  const {
    controller = '',
    prefix = '',
    customApis = {}
  } = config

  // 生成完整URL
  const generateUrl = (path) => {
    const prefixStr = prefix ? `${prefix}/` : ''
    const controllerStr = controller ? `${controller}/` : ''
    return `/${prefixStr}${controllerStr}${path}`
  }
  // 创建上下文对象
  const context = {
    generateUrl,
    // 可以添加其他上下文方法
  }
  
  // 默认API方法
  const defaultApis = {
    /**
     * 获取列表数据
     * @param {Object} params - 查询参数
     * @returns {Promise} 请求Promise
     */
    getList(params) {
      return request({
        url: this.generateUrl('GetList'),
        method: 'post',
        data: params
      })
    },

    /**
     * 根据ID获取模型
     * @param {string|number} id - 数据ID
     * @returns {Promise} 请求Promise
     */
    getModelById(id) {
      return request({
        url: this.generateUrl('GetModelById'),
        method: 'get',
        params: { id }
      })
    },

    /**
     * 新增数据
     * @param {Object} data - 表单数据
     * @returns {Promise} 请求Promise
     */
    add(data) {
      return request({
        url: this.generateUrl('Add'),
        method: 'post',
        data
      })
    },

    /**
     * 修改数据
     * @param {Object} data - 表单数据
     * @returns {Promise} 请求Promise
     */
    edit(data) {
      return request({
        url: this.generateUrl('Edit'),
        method: 'post',
        data
      })
    },


    /**
     * 删除数据
     * @param {string|number|Array} ids - 数据ID或ID数组
     * @returns {Promise} 请求Promise
     */
    delete(ids) {
      return request({
        url: this.generateUrl('Delete'),
        method: 'post',
        data: Array.isArray(ids) ?  {ids:ids}  : { id: ids }
      })
    },
  sendDataByIds(ids) {
        return request({
          url: this.generateUrl('SendData'),
          method: 'post',
            data: ids
        })
      },
       receiveDataByIds(ids) {
        return request({
          url:this.generateUrl('ReceiveData'),
          method: 'post',
            data: ids
        })
      },
      primaryByIds(ids) {
        return request({
          url: this.generateUrl('Primary'),
          method: 'post',
            data: ids
        })
      },
       unprimaryByIds(ids) {
        return request({
          url:this.generateUrl('UnPrimary'),
          method: 'post',
            data: ids
        })
      },
  }
  /**
   * ✅ 合并规则：
   * customApis 覆盖 defaultApis
   */
  const mergedApis = {
    ...defaultApis,
    ...customApis,
  }
   /**
   * ✅ 统一绑定 context
   */
  const boundApis = {}
  for (const [key, fn] of Object.entries(mergedApis)) {
    if (typeof fn === 'function') {
      boundApis[key] = fn.bind({
        generateUrl,
      })
    } else {
      boundApis[key] = fn
    }
  }

  return boundApis
 /* const processedCustomApis = {};
  for (const [key, func] of Object.entries(customApis)) {
    if (typeof func === 'function') {
      // 将 context 作为 this 绑定
      processedCustomApis[key] = function (...args) {
        return func.call(context, ...args);
      };
    } else {
      processedCustomApis[key] = func;
    }
  }

  // 合并时确保 this 绑定
  const allApis = {
    ...Object.fromEntries(
      Object.entries(defaultApis).map(([key, func]) => [
        key, 
        func.bind(context)  // 绑定 context
      ])
    ),
    ...processedCustomApis
  };
  
  return allApis;
*/
}

