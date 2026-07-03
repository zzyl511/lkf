/**
 * 通用转移配置模板工厂
 * 通过扩展此模板，可以快速创建各种转移配置场景
 * 功能特性：
 * 1. 提供完整的默认配置
 * 2. 支持自定义配置覆盖
 * 3. 自动处理配置验证
 * 4. 支持 api 节点配置
 */
export const createTransferConfig = (transferConfig) => {
  // 自动生成权限前缀函数
  const getPermissionPrefix = () => {
    const moduleCode = transferConfig?.code || ''
    return moduleCode ? `${moduleCode}:` : ''
  }
  
  // 自动为权限添加模块前缀
  const autoAddPermissionPrefix = (permissions) => {
    if (!permissions || !Array.isArray(permissions)) return permissions
    
    const prefix = getPermissionPrefix()
    if (!prefix) return permissions
    
    return permissions.map(permission => {
      if (typeof permission === 'string' && !permission.includes(':') && permission !== '*') {
        return `${prefix}${permission}`
      }
      return permission
    })
  }
  
  // 处理按钮配置，自动添加权限前缀
  const processButtons = (buttons) => {
    if (!Array.isArray(buttons)) return []
    
    return buttons.map(button => ({
      ...button,
      permission: autoAddPermissionPrefix(button.permission)
    }))
  }
  
  // 创建配置对象
  const config = {
    // 选择器配置
    selectorLabel: transferConfig?.selectorLabel || '选择项',
    selectorPlaceholder: transferConfig?.selectorPlaceholder || '请选择',
    valueField: transferConfig?.valueField || 'value',
    labelField: transferConfig?.labelField || 'label',
    nodeKey: transferConfig?.nodeKey || 'id',
    labelProp: transferConfig?.labelProp || 'name',
    childrenProp: transferConfig?.childrenProp || 'children',
    emptyText: transferConfig?.emptyText || '暂无数据',
    
    // 按钮配置
    hideAddBtn: transferConfig?.hideAddBtn || false,
    hideRemoveBtn: transferConfig?.hideRemoveBtn || false,
    addBtnText: transferConfig?.addBtnText || '添加>>',
    removeBtnText: transferConfig?.removeBtnText || '删除<<',
    
    // 树结构配置
    enableAllNode: transferConfig?.enableAllNode !== false,
    allNodeLabel: transferConfig?.allNodeLabel || '全部',
    allNodeValue: transferConfig?.allNodeValue || '-1',
    checkStrictly: transferConfig?.checkStrictly || false,
    
    // 样式配置
    containerClass: transferConfig?.containerClass || 'transfer-config-container',
    treeHeight: transferConfig?.treeHeight || 600,
    formItemWidth: transferConfig?.formItemWidth || 240,
    labelWidth: transferConfig?.labelWidth || '80px',
    gutter: transferConfig?.gutter || 20,
    formItemClass: transferConfig?.formItemClass || '',
    
    // 标题配置
    leftTitle: transferConfig?.leftTitle || '可选项目',
    rightTitle: transferConfig?.rightTitle || '已选项目',
    
    // 确认对话框配置
    confirmBeforeAdd: transferConfig?.confirmBeforeAdd || false,
    confirmBeforeRemove: transferConfig?.confirmBeforeRemove !== false,
    confirmAddText: transferConfig?.confirmAddText || '确认添加选中的项目吗？',
    confirmRemoveText: transferConfig?.confirmRemoveText || '确认移除选中的项目吗？',
    
    // 其他配置
    enableCache: transferConfig?.enableCache !== false,
    cacheKey: transferConfig?.cacheKey || 'generic-transfer-cache',
    showCount: transferConfig?.showCount !== false,
    
    // 默认查询参数
    defaultQueryParams: {
      selectedValue: null,
      ...(transferConfig?.defaultQueryParams || {})
    },
    
    // 自定义按钮配置
    customButtons: processButtons(transferConfig?.customButtons || []),
    
    // 验证规则
    validations: {
      selectorRequired: transferConfig?.validations?.selectorRequired !== false,
      minSelectedItems: transferConfig?.validations?.minSelectedItems || 0,
      maxSelectedItems: transferConfig?.validations?.maxSelectedItems || 0,
    },
    
    // 权限配置
    permissions: {
      addPerm: autoAddPermissionPrefix(transferConfig?.permissions?.addPerm || ['addPerm']),
      delPerm: autoAddPermissionPrefix(transferConfig?.permissions?.delPerm || ['DelPerm']),
      view: autoAddPermissionPrefix(transferConfig?.permissions?.view || ['view']),
    }
  }
  
  // API配置处理：支持两种方式
  // 1. 扁平化方式（为了向后兼容）
  // 2. api节点方式（新增支持）
  const apiConfig = transferConfig?.api || {}
  
  // 扁平化API配置，优先使用api节点中的配置
  config.getSelectorList = apiConfig.getSelectorList || transferConfig?.getSelectorList || null
  config.getAllItems = apiConfig.getAllItems || transferConfig?.getAllItems || null
  config.getSelectedConfig = apiConfig.getSelectedConfig || transferConfig?.getSelectedConfig || null
  config.addItems = apiConfig.addItems || transferConfig?.addItems || null
  config.removeItems = apiConfig.removeItems || transferConfig?.removeItems || null
  config.transferItems = apiConfig.transferItems || transferConfig?.transferItems || null
  
  // 事件回调处理
  const handlers = transferConfig?.handlers || {}
  config.onBeforeTransfer = handlers.onBeforeTransfer || transferConfig?.onBeforeTransfer || null
  config.onAfterTransfer = handlers.onAfterTransfer || transferConfig?.onAfterTransfer || null
  config.onSelectChange = handlers.onSelectChange || transferConfig?.onSelectChange || null
  config.onError = handlers.onError || transferConfig?.onError || null
  config.formatSelectorData = handlers.formatSelectorData || transferConfig?.formatSelectorData || ((data) => data)
  config.formatTreeData = handlers.formatTreeData || transferConfig?.formatTreeData || ((data) => data)
  
  // 配置验证
  const validateConfig = () => {
    const errors = []
    const warnings = []
    
    // 检查必需API方法
    const requiredMethods = ['getSelectorList', 'getAllItems', 'getSelectedConfig']
    requiredMethods.forEach(method => {
      if (typeof config[method] !== 'function') {
        errors.push(`必须提供 ${method} 方法`)
      }
    })
    
    // 检查至少一个转移方法
    const transferMethods = ['addItems', 'removeItems', 'transferItems']
    const hasTransferMethod = transferMethods.some(method => 
      typeof config[method] === 'function'
    )
    
    if (!hasTransferMethod) {
      errors.push('必须提供至少一个转移方法: addItems, removeItems 或 transferItems')
    }
    
    return {
      isValid: errors.length === 0,
      errors,
      warnings
    }
  }
  
  // 执行验证
  const validation = validateConfig()
  if (!validation.isValid) {
    console.error('转移配置验证失败:', validation.errors)
  }
  if (validation.warnings.length > 0) {
    console.warn('转移配置警告:', validation.warnings)
  }
  
  console.log('Transfer Config Created:', config)
  return config
}