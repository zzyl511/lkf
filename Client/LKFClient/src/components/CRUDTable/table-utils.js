// utils/table-utils.js
import { ElMessage } from 'element-plus'

/**
 * 统一的错误处理
 */
export class ErrorHandler {
  constructor() {
    if (ErrorHandler.instance) {
      return ErrorHandler.instance
    }
    ErrorHandler.instance = this
  }
  
  handleError(error, context = {}) {
    console.error('操作失败:', error, context)
    
    if (context.silent) {
      return null
    }
    
    let message = '操作失败'
    
    if (error.response) {
      // HTTP 错误
      switch (error.response.status) {
        case 400:
          message = error.response.data?.message || '请求参数错误'
          break
        case 401:
          message = '登录已过期，请重新登录'
          // 触发登录过期逻辑
          setTimeout(() => {
            window.location.href = '/login'
          }, 1500)
          break
        case 403:
          message = '权限不足，无法执行此操作'
          break
        case 404:
          message = '请求的资源不存在'
          break
        case 500:
          message = '服务器内部错误'
          break
        default:
          message = error.response.data?.message || `请求失败 (${error.response.status})`
      }
    } else if (error.request) {
      // 网络错误
      message = '网络连接失败，请检查网络'
    } else {
      // 其他错误
      message = error.message || '未知错误'
    }
    
    ElMessage.error(message)
    return message
  }
  
  static getInstance() {
    if (!ErrorHandler.instance) {
      ErrorHandler.instance = new ErrorHandler()
    }
    return ErrorHandler.instance
  }
}

/**
 * 缓存管理
 */
export class CacheManager {
  constructor() {
    this.dictCache = new Map()
    this.requestCache = new Map()
    this.CACHE_DURATION = 5 * 60 * 1000 // 5分钟
  }
  
  getDictLabel(dictName, value, dicts) {
    const cacheKey = `${dictName}_${value}`
    
    if (this.dictCache.has(cacheKey)) {
      return this.dictCache.get(cacheKey)
    }
    
    const dict = dicts?.[dictName] || []
    const item = dict.find(item => item.value === value)
    const result = item ? item.label : value
    
    this.dictCache.set(cacheKey, result)
    return result
  }
  
  getRequestCache(key) {
    const cached = this.requestCache.get(key)
    if (!cached) return null
    
    if (Date.now() - cached.timestamp > this.CACHE_DURATION) {
      this.requestCache.delete(key)
      return null
    }
    
    return cached.data
  }
  
  setRequestCache(key, data) {
    this.requestCache.set(key, {
      data,
      timestamp: Date.now()
    })
  }
  
  clearCache() {
    this.dictCache.clear()
    this.requestCache.clear()
  }
}

/**
 * 防抖函数
 */
export function debounce(func, wait, immediate = false) {
  let timeout
  return function executedFunction(...args) {
    const context = this
    const later = function() {
      timeout = null
      if (!immediate) func.apply(context, args)
    }
    const callNow = immediate && !timeout
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
    if (callNow) func.apply(context, args)
  }
}

/**
 * 节流函数
 */
export function throttle(func, limit) {
  let inThrottle
  return function(...args) {
    const context = this
    if (!inThrottle) {
      func.apply(context, args)
      inThrottle = true
      setTimeout(() => (inThrottle = false), limit)
    }
  }
}

/**
 * 深拷贝
 */
export function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') {
    return obj
  }
  
  if (obj instanceof Date) {
    return new Date(obj.getTime())
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => deepClone(item))
  }
  
  if (typeof obj === 'object') {
    const cloned = {}
    Object.keys(obj).forEach(key => {
      cloned[key] = deepClone(obj[key])
    })
    return cloned
  }
  
  return obj
}

/**
 * 格式化字段值
 */
export function formatFieldValue(value, field, dicts) {
  // 空值处理
  if (value === undefined || value === null || value === '') {
    return ''
  }
  
  // 日期时间格式化
  if (field.type === 'datetime' || field.type === 'date') {
    if (!value) return ''
    const date = new Date(value)
    if (isNaN(date.getTime())) return ''
    
    if (field.type === 'datetime') {
      return date.toLocaleString('zh-CN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      })
    } else {
      return date.toLocaleDateString('zh-CN')
    }
  }
  
  // 数字格式化
  if (field.type === 'number' || field.type === 'currency') {
    if (typeof value !== 'number') {
      value = parseFloat(value)
    }
    
    if (isNaN(value)) return '--'
    
    if (field.type === 'currency') {
      return '¥' + value.toLocaleString('zh-CN', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      })
    }
    
    if (field.precision !== undefined) {
      return value.toFixed(field.precision)
    }
    
    return value.toLocaleString('zh-CN')
  }
  
  // 字典翻译
  if (field.dict && dicts?.[field.dict]) {
    const dict = dicts[field.dict]
    const item = dict.find(item => String(item.value) === String(value))
    return item ? item.label : value
  }
  
  // 布尔值
  if (typeof value === 'boolean') {
    return value ? '是' : '否'
  }
  
  return value
}