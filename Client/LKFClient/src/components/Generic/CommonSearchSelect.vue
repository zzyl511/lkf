<!-- components/CommonSearchSelect.vue -->
<template>
  <el-select
    v-model="selectedValue"
    :placeholder="placeholder"
    :style="inputStyle"
    :filterable="filterable"
    :loading="loading"
    :remote="remote"
        remote-show-suffix
    :remote-method="handleRemoteMethod"
    :filter-method="handleFilter"
    :clearable="clearable"
    :disabled="disabled"
    @clear="handleClear"
    ref="selectRef"
    style="width:100%"
  >
    <!-- 下拉框内容区域 -->
    <template #empty>       
        <!-- 表格展示区域 -->
          <el-table
            :data="currentData"
            :highlight-current-row="true"
            :row-key="rowKey"
            :max-height="tableHeight"
            @row-click="handleRowClick"
            v-loading="loading"
             :style="{ width: tableTotalWidth + 'px', margin: '10px' }"
            border
          >
            <!-- 动态渲染列 -->
            <el-table-column
              v-for="col in resultColumns"
              :key="col.prop"
              :label="col.label"
              :prop="col.prop"
              :width="col.width"
              :min-width="col.minWidth"
              :align="col.align || 'center'"
              :show-overflow-tooltip="true"
            >
            </el-table-column>
          </el-table>
           <Pagination
        v-show="pagination.total > 0"
        :total="pagination.total"
        style="margin: 10px"
        v-model:page="pagination.page"
        v-model:limit="pagination.rows"
        @pagination="handlePagination"
      />     
    </template>
  </el-select>
</template>

<script setup>
import { ref, computed, watch, nextTick } from 'vue';

const props = defineProps({
  // 基础配置
  modelValue: {
    type: [String, Number, Array, Object],
    default: ''
  },
  
  placeholder: {
    type: String,
    default: '请搜索并选择'
  },
  inputStyle: {
    type: Object,
    default: () => ({ width: '200px' })
  },
  valueKey: {
    type: String,
    default: 'value'
  },
  displayKey: {
    type: String,
    default: 'label'
  },
  rowKey: {
    type: String,
    default: 'id'
  },
  
  // 数据相关
  data: {
    type: Array,
    default: () => []
  },
  resultColumns: {
    type: Array,
    default: () => []
  },
  
  // 搜索相关
  searchPlaceholder: {
    type: String,
    default: '输入关键词搜索'
  },
  filterable: {
    type: Boolean,
    default: true
  },
  remote: {
    type: Boolean,
    default: true
  },
  showSearchInput: {
    type: Boolean,
    default: true
  },
  debounceTime: {
    type: Number,
    default: 300
  },
  
  // 分页相关
  pagination: {
    type: Object,
    default: () => ({ 
      page: 1, 
      rows: 10, 
      total: 0 
    })
  },
  showPagination: {
    type: Boolean,
    default: true
  },
  pageSizes: {
    type: Array,
    default: () => [10, 20, 30, 50, 100]
  },
  paginationLayout: {
    type: String,
    default: 'total, sizes, prev, pager, next'
  },
  
  // 表格相关
  tableHeight: {
    type: [Number, String],
    default: 300
  },
  tableWidth: {
type: Number,
    default: 700  // 默认宽度为700px
  },
  
  // 操作列相关
  showActionColumn: {
    type: Boolean,
    default: true
  },
  actionWidth: {
    type: Number,
    default: 80
  },
  
  // 状态控制
  loading: {
    type: Boolean,
    default: false
  },
  clearable: {
    type: Boolean,
    default: true
  },
  disabled: {
    type: Boolean,
    default: false
  },
  
  // 自定义内容
  emptyText: {
    type: String,
    default: '暂无数据'
  },
  showSelectedTemplate: {
    type: Boolean,
    default: false
  },
  
  // 上下文信息（用于事件回传）
  context: {
    type: Object,
    default: () => ({})
  }
});
// 计算表格总宽度（列宽之和）
const tableTotalWidth = computed(() => {
  if (!props.tableWidth && props.tableWidth > 0) {
    return tableWidth; // 默认宽度
  }
  
  // 计算所有列宽之和
  return props.resultColumns.reduce((total, column) => {
    // 确保列宽是数字，如果不是数字则使用默认值
    const width = parseInt(column.width) || 100; // 默认列宽为100px
    return total + width;
  }, 0);
});
const emit = defineEmits([
  'update:modelValue',
  'filter',
  'pagination-change',
  'select',
  'change',
  'clear',
]);

// Refs
const selectRef = ref(null);
const searchQuery = ref('');
const debounceTimer = ref(null);

// Computed
const selectedValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val)
});

const currentData = computed(() => {
  // 如果有搜索关键词，可以在这里做本地过滤
  if (!searchQuery.value || !props.showSearchInput) {
    return props.data;
  }
  
  // 如果父组件处理搜索，则返回完整数据
  // 如果需要组件内搜索，可以在这里实现
  return props.data;
});

// Methods
const handleRemoteMethod = (query) => {
  if (props.remote) {
    emit('search', query, props.context);
  }
};
// 搜索过滤
const handleFilter = (query) => {
  emit('filter', query, props.context);
};


// 分页变化
const handlePagination = (pageData) => {
  emit('pagination-change', pageData, props.context);
};

const handleRowClick = (row) => {
  // 点击行选中
  selectedValue.value = row[props.valueKey];
  emit('select', row, props.context);
  emit('change', row[props.valueKey], row, props.context);
  
  // 关闭下拉框
  nextTick(() => {
    if (selectRef.value) {
      selectRef.value.blur();
    }
  });
};

const handleRowDoubleClick = (row) => {
  emit('row-dblclick', row, props.context);
};

const handleSelect = (row) => {
  selectedValue.value = row[props.valueKey];
  emit('select', row, props.context);
  emit('change', row[props.valueKey], row, props.context);
  closeDropdown();
};

const handleClear = () => {
  searchQuery.value = '';
  emit('clear', props.context);
};

const handleVisibleChange = (visible) => {
  emit('visible-change', visible, props.context);
  
  if (visible) {
    // 展开时触发搜索
    if (props.showSearchInput) {
      emit('search', searchQuery.value, props.context);
    }
  } else {
    // 关闭时清空搜索
    searchQuery.value = '';
  }
};

const closeDropdown = () => {
  if (selectRef.value) {
    selectRef.value.blur();
  }
};

// 暴露方法给父组件
defineExpose({
  focus: () => {
    if (selectRef.value) {
      selectRef.value.focus();
    }
  },
  blur: () => {
    if (selectRef.value) {
      selectRef.value.blur();
    }
  },
  clear: () => {
    selectedValue.value = '';
    searchQuery.value = '';
  }
});
</script>
