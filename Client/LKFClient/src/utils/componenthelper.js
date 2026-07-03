// componenthelper.js
// 表单组件工具模块

// 导入自定义组件（可以按需导入）
import PercentageInput from '@/components/Generic/PercentageInput.vue'
import LazySelect from '@/components/Generic/LazySelect.vue'
import BooleanTag from '@/components/Generic/BooleanTag.vue'
import CheckboxInput from '@/components/Generic/CheckboxInput.vue'
import CheckboxInputWrapper from '@/components/Generic/CheckboxInputWrapper.vue'
// Element Plus 组件映射
const elementComponentMap = {
  'input': 'el-input',
  'textarea': 'el-input',
  'select': 'el-select',
  'date': 'el-date-picker',
  'datetime': 'el-date-picker',
  'daterange': 'el-date-picker',
  'switch': 'el-switch',
  'checkbox': 'el-checkbox',
  'checkbox-group': 'el-checkbox-group',
  'radio': 'el-radio',
  'radio-group': 'el-radio-group',
  'cascader': 'el-cascader',
  'number': 'el-input-number',
  'slider': 'el-slider',
  'rate': 'el-rate',
  'color': 'el-color-picker',
  'time': 'el-time-picker',
  'time-select': 'el-time-select',
  'upload': 'el-upload',
  'tree-select': 'el-tree-select'
}

// 自定义组件映射
const customComponents = {
  'PercentageInput': PercentageInput,
  'LazySelect':LazySelect,
  'BooleanTag':BooleanTag,
  'CheckboxInput':CheckboxInput,
  'checkbox-input':CheckboxInputWrapper,
  // 可以继续注册其他自定义组件
}

// 已注册的自定义组件类型列表
let registeredCustomTypes = Object.keys(customComponents)

/**
 * 获取表单组件
 * @param {string} type 组件类型
 * @returns {string|Object} 返回组件名称（Element Plus组件）或组件对象（自定义组件）
 */
export function getFormComponent(type) {
  // 优先检查是否为已注册的自定义组件
  if (registeredCustomTypes.includes(type)) {
    return customComponents[type]
  }
  
  // 检查是否为 Element Plus 组件
  if (elementComponentMap[type]) {
    return elementComponentMap[type]
  }
  
  // 默认返回 el-input
  return 'el-input'
}

/**
 * 判断组件是否为自定义组件
 * @param {string} componentName 组件名称
 * @returns {boolean} 是否为自定义组件
 */
export function isCustomComponent(componentName) {
  return registeredCustomTypes.includes(componentName)
}

/**
 * 判断组件是否为 Element Plus 组件
 * @param {string} componentName 组件名称
 * @returns {boolean} 是否为 Element Plus 组件
 */
export function isElementComponent(componentName) {
  return !!elementComponentMap[componentName]
}

/**
 * 注册自定义组件
 * @param {string} name 组件名称
 * @param {Object} component 组件对象
 */
export function registerCustomComponent(name, component) {
  if (customComponents[name]) {
    console.warn(`自定义组件 "${name}" 已存在，将被覆盖`)
  }
  
  customComponents[name] = component
  registeredCustomTypes = Object.keys(customComponents)
  console.log(`已注册自定义组件: ${name}`)
}

/**
 * 批量注册自定义组件
 * @param {Object} components 组件映射对象
 */
export function registerCustomComponents(components) {
  Object.keys(components).forEach(name => {
    registerCustomComponent(name, components[name])
  })
}

/**
 * 获取所有已注册的自定义组件类型
 * @returns {string[]} 自定义组件类型列表
 */
export function getCustomComponentTypes() {
  return [...registeredCustomTypes]
}

/**
 * 获取所有 Element Plus 组件类型
 * @returns {string[]} Element Plus 组件类型列表
 */
export function getElementComponentTypes() {
  return Object.keys(elementComponentMap)
}

/**
 * 解析组件类型
 * @param {string} componentName 组件名称
 * @returns {Object} 包含组件类型和组件的对象
 */
export function resolveComponent(componentName) {
  if (isCustomComponent(componentName)) {
    return {
      type: 'custom',
      component: customComponents[componentName]
    }
  } else if (isElementComponent(componentName)) {
    return {
      type: 'element',
      component: elementComponentMap[componentName]
    }
  } else {
    return {
      type: 'unknown',
      component: 'el-input' // 默认组件
    }
  }
}

/**
 * 根据组件类型猜测表单组件的类型
 * @param {Object} column 列配置
 * @returns {string} 组件类型
 */
export function guessFormComponentType(column) {
  if (column.component) {
    return column.component
  }
  
  // 根据字段属性猜测组件类型
  if (column.prop?.includes('date') || column.prop?.includes('time')) {
    return 'date'
  }
  
  if (column.dict || column.options) {
    return 'select'
  }
  
  if (column.tag || column.prop?.includes('status')) {
    return 'switch'
  }
  
  if (typeof column.formatter === 'function') {
    return 'input'
  }
  
  return 'input'
}

/**
 * 获取组件默认属性
 * @param {string} componentType 组件类型
 * @param {Object} field 字段配置
 * @returns {Object} 组件属性
 */
export function getComponentDefaultProps(componentType, field = {}) {
  const defaultProps = {
    placeholder: `请输入${field.label || field.prop || ''}`,
    clearable: true,
    style: { width: field.width || '200px' }
  }
  
  // 根据组件类型添加特定属性
  switch (componentType) {
    case 'textarea':
    case 'el-input':
      if (componentType === 'textarea') {
        defaultProps.type = 'textarea'
        defaultProps.rows = field.rows || 3
      }
      break
      
    case 'date':
    case 'datetime':
    case 'daterange':
    case 'el-date-picker':
      defaultProps.valueFormat = 'YYYY-MM-DD'
      defaultProps.format = 'YYYY-MM-DD'
      if (componentType === 'daterange') {
        defaultProps.type = 'daterange'
        defaultProps.rangeSeparator = '至'
        defaultProps.startPlaceholder = '开始时间'
        defaultProps.endPlaceholder = '结束时间'
      } else if (componentType === 'datetime') {
        defaultProps.type = 'datetime'
        defaultProps.valueFormat = 'YYYY-MM-DD HH:mm:ss'
        defaultProps.format = 'YYYY-MM-DD HH:mm:ss'
      }
      break
      
    case 'number':
    case 'el-input-number':
      defaultProps.min = field.min !== undefined ? field.min : 0
      defaultProps.max = field.max !== undefined ? field.max : 999999999
      defaultProps.step = field.step || 1
      break
      
    case 'select':
    case 'el-select':
      defaultProps.filterable = field.filterable !== false
      break
      
    case 'checkbox-group':
    case 'el-checkbox-group':
    case 'radio-group':
    case 'el-radio-group':
      defaultProps.border = field.border || false
      break
  }
  
  return defaultProps
}

/**
 * 获取字段的选项数据
 * @param {Object} field 字段配置
 * @param {Object} dicts 字典数据
 * @returns {Array} 选项数组
 */
export function getFieldOptions(field, dicts = {}) {
  // 优先使用字段配置的 options
  if (Array.isArray(field.options)) {
    return field.options
  }
  
  // 其次使用函数形式的 options
  if (typeof field.options === 'function') {
    return field.options()
  }
  
  // 然后使用字典
  if (field.dict && dicts[field.dict]) {
    return dicts[field.dict]
  }
  
  // 返回空数组
  return []
}


// 导出组件映射，方便外部使用
export { elementComponentMap, customComponents }