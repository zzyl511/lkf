<!-- DefaultDialog.vue -->
<template>
  <el-dialog
    :title="title"
    v-model="dialogVisible"
    :width="config.dialogWidth || '600px'"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <!-- 使用 DynamicFormGenerator -->
    <DynamicFormGenerator
      ref="dynamicFormRef"
      :form="form"
      :mode="mode"
      :fields="computedFormFields"
      :dicts="config.dicts || {}"
      :rules="computedFormRules"
      :label-width="config.labelWidth || '100px'"
      :disabled="mode === 'detail'"
    />
    
    <template #footer>
      <div class="dialog-footer">
        <el-button v-if="canSaveTemp" type="warning" @click="handleSaveTemp">暂 存</el-button>
        <el-button v-if="canSaveTemp" type="info" @click="handleClearForm">清 除</el-button>
        <el-button v-if="mode !== 'detail'" type="primary" @click="submitForm" :loading="submitting">确 定</el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, computed, watch, defineEmits, defineProps, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

import { restoreTemp,saveTemp,clearTemp } from '@/utils/useTempSave'
const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'add', validator: (v) => ['add', 'edit', 'detail'].includes(v) },
  formData: { type: Object, default: () => ({}) },
  config: {
    type: Object,
    default: () => ({
      formFields: [],
      tableColumns: [],
      dialogWidth: '600px',
      labelWidth: '100px',
      api: { add: null, edit: null },
      rules: {},
      dicts: {}
    })
  }
})

const emit = defineEmits(['close', 'success'])
// ---------- 响应式数据 ----------
const dialogVisible = ref(false)
const form = ref({})
const submitting = ref(false)
// 关键：获取 DynamicFormGenerator 实例引用
const dynamicFormRef = ref(null)
// ---------- 计算属性 ----------
const title = computed(() => {
  const titles = { 'add': '新增', 'edit': '修改', 'detail': '详情' }
  return titles[props.mode] || '弹窗'
})
const canSaveTemp = computed(() => {
  return props.mode === 'add' && props.config.enableTempSave !== false
})
const KeyName=computed(()=>{return props.config.name})
// 计算最终传递给 DynamicFormGenerator 的字段配置
const computedFormFields = computed(() => {
    let fields = []
  // 优先级1: 使用 config.formFields
  if (props.config.formFields?.length > 0) {
    fields = props.config.formFields
  }
  // 优先级2: 从 tableColumns 生成
  else if (props.config.tableColumns?.length > 0) {
    fields = generateFormFieldsFromTableColumns(props.config.tableColumns)
  }
   // --- 关键修改1：过滤掉标记为 visible: false 的字段，使其不显示在表单中 ---
  // 注意：这里处理的是 fields 数组，它可能是多层结构（如包含 type: 'row'）
  const filterVisibleFields = (fieldList) => {
    return fieldList
      .filter(field => field.visible !== false) // 保留 visible 不为 false 的字段
      .map(field => {
        // 如果字段有 children（即一行多列），递归处理 children
        if (field.children && Array.isArray(field.children)) {
          return {
            ...field,
            children: filterVisibleFields(field.children)
          }
        }
        return field
      })
  }
  return filterVisibleFields(fields)
})
// 从表格列生成表单字段配置 (优化版)
const generateFormFieldsFromTableColumns = (tableColumns) => {
  const fields = tableColumns
    .filter(col => col.prop && col.prop !== 'operation'&& col.edit!=false) // 过滤操作列
    .map(col => {
      let fieldRules = col.rules || []
      if (col.required && !fieldRules.length) {
        fieldRules = [{ required: true, message: `${col.label}必须填写`, trigger: 'blur' }]
      }

      // 创建一个基础字段对象
      const field = {
        label: col.label || col.prop,
        prop: col.prop,
        component: col.formComponent || col.component,
        span: col.span || 24, // 默认占满一行
        placeholder: `请输入${col.label || col.prop}`,
        dict: col.dict,
        options: col.options,
        rules: fieldRules,
        formatter: col.formatter,
        tag: col.tag,
        events: col.events,
        props: col.props || {},
        defaultValue: col.defaultValue,  // 提取默认值
        readonly: col.readonly,         // 提取只读属性
        disabled: col.disabled,          // 提取禁用属性
        visible: col.visible !== undefined ? col.visible : true, //增加 visible 属性，默认为 true
      }
       // 遍历列的所有属性，将非表格特有的属性复制到字段
      for (const key in col) {
        if (
          col.hasOwnProperty(key) && !field.hasOwnProperty(key)
        ) {
          // 直接复制属性
          field[key] = col[key]
        }
      }
      return field
    })
  // 将生成的字段数组包装成一行（如果需要多列布局，可以在 config 中预先定义 formFields）
  return [{ type: 'row', children: fields }]
}

// 计算最终的表单验证规则 (合并字段规则和 config.rules)
const computedFormRules = computed(() => {
  if (props.mode === 'detail') return {}
  const mergedRules = {}
  // 收集所有字段自带的 rules
  computedFormFields.value.forEach(row => {
    const fields = row.children || [row]
    fields.forEach(field => {
      if (field.rules?.length) {
        mergedRules[field.prop] = field.rules
      }
    })
  })
  // 合并 config 中的全局 rules
  return { ...mergedRules, ...props.config.rules }
})
// --- 辅助函数，获取所有字段定义（包括隐藏的） ---
const getAllFieldDefinitions = () => {
  let allFields = []
  if (props.config.formFields?.length > 0) {
    allFields = flattenFields(props.config.formFields)
  } else if (props.config.tableColumns?.length > 0) {
    allFields = generateFormFieldsFromTableColumns(props.config.tableColumns)
                         .flatMap(row => row.children || [row]) // 拍平获取字段数组
  }
  return allFields
}

