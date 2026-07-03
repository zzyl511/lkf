import { ElLoading, ElMessage } from 'element-plus'
import { blobValidate } from '@/utils/ruoyi'

// 加载状态实例
let loadingInstance = null

/**
 * 显示加载状态
 * @param {string} text - 加载提示文本
 * @param {boolean} lock - 是否锁定屏幕
 * @param {boolean} fullscreen - 是否全屏
 * @returns {Object} loading实例
 */
export const showLoading = (text = '加载中...', lock = true, fullscreen = true) => {
  // 如果已经有加载实例，先关闭
  if (loadingInstance) {
    loadingInstance.close()
  }
  
  loadingInstance = ElLoading.service({
    lock,
    text,
    fullscreen,
    background: 'rgba(0, 0, 0, 0.7)',
  })
  return loadingInstance
}

/**
 * 关闭加载状态
 */
export const hideLoading = () => {
  if (loadingInstance) {
    loadingInstance.close()
    loadingInstance = null
  }
}

/**
 * 处理错误消息
 * @param {Error} error - 错误对象
 * @param {string} defaultMsg - 默认错误消息
 */
const handleErrorMessage = (error, defaultMsg = '操作失败') => {
  if (error.response) {
    const status = error.response.status
    const message = error.response.data?.message || error.response.statusText
    
    if (status === 401) {
      ElMessage.error('无权限执行此操作')
    } else if (status === 403) {
      ElMessage.error('访问被禁止')
    } else if (status === 404) {
      ElMessage.error('请求的资源不存在')
    } else if (status === 500) {
      ElMessage.error('服务器内部错误')
    } else if (status === 504) {
      ElMessage.error('网关超时')
    } else {
      ElMessage.error(`操作失败: ${message}`)
    }
  } else if (error.message) {
    if (error.message.includes('timeout')) {
      ElMessage.error('请求超时，请检查网络连接')
    } else if (error.message.includes('Network Error')) {
      ElMessage.error('网络连接错误，请检查网络')
    } else if (error.message === '下载文件异常') {
      ElMessage.error('文件下载异常，请重试')
    } else {
      ElMessage.error(error.message || defaultMsg)
    }
  } else {
    ElMessage.error(defaultMsg)
  }
}

/**
 * 执行带加载状态的操作
 * @param {Function} asyncFn - 异步函数
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @param {boolean} options.showError - 是否显示错误提示
 * @param {boolean} options.showSuccess - 是否显示成功提示
 * @param {string} options.successMsg - 成功提示消息
 * @param {Function} options.errorHandler - 自定义错误处理器
 * @returns {Promise} 异步结果
 */
export const withLoading = async (asyncFn, loadingText = '处理中...', options = {}) => {
  const {
    showError = true,
    showSuccess = false,
    successMsg = '操作成功',
    errorHandler = null
  } = options
  
  showLoading(loadingText)
  
  try {
    const result = await asyncFn()
    if (showSuccess) {
      ElMessage.success(successMsg)
    }
    return result
  } catch (error) {
    console.error('操作失败:', error)
    
    if (errorHandler) {
      errorHandler(error)
    } else if (showError) {
      handleErrorMessage(error)
    }
    throw error
  } finally {
    // 确保无论如何都会关闭加载状态
    hideLoading()
  }
}

/**
 * 模拟延迟关闭加载状态（给用户看到"已完成"的反馈）
 */
const delayHideLoading = () => {
  // 延迟500ms关闭，让用户看到完成状态
  setTimeout(() => {
    hideLoading()
  }, 500)
}

/**
 * 执行带加载状态的下载操作
 * @param {Function} asyncFn - 异步函数，返回blob数据
 * @param {string} fileName - 下载的文件名
 * @param {string} mimeType - 文件MIME类型
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @param {boolean} options.showError - 是否显示错误提示
 * @param {boolean} options.showSuccess - 是否显示成功提示
 * @param {string} options.successMsg - 成功提示消息
 * @param {Function} options.errorHandler - 自定义错误处理器
 * @param {Function} options.validateBlob - 自定义blob验证函数
 * @param {number} options.delay - 下载完成后延迟关闭的时间(ms)
 * @returns {Promise} 下载结果
 */
