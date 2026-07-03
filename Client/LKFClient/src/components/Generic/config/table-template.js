// config-template.js

import { rowKey } from "element-plus/es/components/table-v2/src/common.mjs"
import { reactive } from 'vue'
/**
 * 通用CRUD配置模板
 * 通过扩展此模板，可以快速创建各种业务模块的配置
 * 功能特性：
 * 1. 自动为权限添加模块前缀
 * 2. 支持控制默认按钮显示/隐藏
 * 3. 支持自定义按钮与默认按钮智能合并
 * 4. 统一的权限处理和验证
 */

export const createCRUDConfig = (moduleConfig) => {
    // 自动生成权限前缀函数
  const getPermissionPrefix = () => {
 //   const moduleCode = moduleConfig?.code || ''
 //   return moduleCode ? `${moduleCode}:` : ''
  return moduleConfig?.code ? `${moduleConfig.code}:` : ''
  }
  
  // ✅ 动作锁（全局唯一）
const state = reactive({
  actionLock: {
    action: null,
    loading: false
  }
})
// ✅ 统一按钮执行器（自动加锁 / 解锁）
const runButton = async (button, context = {}) => {
  if (typeof button?.handler !== 'function') return

  // 加锁（包含自己）
  state.actionLock.action = button.action
  state.actionLock.loading = true

  try {
    await button.handler({
      ...context,
      unlock
    })
  } catch (err) {
    console.error('[CRUD Button Error]', err)
  } finally {
    unlock()
  }

  function unlock () {
    state.actionLock.action = null
    state.actionLock.loading = false
  }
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
  //  if (!Array.isArray(buttons)) return []
    
    return buttons.map(button => ({
      ...button,
      permission: autoAddPermissionPrefix(button.permission)
    }))
  }
// 通用按钮合并函数
const mergeButtons = (defaultButtons, customButtons) => {
  if (!customButtons || !Array.isArray(customButtons)) {
    return defaultButtons
  }

  // 创建 action 到按钮的映射
  const buttonMap = new Map()
  
  // 首先添加默认按钮
  defaultButtons.forEach(button => {
    if (button.action) {
      buttonMap.set(button.action, button)
    } else {
      // 默认按钮也应该有 action，这里添加一个占位
      buttonMap.set(`default_${Date.now()}_${Math.random()}`, button)
    }
  })
  
  // 然后添加自定义按钮，会覆盖相同 action 的按钮
  customButtons.forEach(button => {
    if (button.action) {
      buttonMap.set(button.action, button)
    } else {
      // 如果自定义按钮没有 action，直接添加
      buttonMap.set(`custom_${Date.now()}_${Math.random()}`, button)
    }
  })
  
  return Array.from(buttonMap.values())
}
const getSearchWidth = (column) => {
  if (column.searchWidth) {
    return String(column.searchWidth)
  }

  const w = parseInt(column.width, 10)

  if (!isNaN(w) && w > 200) {
    return w + 'px'
  }

  return '200px'
}
// 智能合并搜索字段
  const generateMergedSearchColumns = () => {
    const tableColumns = moduleConfig?.tableColumns || []
    const customSearchColumns = moduleConfig?.searchColumns || []
    
    // 创建结果数组
    const mergedSearchColumns = [...customSearchColumns]
    
    // 用于跟踪已存在的搜索字段prop
    const existingProps = new Set(customSearchColumns.map(col => col.prop))
    
    // 从tableColumns中筛选出search:true的列
    const searchableTableColumns = tableColumns
      .filter(column => column.search === true && column.prop)
    
    // 合并tableColumns中search:true的列
    searchableTableColumns.forEach(column => {
      // 如果这个prop已经在customSearchColumns中存在，跳过
      if (existingProps.has(column.prop)) {
        return
      }
      let component=getSearchComponentType(column)

       // 根据组件类型确定默认操作符
  let defaultOp = 'contains'  // 默认操作符
  
  // 如果组件是选择类型，设置为equal
  if (component === 'select' || 
      component === 'checkbox-group' || 
      component === 'radio-group' ||
      component === 'cascader'||
      component === 'tree-select'||
      component==='switch') {
    defaultOp = 'equal'  // 精确匹配
  }
  
  // 如果是日期范围，使用between
  if (component === 'daterange' || component === 'datetimerange') {
    defaultOp = 'between'
  }
  
  // 如果是多选，使用in
  if (component === 'checkbox-group') {
    defaultOp = 'in'
  }
      // 构建搜索字段配置
      const searchColumn = {
        // 基础属性
        label: column.searchLabel || column.label,
        prop: column.prop,
        
        // 智能推测组件类型
        component: component,
        
        // 默认属性
        placeholder: getSearchPlaceholder(column),
        clearable: column.searchClearable !== false,
        width: getSearchWidth(column),
        op: column.searchOp || defaultOp,
        events: {
                'keyup.enter': (context) => context.handleQuery
            },
        // 选项和字典
        options: column.searchOptions || column.options || null,
        dict: column.searchDict || column.dict,
        
        // 额外配置
        ...column.searchProps,
        props: column.props || {}
      }
      
      mergedSearchColumns.push(searchColumn)
      existingProps.add(column.prop)
    })
    
    console.log('智能合并后的搜索字段:', mergedSearchColumns)
    return mergedSearchColumns
  }
   const getSearchComponentType = (column) => {
    // 优先使用显式指定的搜索组件
   return column.searchComponent || column.formComponent || 'input'
  }
  // 生成搜索字段占位符
  const getSearchPlaceholder = (column) => {
    if (column.searchPlaceholder) {
      return column.searchPlaceholder
    }
    
    const component = getSearchComponentType(column)
    const label = column.searchLabel || column.label
    
    if (component === 'select') {
      return `请选择${label}`
    }
    
    if (component === 'daterange') {
      return `请选择${label}范围`
    }
    
    if (component === 'checkbox' || component === 'checkbox-group') {
      return `请选择${label}`
    }
    
    if (component === 'radio' || component === 'radio-group') {
      return `请选择${label}`
    }
    
    return `请输入${label}`
  }
// 新增排序函数
const sortToolbarButtons = (buttons) => {
  if (!Array.isArray(buttons)) return []
  
  return buttons
    .map(button => ({
      ...button,
      // 确保每个按钮都有 sort 属性，默认值为 999
      sort: typeof button.sort === 'number' ? button.sort : 999
    }))
    .sort((a, b) => a.sort - b.sort) // 按 sort 值升序排列
}
const DEFAULT_BUTTON_CONFIGS = {
  add: { type: 'primary',icon: 'Plus',text: '新增',action: 'add',permission: ['add'],sort: 10},
  // 默认按钮的置灰规则。后端同事只要记住：
  // singleSelection = 只能选一条；requiresSelection = 至少选一条。
  // 这里给编辑/删除/详情预设规则，业务页面使用默认按钮时不用再重复配置。
  edit: {type: 'warning',icon: 'Edit',text: '修改',action: 'edit',permission: ['edit'],sort: 20,singleSelection: true},
  delete: {type: 'danger',icon: 'Delete',text: '删除',action: 'delete',permission: ['delete'],sort: 30,requiresSelection: true},
  details: {type: 'info',icon: 'Memo',text: '详情',action: 'details',permission: ['details'],sort: 40,singleSelection: true},
  export: {type: 'success',icon: 'Download',text: '导出',action: 'export',permission: ['export'],sort: 50},
  close: {type: 'info',icon: 'close',text: '关闭',action: 'close',permission: ['*'],sort: 500},
}
// 根据配置生成工具栏按钮
  const getToolbarButtons = () => {
    const toolbarButtonsConfig = {
      // 控制工具栏按钮是否显示的参数
      add: moduleConfig?.buttons?.add,      // 新增按钮，默认不显示
      edit: moduleConfig?.buttons?.edit,    // 修改按钮，默认不显示
      delete: moduleConfig?.buttons?.delete, // 删除按钮，默认不显示
      details: moduleConfig?.buttons?.details, // 详情按钮，默认不显示
      export: moduleConfig?.buttons?.export, // 导出按钮，默认不显示
      close:moduleConfig?.buttons?.close, // 关闭按钮，默认不显示
    }
    
    const defaultButtons = []
    // 定义各按钮的默认配置

    // 根据配置添加默认按钮
    if (toolbarButtonsConfig.add) {  defaultButtons.push(DEFAULT_BUTTON_CONFIGS.add)}
    if (toolbarButtonsConfig.edit) { defaultButtons.push(DEFAULT_BUTTON_CONFIGS.edit)}
    if (toolbarButtonsConfig.delete) { defaultButtons.push(DEFAULT_BUTTON_CONFIGS.delete)}
    if (toolbarButtonsConfig.details) { defaultButtons.push(DEFAULT_BUTTON_CONFIGS.details)}
    if (toolbarButtonsConfig.export) { defaultButtons.push(DEFAULT_BUTTON_CONFIGS.export)}
   if (toolbarButtonsConfig.close) { defaultButtons.push(DEFAULT_BUTTON_CONFIGS.close)}
       
// 2. 获取自定义的 toolbarButtons
  const customButtons = moduleConfig?.toolbarButtons || []
  
  // 3. 处理自定义按钮，自动添加缺失的默认属性
  const processedCustomButtons = customButtons.map(button => {
    const action = button.action
    
    // 如果按钮是默认类型（如 add、edit 等），则自动补全默认属性
    if (action && DEFAULT_BUTTON_CONFIGS[action]) {
      const defaultConfig = DEFAULT_BUTTON_CONFIGS[action]
      
      // 创建合并后的按钮配置
      const mergedButton = { ...defaultConfig }
      
      // 用自定义属性覆盖默认属性
      Object.keys(button).forEach(key => {
        if (key === 'permission' && button[key]) {
          // 特殊处理权限，自动添加前缀
          mergedButton[key] = button[key]
        } else if (key === 'sort' && typeof button[key] === 'number') {
          // 保留自定义排序
          mergedButton[key] = button[key]
        } else if (key !== 'action') {
          // 其他属性直接赋值
          mergedButton[key] = button[key]
        }
      })
      return mergedButton
    } else {
      // 非默认类型按钮，处理权限和排序默认值
      return {
        ...button,
        // 处理权限前缀
        permission: button.permission ? button.permission : ['*'],
        // 确保有 sort 属性
        sort: typeof button.sort === 'number' ? button.sort : 999
      }
    }
  })    
    // 合并自定义按钮和默认按钮
    const mergedButtons = mergeButtons(defaultButtons, processedCustomButtons)
    
    // 对按钮进行排序处理
  const sortedButtons = sortToolbarButtons(mergedButtons)
  
  // 返回处理后的按钮数组
  return processButtons(sortedButtons)
    
  }

   // 根据配置生成行操作按钮
  const getRowButtons = () => {
    const rowButtonsConfig = {
      // 控制行操作按钮是否显示的参数
      edit: moduleConfig?.rowButtonsConfig?.edit,    // 行编辑按钮，默认不显示
      delete: moduleConfig?.rowButtonsConfig?.delete, // 行删除按钮，默认不显示
      detail: moduleConfig?.rowButtonsConfig?.detail, // 行详情按钮，默认不显示
    }
    
    const defaultRowButtons = []
    
    // 根据配置添加默认行按钮
    if (rowButtonsConfig.edit) {
      defaultRowButtons.push({ 
        action: 'edit', 
        icon: 'Edit', 
        text: '修改', 
        tooltip: '修改', 
        showText: false, 
        permission: ['edit'] 
      })
    }
    
    if (rowButtonsConfig.delete) {
      defaultRowButtons.push({ 
        action: 'delete', 
        icon: 'Delete', 
        text: '删除', 
        tooltip: '删除', 
        showText: false, 
        permission: ['delete'] 
      })
    }
    
    if (rowButtonsConfig.detail) {
      defaultRowButtons.push({ 
        action: 'detail', 
        icon: 'View', 
        text: '详情', 
        tooltip: '详情', 
        showText: false, 
        permission: ['detail'] 
      })
    }
    
    // 合并自定义行按钮和默认行按钮
    const mergedRowButtons = mergeButtons(defaultRowButtons, moduleConfig?.rowButtons)
    
    // 返回处理后的行按钮数组
    return processButtons(mergedRowButtons)
  }

  // 基础配置
  const baseConfig = {
     // ✅ 状态（供模板使用）
  _state: state,
  // ✅ 按钮执行器
  _runButton: runButton,

    // 模块基本信息
    module: {
      name: moduleConfig?.name || '未命名模块',
      code: moduleConfig?.code || '',
      description: moduleConfig?.description || '',
      icon: moduleConfig?.icon || 'Folder',
    },
    showSearch:moduleConfig?.showSearch||false,
    showRightToolbar:moduleConfig?.showRightToolbar !== false,
    rowKey: moduleConfig?.rowKey||'id', // 请根据您的实际主键字段名修改
    // 新增 expand 配置
  expand: {
    enabled: moduleConfig?.expand?.enabled, // 启用 expand 列
    defaultExpanded: moduleConfig?.expand?.defaultExpanded, // 是否默认展开所有行
    fixed: moduleConfig?.expand?.fixed, // 是否固定 expand 列
      },
    // API配置
    api: {
      // 列表查询
      getList: moduleConfig?.api?.getList || null,
      // 根据ID获取模型
    getModelById:moduleConfig?.api?.getModelById||null,
      // 新增
      add: moduleConfig?.api?.add || null,
      // 修改
      edit: moduleConfig?.api?.edit || null,
      // 删除
      delete: moduleConfig?.api?.delete || null,
      // 导出
      export: moduleConfig?.api?.export || null,
      // 详情
      detail: moduleConfig?.api?.detail || null,
    },
    enableTempSave:moduleConfig?.enableTempSave||false,
    // 搜索字段配置
    searchColumns: generateMergedSearchColumns(),
    
    // 表格列配置
    tableColumns: moduleConfig?.tableColumns || [],
    
    // 表单字段配置
    formFields: moduleConfig?.formFields || [],
    
    
    // 工具栏按钮配置
    toolbarButtons: getToolbarButtons(),
    
    // 行操作按钮配置
    rowButtons:getRowButtons(),
    
    // 分页配置
    pagination: {
      pageSizes: moduleConfig?.pagination?.pageSizes || [30, 200, 500, 5000],
      defaultPage:moduleConfig?.pagination?.defaultPage||1,
      defaultRows:moduleConfig?.pagination?.defaultRows||30,
      layout: moduleConfig?.pagination?.layout || 'total, sizes, prev, pager, next, jumper',
      showSize: moduleConfig?.pagination?.showSize !== false,
      enabled:moduleConfig?.pagination?.enabled,
    },
    treeProps: moduleConfig?.treeProps ? { 
  children: moduleConfig.treeProps.children || 'children',
  hasChildren: moduleConfig.treeProps.hasChildren || 'hasChildren',
  treeIndex:moduleConfig.treeProps.treeIndex ||true,
  checkStrictly:moduleConfig.treeProps.checkStrictly||true,
} : undefined,
    // 默认查询参数
    defaultQueryParams:moduleConfig?.defaultQueryParams ||[],
    defaultSort:moduleConfig?.defaultSort,
    // 弹窗配置
    dialog: {
      width: moduleConfig?.dialog?.width || '600px',
      labelWidth: moduleConfig?.dialog?.labelWidth || '100px',
      formLabelWidth: moduleConfig?.dialog?.formLabelWidth || '100px',
      destroyOnClose: moduleConfig?.dialog?.destroyOnClose !== false,
    },
    
    // 表格配置
    table: {
      // 是否显示选择框
      selection: moduleConfig?.table?.selection===true,
      // 是否显示序号
      index: moduleConfig?.table?.index !== false,
      // 是否显示操作列
      operationColumn: moduleConfig?.table?.operationColumn,
      // 操作列宽度
      operationWidth: moduleConfig?.table?.operationWidth || 200,
      rowKey: moduleConfig?.table?.rowKey || 'id',
      stripe: moduleConfig?.table?.stripe !== false,
      border: moduleConfig?.table?.border !== false,
      showHeader: moduleConfig?.table?.showHeader !== false,
      highlightCurrentRow: moduleConfig?.table?.highlightCurrentRow !== false,
    },

    onFormLoad:moduleConfig?.onFormLoad,

    // 字典数据
    dicts: {
    // 默认包含推送状态字典
    sendStatus: [
      { value: '', label: '全部' }, 
      { value: 0, label: '未推送' },
      { value: 1, label: '成功' },
      { value: 2, label: '错误' }
    ],
    // 合并用户传入的自定义字典
    ...(moduleConfig?.dicts || {})
  },
    
    // 验证规则
    rules: moduleConfig?.rules || {},
    // ✅ 展示规则（业务状态 → 视图）
    display: {
      rowStyleRules: moduleConfig?.display?.rowStyleRules || [],
      rowClassRules: moduleConfig?.display?.rowClassRules || [],
      cellStyleRules: moduleConfig?.display?.cellStyleRules || [],
      ...(moduleConfig?.display || {})
    },
    // 自定义处理函数
    handlers: {
      beforeQuery: moduleConfig?.handlers?.beforeQuery || ((params) => params),
      afterQuery: moduleConfig?.handlers?.afterQuery || ((data) => data),
      beforeSave: moduleConfig?.handlers?.beforeSave || ((data) => data),
      afterSave: moduleConfig?.handlers?.afterSave || ((result) => result),
      beforeDelete: moduleConfig?.handlers?.beforeDelete || ((ids) => ids),
      afterDelete: moduleConfig?.handlers?.afterDelete || ((result) => result),
      formatSearchParams: moduleConfig?.handlers?.formatSearchParams || ((params) => params),
      formatFormData: moduleConfig?.handlers?.formatFormData || ((data) => data),
    },
  }
  console.log(baseConfig)
  return baseConfig
}

