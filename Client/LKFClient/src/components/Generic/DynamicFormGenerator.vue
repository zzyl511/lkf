<!-- DynamicFormGenerator.vue -->
<template>
  <el-form
    :ref="getFormRef"
    :model="form"
    :rules="formRules"
    :label-width="labelWidth"
  >
    <!-- 统一渲染逻辑：遍历 processedFieldRows -->
    <template v-for="(row, rowIndex) in processedFieldRows" :key="rowIndex">
      <!-- 每一行都是一个 el-row -->
      <el-row :gutter="rowGutter">
        <!-- 遍历该行内的所有字段 -->
        <template v-for="(field, fieldIndex) in row.fields" :key="field.prop || fieldIndex">
          <!-- 通过作用域插槽，允许父组件完全自定义某一行或某个字段的渲染 -->
          <slot
            name="field"
            :row="row"
            :rowIndex="rowIndex"
            :field="field"
            :fieldIndex="fieldIndex"
            :renderField="renderField"
          >
            <!-- 默认渲染行为：如果父组件没有通过 slot 自定义，则使用组件内部的 renderField 方法 -->
            <el-col :span="field.span" v-if="shouldRenderField(field)">
              <!-- 调用渲染方法 -->
              <component :is="renderField(field)"></component>
            </el-col>
          </slot>
        </template>
      </el-row>
    </template>
    
    <!-- 默认插槽用于添加额外的、非动态生成的表单内容 -->
    <slot></slot>
  </el-form>
</template>

<script setup>
import { ref, computed, h, resolveComponent,toRefs } from 'vue'
import { getFormComponent,  isCustomComponent, 
  guessFormComponentType,  } from '@/utils/componenthelper'
import dataformat from '@/utils/dataformat'
import { ElFormItem, ElOption, ElRadio, ElCheckbox } from 'element-plus'

const props = defineProps({
  form: { type: Object, required: true },
  context:{type: Object},
  mode: { type: String, default: 'add', validator: (v) => ['add', 'edit', 'detail'].includes(v) },
  fields: { type: Array, default: () => [] },
  dicts: { type: Object, default: () => ({}) },
  rules: { type: Object, default: () => ({}) },
  labelWidth: { type: String, default: '150px' },
  disabled: { type: Boolean, default: false },
  rowGutter: { type: Number, default: 20 },
  onChange: { type: Function, default: () => {} }
})

const emit = defineEmits(['change', 'field-change'])
const formRef = ref(null)
const getFormRef = (el) => {
  if (el) {
    formRef.value = el
  }
}
// 核心优化：统一配置处理
// 将输入的 fields 配置，无论是否有行结构，都统一转换为 { fields: [] } 的数组
const processedFieldRows = computed(() => {
  const rows = []
  let hasRowConfig=false
  // 首先检查是否有 row 配置
  for (const fieldConfig of props.fields) {
    if (fieldConfig.type === 'row' && fieldConfig.children) {
      hasRowConfig = true
      break
    }
  }
  if (hasRowConfig) {
  for (const fieldConfig of props.fields) {
    // 情况1：配置本身就是一行（包含多个字段）
    if (fieldConfig.type === 'row' && fieldConfig.children) {
      rows.push({
        ...fieldConfig, // 保留 row 的其他配置（如 gutter， 如果有的话）
        fields: fieldConfig.children.map(f => ({ ...f, component: f.component || 'input' }))
      })
    } }
}
    // 情况2：配置是单个字段
    else {
       const fields = props.fields.map(fieldConfig => ({
      ...fieldConfig,
      component: fieldConfig.component || 'input',}))
      rows.push({
        fields: fields
      })
    }
  return rows
})

// 计算表单验证规则
const formRules = computed(() => (props.mode === 'detail' ? {} : props.rules))

// 判断是否渲染字段
const shouldRenderField = (field) => {
  if (field.hidden) return false
 if (field.visible === false) return false
  // 3. 如果 visible 是函数，根据其返回值决定
  if (typeof field.visible === 'function') return field.visible(props.form)
  // 4. 默认渲染
  return true
}

// 获取字段值
const getFieldValue = (field) => props.form[field.prop]

// 获取占位符
const getPlaceholder = (field) => {
  if (field.disabled || props.mode === 'detail' || field.type === 'display') return undefined
  return field.placeholder || `请输入${field.label}`
}


// 判断字段是否禁用
const isFieldDisabled = (field) => {
  if (typeof field.disabled === 'function') {
    return field.disabled(props.mode, props.form)
  }
  return field.disabled || props.disabled || props.mode === 'detail'
}