export const withDownloadLoading = async (asyncFn, fileName, mimeType, loadingText = '正在下载...', options = {}) => {
  const {
    showError = true,
    showSuccess = true,
    successMsg = '下载成功',
    errorHandler = null,
    validateBlob = blobValidate,
    delay = 500
  } = options
  
  showLoading(loadingText)
  
  try {
    // 1. 获取数据
    const response = await asyncFn()
    
    // 2. 验证数据
    if (!response || !validateBlob(response)) {
      throw new Error('下载文件异常')
    }
    
    // 3. 创建下载链接
    const blob = new Blob([response], { type: mimeType })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = fileName
    
    // 4. 监听下载完成事件
    return new Promise((resolve, reject) => {
      // 添加点击事件监听
      link.onclick = () => {
        // 修改加载文本为"下载中..."
        if (loadingInstance) {
          loadingInstance.setText('文件生成中，请稍候...')
        }
      }
      
      // 触发下载
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      // 释放URL对象
      setTimeout(() => {
        window.URL.revokeObjectURL(url)
      }, 100)
      
      // 延迟显示成功消息并关闭加载
      setTimeout(() => {
        if (showSuccess) {
          ElMessage.success(successMsg)
        }
        // 延迟关闭加载状态
        setTimeout(() => {
          hideLoading()
        }, delay)
        resolve({ success: true, blob: response, fileName })
      }, delay)
    })
    
  } catch (error) {
    console.error('下载失败:', error)
    hideLoading()  // 出错时立即关闭加载
    
    if (errorHandler) {
      errorHandler(error)
    } else if (showError) {
      handleErrorMessage(error, '下载失败')
    }
    throw error
  }
}

/**
 * 执行Word文件下载
 * @param {Function} asyncFn - 异步函数，返回blob数据
 * @param {string} fileName - 下载的文件名
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @returns {Promise} 下载结果
 */
export const withWordDownload = (asyncFn, fileName = '文件.docx', loadingText = '正在生成Word文档...', options = {}) => {
  return withDownloadLoading(
    asyncFn, 
    fileName, 
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
    loadingText, 
    options
  )
}

/**
 * 执行Excel文件下载
 * @param {Function} asyncFn - 异步函数，返回blob数据
 * @param {string} fileName - 下载的文件名
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @returns {Promise} 下载结果
 */
export const withExcelDownload = (asyncFn, fileName = '文件.xlsx', loadingText = '正在生成Excel文件...', options = {}) => {
  return withDownloadLoading(
    asyncFn, 
    fileName, 
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 
    loadingText, 
    options
  )
}

/**
 * 执行PDF文件下载
 * @param {Function} asyncFn - 异步函数，返回blob数据
 * @param {string} fileName - 下载的文件名
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @returns {Promise} 下载结果
 */
export const withPdfDownload = (asyncFn, fileName = '文件.pdf', loadingText = '正在生成PDF文件...', options = {}) => {
  return withDownloadLoading(
    asyncFn, 
    fileName, 
    'application/pdf', 
    loadingText, 
    options
  )
}

/**
 * 执行通用文件下载
 * @param {Function} asyncFn - 异步函数，返回blob数据
 * @param {string} fileName - 下载的文件名
 * @param {string} mimeType - 文件MIME类型
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @returns {Promise} 下载结果
 */
export const withFileDownload = (asyncFn, fileName, mimeType, loadingText, options = {}) => {
  return withDownloadLoading(asyncFn, fileName, mimeType, loadingText, options)
}

/**
 * 创建带加载状态的函数包装器
 * @param {Function} fn - 原始函数
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @returns {Function} 包装后的函数
 */
export const createLoadingWrapper = (fn, loadingText = '处理中...', options = {}) => {
  return async (...args) => {
    return withLoading(() => fn(...args), loadingText, options)
  }
}

/**
 * 创建带下载加载状态的函数包装器
 * @param {Function} fn - 原始函数
 * @param {string} fileName - 下载的文件名
 * @param {string} mimeType - 文件MIME类型
 * @param {string} loadingText - 加载提示文本
 * @param {Object} options - 选项
 * @returns {Function} 包装后的函数
 */
export const createDownloadWrapper = (fn, fileName, mimeType, loadingText = '正在下载...', options = {}) => {
  return async (...args) => {
    return withDownloadLoading(() => fn(...args), fileName, mimeType, loadingText, options)
  }
}

export default {
  showLoading,
  hideLoading,
  withLoading,
  withDownloadLoading,
  withWordDownload,
  withExcelDownload,
  withPdfDownload,
  withFileDownload,
  createLoadingWrapper,
  createDownloadWrapper
}