export const createEnabledColumn = (params, extendConfig = {}) => {
  const { 
    label='有效', 
    prop='enable', 
    defaultValue = true, 
    tagConfig,
    search =true,
    span=12,
  } = params;
  
  // 默认的标签配置
  const defaultTagConfig = [
    { value: true, label: '有效', type: 'success' },
    { value: false, label: '无效', type: 'danger' }
  ];
  
  // 返回完整的列配置对象
  return {
    label,
    prop,
    formComponent: 'switch',
    defaultValue,
    search,
    span,
    tag: tagConfig || defaultTagConfig,
    ...extendConfig  // 合并其他扩展配置
  };
};

export const createSendStatusColumn = (params, extendConfig = {}) => {
 const { 
    label = '推送状态', 
    prop = 'sendStatus', 
    search = true,
    width = 120,
     tagConfig,
    align = 'center',
     span=12,
  } = params;
  // 默认的标签配置
  const defaultTagConfig = [
{ value: 0, label: '未推送', type: 'info' },
{ value: 1, label: '成功', type: 'success' },
{ value: 2, label: '错误', type: 'danger' }
];
 
   return {
    // 基础配置
    label,
    prop,
    width,
    align,
     span,
    // 搜索配置
    search, 
    // 表单配置
    formComponent: 'select', 
    // 字典配置
    dict: params.dictName || 'sendStatus', 
    tag: tagConfig || defaultTagConfig,       
    // 合并扩展配置
    ...extendConfig
  };
};