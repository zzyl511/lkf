// /src/utils/dialogManager.js
import { ref } from 'vue'

class DialogManager {
  constructor() {
    this.dialogs = ref({})
  }
  
  /**
   * 注册对话框
   * @param {string} name - 对话框名称
   * @param {Object} config - 对话框配置
   */
  registerDialog(name, config) {
    this.dialogs.value[name] = {
      visible: false,
      params: {},  // 改为通用的 params 对象
      title: config.title || '对话框',
      component: config.component,
      dialogType: config.dialogType || 'qty',
      paramMapper: config.paramMapper || null,  // 新增：参数映射器
      ...config
    }
  }
  
  /**
   * 打开对话框
   * @param {string} name - 对话框名称
   * @param {Object} params - 通用的参数对象
   */
  openDialog(name, params = {}) {
    if (this.dialogs.value[name]) {
      this.dialogs.value[name].visible = true
      this.dialogs.value[name].params = { ...params }
      console.log(`打开对话框 ${name}, 参数:`, params)
    } else {
      console.warn(`对话框 ${name} 未注册`)
    }
  }
  
  /**
   * 关闭对话框
   * @param {string} name - 对话框名称
   */
  closeDialog(name) {
    if (this.dialogs.value[name]) {
      this.dialogs.value[name].visible = false
      this.dialogs.value[name].params = {}
      console.log(`关闭对话框 ${name}`)
    }
  }
  
  /**
   * 获取对话框参数
   * @param {string} name - 对话框名称
   * @returns {Object} 对话框参数
   */
  getDialogParams(name) {
    return this.dialogs.value[name]?.params || {}
  }
  
  /**
   * 检查对话框是否可见
   * @param {string} name - 对话框名称
   * @returns {boolean}
   */
  isDialogVisible(name) {
    return this.dialogs.value[name]?.visible || false
  }
  
  /**
   * 获取对话框配置
   * @param {string} name - 对话框名称
   * @returns {Object} 对话框配置
   */
  getDialogConfig(name) {
    return this.dialogs.value[name] || null
  }
}

// 创建单例实例
const dialogManager = new DialogManager()

export { dialogManager, DialogManager }