// 判断字段是否只读
const isFieldReadonly = (field) => {
  if (typeof field.readonly === 'function') {
    return field.readonly(props.mode, props.form)
  }
  return field.readonly || field.type === 'display'
}
// 获取组件 props
const getComponentProps = (field) => {
  const baseProps = {
    controls: field.controls !== undefined ? field.controls : false,
    controlsPosition: field.controlsPosition,
    align: field.align,
    precision: field.precision,
    min: field.min,
    max: field.max,
    type:field.type,
    ...(field.props || {})
  }
  
  if (field.component === 'date') {
    baseProps.valueFormat = field.valueFormat || 'YYYY-MM-DD'
    baseProps.format = field.format || 'YYYY-MM-DD'
  }
  if (field.component === 'cascader') {
    baseProps.options = getFieldOptions(field)
  }
  if (field.component === 'tree-select'&& !baseProps.data) {
    baseProps.data = getFieldOptions(field)
  }
  // 处理 input[type=number] 去掉上下箭头
if (field.component === 'input' && field.type === 'number') {
  baseProps.inputStyle = {
    ...(baseProps.inputStyle || {}),
    '-moz-appearance': 'textfield'
  }
}
  return baseProps
}

// 获取组件事件
const getComponentEvents = (field) => ({
  ...(field.events || {}),
  // 统一注入 change 事件处理
  change: (value) => handleFieldChange(field, value)
})

// 新增一个同步版本的函数，用于不需要异步的场景
const getFieldOptionsSync = (field) => {
  if (field.dict && props.dicts[field.dict]) return props.dicts[field.dict]
  if (field.dicts) return field.dicts
  if (Array.isArray(field.options)) return field.options
  return []
}

// 异步版本
const getFieldOptionsAsync = async (field) => {
  if (field.dict && props.dicts[field.dict]) return props.dicts[field.dict]
  if (field.dicts) return field.dicts
  
  if (typeof field.options === 'function') {
    try {
      const result = await field.options()
      return Array.isArray(result) ? result : []
    } catch (error) {
      console.error(`获取字段 ${field.prop} 的选项失败:`, error)
      return []
    }
  }
  
  if (Array.isArray(field.options)) return field.options
  return []
}

// 在组件中管理异步加载的选项
const asyncOptions = ref({})
const isLoadingOptions = ref({})

// 异步加载字段选项
const loadFieldOptions = async (field) => {
  if (!field.prop || isLoadingOptions.value[field.prop]) return
  
  if (typeof field.options === 'function') {
    isLoadingOptions.value[field.prop] = true
    try {
      asyncOptions.value[field.prop] = await getFieldOptionsAsync(field)
    } catch (error) {
      console.error(`加载字段 ${field.prop} 选项失败:`, error)
      asyncOptions.value[field.prop] = []
    } finally {
      isLoadingOptions.value[field.prop] = false
    }
  }
}

// 修改 getFieldOptions 为统一入口
const getFieldOptions = (field) => {
 
  // 如果是异步字段且有缓存结果，使用缓存
  if (field.prop && asyncOptions.value[field.prop] !== undefined) {
    return asyncOptions.value[field.prop]
  }
  
  // 否则使用同步版本
  return getFieldOptionsSync(field)
}

// 获取字段验证规则
const getFieldRules = (field) => (props.mode === 'detail' ? [] : field.rules || [])

// 格式化字段值
const formatFieldValue = (value, field) => {
  if (value == null || value === '') return ''
  if (field.displayText ) {
    return field.displayText
  }
  if (field.dict && props.dicts[field.dict]) {
    return dataformat.formatdictvalue(value, props.dicts[field.dict])
  }

   const options = getFieldOptions(field)
  if (options && options.length > 0) {
    const findLabelInOptions = (opts, val) => {
      for (const opt of opts) {
        // 如果找到匹配的选项
        if (opt.value == val) {  // 使用 == 而不是 ===，处理字符串和数字的匹配
          return opt.label
        }
        // 如果是树形结构，递归查找
        if (opt.children && Array.isArray(opt.children)) {
          const childLabel = findLabelInOptions(opt.children, val)
          if (childLabel) return childLabel
        }
      }
      return null
    }
    
    const label = findLabelInOptions(options, value)
    if (label) {
      return label
    }
  }

  if (field.formatter && typeof field.formatter === 'function') {
    return field.formatter(value)
  }
  return dataformat.formatFieldValue(value, field)
}
// 在渲染前预先加载异步选项
watch(() => props.fields, (newFields) => {
  newFields.forEach(field => {
    if (typeof field.options === 'function') {
      loadFieldOptions(field)
    }
  })
}, { immediate: true })
// 处理字段变化
const handleFieldChange = (field, value) => {
  emit('field-change', field.prop, value, field)
  if (field.onChange) field.onChange(value, field, props.form)
  props.onChange(field.prop, value, field)
}

