<template>
  <el-form
    :model="searchParams"
    ref="searchFormRef"
    :inline="true"
    v-show="showSearch"
    label-width="auto"
  >
    <!-- 动态生成搜索字段 -->
    <el-form-item
      v-for="(column, index) in searchColumns"
      :key="`search-${index}`"
      :label="column.label"
      :prop="column.prop"
    >
        <!-- 日期区间选择 -->
        <template v-if="column.component === 'daterange'">
             <el-date-picker 
             v-model="searchParams[column.prop]"
                    type="daterange"
                    range-separator="至"
                    start-placeholder="开始时间"
                    end-placeholder="结束时间"
                    value-format="YYYY-MM-DD" />
        </template>
        <!-- 非日期区间组件 -->
      <template v-else>
         <!-- 自定义组件 -->
        <component
          v-if="isCustomComponent(column.component)"
          :is="resolveComponent(column.component)"
          v-model="searchParams[column.prop]"
          :placeholder="column.placeholder || getPlaceholder(column)"
          :clearable="column.clearable !== false"
          :style="{ width: column.width || '200px' }"
          :disabled="column.disabled"
          v-bind="getComponentProps(column)"
          v-on="getComponentEvents(column)"
        />
        <!-- Element Plus 组件 -->
      <component v-else
        :is="getFormComponent(column.component)"
        v-model="searchParams[column.prop]"
        :placeholder="column.placeholder || `请输入${column.label}`"
        :clearable="column.clearable !== false"
        :style="{ width: column.width || '200px' }"
        v-bind="column.props || {}"
        v-on="getComponentEvents(column)"
      >
        <!-- 下拉框选项 -->
        <template v-if="column.component === 'select' || column.component === 'el-select'">
          <el-option
            v-for="option in getColumnOptions(column)"
            :key="option.value"
            :label="option.label"
            :value="option.value"
            :disabled="option.disabled"
          />
        </template>
        
        <!-- 单选按钮组 -->
        <template v-else-if="column.component === 'radio-group' || column.component === 'el-radio-group'">
          <el-radio
            v-for="option in getColumnOptions(column)"
            :key="option.value"
            :label="option.value"
            :border="column.border"
          >
            {{ option.label }}
          </el-radio>
        </template>
        
        <!-- 多选框组 -->
        <template v-else-if="column.component === 'checkbox-group' || column.component === 'el-checkbox-group'">
          <el-checkbox
            v-for="option in getColumnOptions(column)"
            :key="option.value"
            :label="option.value"
            :border="column.border"
          >
            {{ option.label }}
          </el-checkbox>
        </template>

    
      </component>
      </template>
    </el-form-item>

    <!-- 搜索按钮区域 -->
    <el-form-item >
      <el-button
        type="primary"
        icon="Search"
        @click="handleSearch"
        :loading="loading"
      >
        搜索
      </el-button>
      <el-button
        icon="Refresh"
        @click="handleReset"
      >
        清空
      </el-button>
      
      <!-- 扩展按钮插槽 -->
      <slot name="extra-buttons"></slot>
    </el-form-item>
  </el-form>
</template>

<script setup>
import { ref, computed, watch, defineEmits, defineProps, nextTick } from 'vue'
import { 
  getFormComponent, 
  isCustomComponent, resolveComponent
} from '@/utils/componenthelper'
// Props定义
const props = defineProps({
  // 搜索字段配置
  columns: {
    type: Array,
    default: () => []
  },
  // 是否显示搜索区域
  showSearch: {
    type: Boolean,
    default: false
  },
  // 默认搜索参数
  defaultParams: {
    type: Object,
    default: () => ({})
  },
  // 加载状态
  loading: {
    type: Boolean,
    default: false
  },
  // 是否紧凑模式
  compact: {
    type: Boolean,
    default: false
  },
   dicts: {
    type: Object,
    default: () => ({})
  },
})

// 定义事件
const emit = defineEmits(['search', 'reset', 'update:params', 'field-change'])

// 响应式数据
const searchFormRef = ref(null)
const searchParams = ref({ ...props.defaultParams })
const filterRules = ref([])
// 计算属性
const searchColumns = computed(() => {
  return props.columns.map(column => ({
    clearable: true,
    ...column
  }))
})

// 监听搜索参数变化
watch(searchParams, (newVal) => {
  emit('update:params', newVal)
}, { deep: true })

// 监听外部默认参数变化
watch(() => props.defaultParams, (newVal) => {
  searchParams.value = { ...newVal }
}, { deep: true })



// 获取字段选项
const getColumnOptions = (column) => {
  // 优先使用字典
  if (column.dict && props.dicts?.[column.dict]) {
    return props.dicts[column.dict]
  }
  if (typeof column.options === 'function') {
    return column.options()
  }
  if (Array.isArray(column.options)) {
    return column.options
  }
  return []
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
    ...(field.props || {})
  }
  
  if (field.component === 'date') {
    baseProps.valueFormat = field.valueFormat || 'YYYY-MM-DD'
    baseProps.format = field.format || 'YYYY-MM-DD'
  }
  if (field.component === 'cascader') {
    baseProps.options = getFieldOptions(field)
  }
  if (field.component === 'tree-select') {
    baseProps.data = getFieldOptions(field)
  }
  return baseProps
}
// 获取组件事件
const getComponentEvents = (column) => {
  const events = column.events || {}
  
  // 如果配置了回车搜索，添加keyup.enter事件
  if (column.enterToSearch !== false) {
    if (column.component === 'input' || column.component === 'text') {
      events['keyup.enter'] = () => {
        handleSearch()
      }
    }
  }
  
  return events
}

// 搜索处理
const handleSearch = () => {
    filterRules.value = []
  // 过滤空值参数
//  const params = {}
  Object.keys(searchParams.value).forEach(key => {
    const value = searchParams.value[key]
    const col=props.columns.find(col => col.prop === key)
    if (value !== '' && value !== null && value !== undefined) {
      if (Array.isArray(value) && value.length === 0) {
        return
      }
      if(col.component=="daterange")
      {
      filterRules.value.push({
    field: key,
    op: col.op,
    value: value[0] + '至' + value[1],
      })}
      else{
      filterRules.value.push({
    field: key,
    op: col.op,
    value: value
    })}
}})
  console.log('搜索参数:', filterRules.value)
  emit('search', filterRules.value)
}

// 重置搜索
const handleReset = () => {
  if (searchFormRef.value) {
    searchFormRef.value.resetFields()
  }
  
  // 重置为默认值
  searchParams.value = { ...props.defaultParams }
  
  
  
  emit('reset')
}

// 获取当前搜索参数
const getSearchParams = () => {
  return { ...searchParams.value }
}

// 设置搜索参数
const setSearchParams = (params) => {
  searchParams.value = { ...searchParams.value, ...params }
}

// 清空搜索参数
const clearSearchParams = () => {
  if (searchFormRef.value) {
    searchFormRef.value.resetFields()
  }
  searchParams.value = { ...props.defaultParams }
}

// 暴露方法
defineExpose({
  getSearchParams,
  setSearchParams,
  clearSearchParams,
  handleSearch,
  handleReset
})
</script>