// 辅助函数：拍平可能的多层字段结构
const flattenFields = (fields) => {
  const result = []
  fields.forEach(field => {
    if (field.children && Array.isArray(field.children)) {
      result.push(...flattenFields(field.children))
    } else if (field.prop) { // 确保是一个有效的字段定义
      result.push(field)
    }
  })
  return result
}
// ---------- 方法 ----------
// 初始化表单
const initForm =async () => {
    if (canSaveTemp) {
    const restored = await restoreTemp({
      keyName: KeyName,
      isAddMode: true,
      enabled: true,
      defaultValues: getDefaultValuesFromFields()
    })
    if (restored) {
      form.value = restored
      return
    }
  }
  if (props.mode === 'add') {
    form.value = { // 1. 首先，从字段配置中获取默认值
      ...getDefaultValuesFromFields(),
      // 2. 然后，从全局配置中获取默认值
      ...props.config.defaultValues,
      // 3. 最后，从 props.formData 获取传递的默认值（优先级最高）
      ...props.formData}

  } else {
    form.value = { ...props.formData }
  }
}
// 辅助函数：从字段配置中提取默认值
const getDefaultValuesFromFields = () => {
  const defaultValues = {}
   // 获取所有字段的定义（包括 visible: false 的）
    const allFields = getAllFieldDefinitions()

    allFields.forEach(field => {
        if (field.defaultValue !== undefined) {
          defaultValues[field.prop] = typeof field.defaultValue === 'function'
          ? field.defaultValue() :
           field.defaultValue
        }// 其次使用全局默认值配置
        else if (props.config.defaultValues?.[field.prop] !== undefined) {
          defaultValues[field.prop] = props.config.defaultValues[field.prop]
        }
         else if (field.component === 'switch') {
          defaultValues[field.prop] = false
        } else if (field.component === 'checkbox-group') {
          defaultValues[field.prop] = []
        } else if (field.component === 'number') {
          defaultValues[field.prop] = 0
        } else {
          defaultValues[field.prop] = ''
        }
      })
  return defaultValues
}
// 提交表单 (关键修改：调用 DynamicFormGenerator 的验证)
const submitForm = async () => {
  // 1. 表单验证
  if (dynamicFormRef.value) {
     console.log('=== 表单验证开始 ===')
  console.log('当前表单数据:', JSON.parse(JSON.stringify(form.value)))
  console.log('验证模式:', props.mode)
  console.log('表单字段配置:', computedFormFields.value)
  console.log('验证规则:', computedFormRules.value)

    const isValid = await dynamicFormRef.value.validate()
    if (!isValid) {
      ElMessage.warning('请完善表单信息')

       // 获取更详细的验证错误信息
        if (dynamicFormRef.value.getValidationErrors) {
          const errors = dynamicFormRef.value.getValidationErrors()
          console.log('验证错误详情:', errors)
        }
        
      return
    }
  }
   // 提交前，确保所有字段（包括隐藏的）都有值
  const allFields = getAllFieldDefinitions()
  const finalFormData = { ...form.value }
  allFields.forEach(field => {
    // 如果最终数据中还没有这个字段的值
    if (!(field.prop in finalFormData)) {
      // 添加模式：尝试使用默认值
      if (props.mode === 'add' && field.defaultValue !== undefined) {
        finalFormData[field.prop] = typeof field.defaultValue === 'function' 
          ? field.defaultValue() 
          : field.defaultValue
      }
      // 编辑模式：理论上不应该发生，因为 initForm 已用 formData 初始化。此处为保险。
      // 如果编辑时某个隐藏字段在 formData 中不存在，此处可决定是否用默认值覆盖，通常保留原值。
      // 本例选择不处理，保留可能来自 formData 的 undefined。
    }
  })


  // 提交
  submitting.value = true
  try {
    let response
    if (props.mode === 'add' && props.config.api.add) {
      response = await props.config.api.add(form.value)
    } else if (props.mode === 'edit' && props.config.api.edit) {
      response = await props.config.api.edit(form.value)
    } else {
      response = { status: 'ok' }
    }
    if (response.status === 'ok' || response.code === 0) {
      ElMessage.success(`${props.mode === 'add' ? '新增' : '修改'}成功`)
       clearTemp({
    keyName: KeyName,
//    enabled: props.config.enableTempSave
  })
      emit('success', response.data)
      handleClose()
    }
    // else {   ElMessage.error(response.message || `${props.mode === 'add' ? '新增' : '修改'}失败`)}
  } catch (error) {
    console.error('提交失败:', error)
//    ElMessage.error(error.message || `${props.mode === 'add' ? '新增' : '修改'}失败`)
  } finally {
    submitting.value = false
  }
}
// 关闭
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
const handleSaveTemp = () => {
  saveTemp({
    keyName: KeyName,
    formValue: form.value,
//    canSaveTemp:canSaveTemp.value,
  })
}
const handleClearForm = () => {
  // 重置表单为默认值
  form.value = {
    ...getDefaultValuesFromFields(),
    ...props.config.defaultValues
  }
  // 清除本地暂存
  clearTemp({
    keyName: KeyName
  })
  ElMessage.info('已清除表单内容')
}
// ---------- 监听与生命周期 ----------
watch(() => props.show, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
    nextTick(initForm)
  }
}, { immediate: true })

watch(dialogVisible, (newVal) => {
  if (!newVal && props.show) {
    emit('close')
  }
})

// 暴露方法
defineExpose({ submitForm })
</script>