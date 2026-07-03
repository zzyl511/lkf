<!-- LazySelect.vue 修复版本 -->
<template>
  <el-select
    v-model="selectedValue"
    filterable
    clearable
    remote
    reserve-keyword
    :remote-method="handleSearch"
    :loading="loading"
    :placeholder="placeholder"
    @visible-change="handleVisibleChange"
  >
    <el-option
      v-for="item in options"
      :key="item.value"
      :label="item.label"
      :value="item.value"
    />
    <div v-if="hasMore" class="load-more" @click="loadMore">
      加载更多
    </div>
  </el-select>
</template>

<script setup>
import { ref, watch, defineProps, defineEmits, onMounted, nextTick } from 'vue'
import { ElIcon } from 'element-plus'

const props = defineProps({
  modelValue: [String, Number],
  api: Function,
  placeholder: {
    type: String,
    default: '请输入搜索'
  },
  // 初始值对应的选项
  initialOption: Object
})

const emit = defineEmits(['update:modelValue'])

const selectedValue = ref(props.modelValue)
const options = ref([])
const loading = ref(false)
const page = ref(1)
const pageSize = 20
const hasMore = ref(true)
const searchQuery = ref('')
const initialLoaded = ref(false)
// 设置初始选项
const setInitialOption = (option) => {
  if (!option || !option.value) return
  
  // 确保选项不在列表中
  const exists = options.value.some(opt => opt.value === option.value)
  if (!exists) {
    options.value = [option, ...options.value]
  }
  
  // 标记为已加载初始选项
  initialLoaded.value = true
}
// ✅ 修复1：监听 modelValue 和 initialOption 的变化
watch(() => props.modelValue, (newVal) => {
  console.log('modelValue 变化:', newVal)
  selectedValue.value = newVal
  // 当值变化时，尝试加载对应的初始选项
  loadInitialOptionIfNeeded()
})

// ✅ 修复2：新增对 initialOption 变化的监听
watch(() => props.initialOption, (newOption) => {
  console.log('initialOption 变化:', newOption)
  if (newOption) {
    // 直接设置初始选项
    setInitialOption(newOption)
  }
}, { immediate: true }) // immediate: true 确保组件创建时立即执行

// ✅ 修复3：改进的初始选项加载函数
const loadInitialOptionIfNeeded = async () => {
  console.log('loadInitialOptionIfNeeded 调用:', {
    modelValue: props.modelValue,
    initialOption: props.initialOption,
    optionsLength: options.value.length
  })
  
  // 如果已经有值且有初始选项，但 options 中没有对应的选项
  if (props.modelValue && props.initialOption) {
    // 检查当前选项是否已经包含这个值
    const optionExists = options.value.some(opt => opt.value === props.modelValue)
    
    if (!optionExists) {
      console.log('添加初始选项到列表:', props.initialOption)
      // 添加初始选项到列表
      setInitialOption(props.initialOption)
    }
  }
}



// 搜索方法
const handleSearch = async (query) => {
  searchQuery.value = query
  page.value = 1
  hasMore.value = true
  await loadOptions()
}

// 加载选项
const loadOptions = async () => {
  if (!props.api || loading.value) return
  
  loading.value = true
  try {
    const result = await props.api(searchQuery.value, page.value, pageSize)
    
    if (page.value === 1) {
      // 如果是第一页，清空选项
      options.value = result.data || []
      
      // ✅ 修复4：搜索后也要确保初始选项存在
      if (props.modelValue && props.initialOption) {
        const optionExists = result.data?.some(opt => opt.value === props.modelValue)
        if (!optionExists) {
          options.value = [props.initialOption, ...options.value]
        }
      }
    } else {
      // 如果是加载更多，追加选项
      options.value = [...options.value, ...(result.data || [])]
    }
    
    hasMore.value = (page.value * pageSize) < (result.total || 0)
  } catch (error) {
    console.error('加载选项失败:', error)
  } finally {
    loading.value = false
  }
}

// 加载更多
const loadMore = async () => {
  if (!hasMore.value) return
  page.value++
  await loadOptions()
}

// ✅ 修复5：简化 visible-change 处理
const handleVisibleChange = (visible) => {
  if (visible && options.value.length === 0) {
    // 任何一次展开时，如果选项为空，尝试加载初始选项
    loadInitialOptionIfNeeded()
  }
}

// 监听内部值变化
watch(selectedValue, (val) => {
  emit('update:modelValue', val)
})

onMounted(() => {
  console.log('LazySelect 组件挂载')
  // 组件挂载时立即尝试加载初始选项
  loadInitialOptionIfNeeded()
})
</script>

<style scoped>
.load-more {
  text-align: center;
  padding: 8px;
  color: #606266;
  cursor: pointer;
  border-top: 1px solid #e4e7ed;
}
.load-more:hover {
  background-color: #f5f7fa;
}
</style>