// --- 核心渲染方法：根据字段配置返回 VNode ---
const renderField = (field) => {
  // 详情模式
  if (props.mode === 'detail'||field.type==='display') {
    return h(
    ElFormItem,
    {
      label: field.label,
      prop: field.prop,
      rules: getFieldRules(field)
    },
    () => h('span', { class: 'detail-value' }, formatFieldValue(getFieldValue(field), field)))
  }
    let Component
    const componentType = field.component || guessFormComponentType(field)
   // 1. 优先判断是否为“组件对象”（Object 或 Function）
  //    如果是，直接作为自定义组件使用
  if (
    field.component &&
    (typeof field.component === 'object' || typeof field.component === 'function')
  ) {
    Component = field.component
  } else {
  // 编辑/新增模式 
    // 使用 componenthelper 中的函数判断组件类型
  if (isCustomComponent(componentType)) {
    // 自定义组件
    Component = getFormComponent(componentType)
  } else {
    // Element Plus 组件
    const elementComponentName = getFormComponent(componentType)
    try {
      Component = resolveComponent(elementComponentName)
    } catch (error) {
      console.warn(`组件 ${elementComponentName} 解析失败，使用 el-input 替代:`, error)
      try {
        Component = resolveComponent('el-input')
      } catch (e) {
        console.error('el-input 组件也未找到，使用原生 input', e)
        Component = 'input' // 回退到原生 input
      }
    }
  }
  }
  const children = []
  
  // 为特定组件类型添加子选项
  if (field.component === 'select'|| componentType === 'el-select') {
    children.push(...getFieldOptions(field).map(opt => 
      h(ElOption, { key: opt.value, label: opt.label, value: opt.value })
    ))
  } else if (field.component === 'radio-group'|| componentType === 'el-radio-group') {
    children.push(...getFieldOptions(field).map(opt => 
      h(ElRadio, { key: opt.value, label: opt.value }, () => opt.label)
    ))
  } else if (field.component === 'checkbox-group'|| componentType === 'el-checkbox-group') {
    children.push(...getFieldOptions(field).map(opt => 
      h(ElCheckbox, { key: opt.value, label: opt.value }, () => opt.label)
    ))
  }
  // 准备组件属性
  const componentProps = {
    modelValue: getFieldValue(field),
    'onUpdate:modelValue': (val) => { 
      console.log(`字段 ${field.prop} 值更新:`, val)
      props.form[field.prop] = val 
      handleFieldChange(field, val)
    },
    context:props.context,
    placeholder: getPlaceholder(field),
    disabled: isFieldDisabled(field),
    readonly: isFieldReadonly(field),
    clearable: field.clearable !== false,
    ...getComponentProps(field),
     on: getComponentEvents(field)
//    ...getComponentEvents(field)
  }
//   const componentEvents = getComponentEvents(field)
  // 特殊处理
  if (field.component === 'textarea') {
    componentProps.type = 'textarea'
    componentProps.rows = field.rows || 3
  }
  
  if (field.component === 'input' || !field.component) {
    componentProps.type = field.type || 'text'
  }
  // 返回组件 VNode
  return h(
    ElFormItem,
    {
      label: field.label,
      prop: field.prop,
      rules: getFieldRules(field)
    },
    () => h(
      Component,
      componentProps,
 //      { on: componentEvents },
      // 传入子节点（对于 select, radio-group 等）
      () => children.length ? children : undefined
    )
  )
}
const getValidationErrors = () => {
  if (!formRef.value) {
    return {}
  }
  
  const errors = {}
  // 遍历表单的每个字段，收集验证错误信息
  // 注意：Element Plus 的 formRef 内部有一个 fields 数组，存储每个表单项的实例
  if (formRef.value.fields) {
    formRef.value.fields.forEach(field => {
      if (field.validateState === 'error' && field.validateMessage) {
        errors[field.prop] = field.validateMessage
      }
    })
  }
  
  return errors
}
const validate= async ()=>{
 try {
    if (!formRef.value) {
      console.warn('formRef 不存在，无法验证表单')
      return false
    }
    
    // 检查 formRef 是否有 validate 方法
    if (typeof formRef.value.validate !== 'function') {
      console.warn('formRef 没有 validate 方法', formRef.value)
      return false
    }
    
    // 使用 Promise 包装 Element Plus 的 validate 方法
    return new Promise((resolve, reject) => {
      formRef.value.validate((valid, fields) => {
        if (valid) {
          resolve(true)
        } else {
          console.log('表单验证失败:', fields)
          resolve(false)
        }
      })
    }).catch(error => {
      console.error('表单验证过程中发生错误:', error)
      return false
    })
  } catch (error) {
    console.error('执行表单验证时发生错误:', error)
    return false
  }
}
// 暴露方法与属性
defineExpose({
  formRef, // 暴露表单引用，供父组件调用 validate 等方法
  validate,
  getValidationErrors,
  clearValidate: () => formRef.value?.clearValidate(),
  getFieldRules,
  getFieldOptions,
  formatFieldValue,
  renderField // 暴露渲染方法，方便作用域插槽调用
})
</script>

<style scoped>
.detail-value {
  color: #606266;
  font-weight: 500;
}
:deep(.el-input__inner::-webkit-inner-spin-button),
:deep(.el-input__inner::-webkit-outer-spin-button) {
  -webkit-appearance: none;
  margin: 0;
}
</style>