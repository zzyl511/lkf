/**
 * 窗口监控模块
 * 在新标签页打开内容并监控窗口关闭，支持任意类型的内容和 URL
 */
import { ElMessage, ElMessageBox } from 'element-plus'
// 存储所有定时器
const monitors = new Map()
let monitorIdCounter = 0

/**
 * 打开新窗口并监控关闭
 * @param {Blob|string|URL} content - 要打开的内容（Blob、URL 字符串、URL 对象）
 * @param {Object} options - 配置选项
 * @param {string} options.target - 打开方式 _blank/_self
 * @param {string} options.contentType - 内容类型（如 application/pdf, text/html 等）
 * @param {Function} options.onClose - 关闭时的回调函数
 * @param {number} options.checkInterval - 检查间隔（毫秒），默认 1000
 * @param {boolean} options.showMessage - 是否显示提示消息，默认 true
 * @param {string} options.closeMessage - 关闭时的提示消息
 * @param {string} options.blockMessage - 弹窗被拦截时的提示消息
 * @param {Function} options.onBlocked - 弹窗被拦截时的回调
 * @returns {Promise<{window: Window, stopMonitoring: Function}>}
 */
export function openWindow(content, options = {}) {
  const {
    target = '_blank',
    contentType = '',
    onClose = null,
    checkInterval = 1000,
    showMessage = false,
    closeMessage = '窗口已关闭',
    blockMessage = '请允许浏览器弹出新窗口，或检查弹窗拦截设置',
    onBlocked = null
  } = options

  return new Promise((resolve, reject) => {
    try {
      let url

      // 处理不同类型的内容
      if (content instanceof Blob) {
        // Blob 对象，创建临时 URL
        url = URL.createObjectURL(content)
      } else if (content instanceof URL) {
        // URL 对象，直接使用 href
        url = content.href
      } else if (typeof content === 'string') {
        // 字符串，判断是否为 URL
        if (content.startsWith('http://') || content.startsWith('https://') || 
            content.startsWith('blob:') || content.startsWith('data:')) {
          url = content
        } else {
          // 非 URL 字符串，当作 HTML 内容处理
          const blob = new Blob([content], { 
            type: contentType || 'text/html;charset=utf-8' 
          })
          url = URL.createObjectURL(blob)
        }
      } else {
        reject(new Error('无效的内容数据，请传入 Blob、URL 或字符串'))
        return
      }

      // 打开新窗口
      const newWindow = window.open(url, target)

      if (!newWindow) {
        // 浏览器阻止了弹窗
        if (content instanceof Blob || (!url.startsWith('http') && !url.startsWith('https'))) {
          URL.revokeObjectURL(url)
        }
        
        if (showMessage) {
          ElMessage.warning(blockMessage)
        }
        
        if (typeof onBlocked === 'function') {
          onBlocked()
        }
        
        reject(new Error('弹窗被拦截'))
        return
      }

      // 生成唯一 ID
      const monitorId = ++monitorIdCounter

      // 开始监控窗口关闭
      const timer = setInterval(() => {
        if (newWindow.closed) {
          clearInterval(timer)
          
          // 从 Map 中移除
          monitors.delete(monitorId)

          // 释放 URL 资源（仅对 Blob 创建的 URL）
          if (content instanceof Blob || 
              (typeof content === 'string' && !content.startsWith('http') && !content.startsWith('https') && !content.startsWith('blob:'))) {
            URL.revokeObjectURL(url)
          }

          // 显示关闭消息
          if (showMessage) {
            ElMessage.success(closeMessage)
          }

          // 执行回调
          if (typeof onClose === 'function') {
            onClose()
          }

          resolve({ window: newWindow, stopMonitoring: () => {} })
        }
      }, checkInterval)

      // 存储定时器
      monitors.set(monitorId, {
        timer,
        url: (content instanceof Blob || 
              (typeof content === 'string' && !content.startsWith('http') && !content.startsWith('https'))) ? url : null,
        window: newWindow
      })

      resolve({
        window: newWindow,
        stopMonitoring: () => {
          clearInterval(timer)
          monitors.delete(monitorId)
          if (monitors.get(monitorId)?.url) {
            URL.revokeObjectURL(url)
          }
        }
      })
    } catch (error) {
      console.error('打开窗口失败:', error)
      reject(error)
    }
  })
}

/**
 * 从 API 响应中打开窗口
 * @param {Promise} apiCall - API 调用返回 Promise
 * @param {Object} options - 同 openWindow 的 options
 * @returns {Promise<{window: Window, stopMonitoring: Function}>}
 */
export async function openWindowFromApi(apiCall, options = {}) {
  try {
    const response = await apiCall
    
    // 自动检测内容类型
    let contentType = options.contentType
    if (!contentType && response instanceof Blob) {
      contentType = response.type || 'application/octet-stream'
    }
    
    return await openWindow(response, {
      ...options,
      contentType
    })
  } catch (error) {
    console.error('获取数据失败:', error)
    ElMessage.error('获取数据失败')
    throw error
  }
}

/**
 * 打开 HTML 内容
 * @param {string} htmlContent - HTML 字符串
 * @param {Object} options - 同 openWindow 的 options
 * @returns {Promise<{window: Window, stopMonitoring: Function}>}
 */
export function openHtmlContent(htmlContent, options = {}) {
  return openWindow(htmlContent, {
    ...options,
    contentType: 'text/html'
  })
}

/**
 * 打开图片
 * @param {Blob|string|URL} imageData - 图片数据、URL 字符串或 URL 对象
 * @param {Object} options - 同 openWindow 的 options
 * @returns {Promise<{window: Window, stopMonitoring: Function}>}
 */
export function openImage(imageData, options = {}) {
  return openWindow(imageData, {
    ...options,
    contentType: imageData instanceof Blob ? imageData.type : 'image/*'
  })
}

/**
 * 打开文本内容
 * @param {string} textContent - 文本内容
 * @param {Object} options - 同 openWindow 的 options
 * @returns {Promise<{window: Window, stopMonitoring: Function}>}
 */
export function openTextContent(textContent, options = {}) {
  return openWindow(textContent, {
    ...options,
    contentType: 'text/plain'
  })
}

/**
 * 清理所有监控定时器
 */
export function cleanupAllMonitors() {
  monitors.forEach((monitor) => {
    clearInterval(monitor.timer)
    if (monitor.url) {
      URL.revokeObjectURL(monitor.url)
    }
  })
  monitors.clear()
}

/**
 * 获取当前活跃的监控数量
 */
export function getActiveMonitorCount() {
  return monitors.size
}

export default {
  openWindow,
  openWindowFromApi,
  openHtmlContent,
  openImage,
  openTextContent,
  cleanupAllMonitors,
  getActiveMonitorCount
}