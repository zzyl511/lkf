<!-- components/EntryDetailTable.vue -->
<template>
  <div :style="{ overflow: 'auto', width: '100%', minHeight: '100px', paddingLeft: paddingLeft }">
    <el-table
      :data="internalTableData"
      border
      style="flex:1;width: 100%"
      ref="tableRef"
      v-bind="tableProps"
       v-loading="loading"
      :element-loading-text="loadingText"
    >
          <!-- 操作列 -->
      <el-table-column
        v-if="showOperation && operationPosition === 'left'"
        :label="operationColumn.label"
        :width="operationColumn.width"
        :fixed="operationColumn.fixed || 'left'"
        align="center"
      >
        <template #header>
          <div class="operation-header">
            {{ operationColumn.label }}
            <el-button
              v-if="showAddButton"
              :icon="Plus"
              size="small"
              type="danger"
              @click="handleAddButtonClick"
              :disabled="addButtonDisabled"
              style="height: 20px; width: 20px"
            />
          </div>
        </template>
        
        <template #default="scope">
          <div class="operation-cell">
            <!-- 操作列插槽，允许父组件完全自定义 -->
            <slot
              name="operation-cell"
              :row="scope.row"
              :index="scope.$index"
              :remove="() => handleRemoveRow(scope.$index)"
            >            
            </slot>
          </div>
        </template>
      </el-table-column>
      <!-- 遍历列配置渲染每一列 -->
      <el-table-column
        v-for="(column, colIndex) in processedColumns"
        :key="column.key || column.prop || colIndex"
        :label="column.label"
        :prop="column.prop"
        :width="column.width||'100px'"
        :min-width="column.minWidth||'80px'"
        :fixed="column.fixed"
        :align="column.align || 'center'"
        :header-align="column.headerAlign || column.align || 'center'"
        :sortable="column.sortable"
        :controls="column.controls||false"
        :resizable="column.resizable !== false"
        :show-overflow-tooltip="column.showOverflowTooltip !== false"
      >
        <template #default="scope">
          <slot
      :name="column.prop"
      :row="scope.row"
      :index="scope.$index"
    >
          <!-- 详情模式：只读显示 -->
          <template v-if="mode === 'detail'||column.type==='display'">
            <span class="detail-value">
              {{ formatFieldValue(scope.row[column.prop], column, scope.row) }}
            </span>
          </template>
          
          <!-- 编辑模式：动态渲染组件 -->
          <template v-else>
            <!-- 如果列指定了自定义组件 -->
            <template v-if="column.component">
              <component
                :is="column.component"
                v-model="scope.row[column.prop]"
                v-bind="getComponentProps(column, scope.row, scope.$index)"
                v-on="getComponentEvents(column, scope.row, scope.$index)"
              />
            </template>
            
            <!-- 如果指定了内置Element组件 -->
            <template v-else-if="column.elComponent">
              <component
                :is="getElComponent(column.elComponent)"
                v-model="scope.row[column.prop]"
                v-bind="getComponentProps(column, scope.row, scope.$index)"
                v-on="getComponentEvents(column, scope.row, scope.$index)"
                :style="column.style || 'width: 100%'"
              />
            </template>
            
            <!-- 默认输入框 -->
            <template v-else>
              <el-input
                v-model="scope.row[column.prop]"
                :placeholder="column.placeholder || `请输入${column.label}`"
                :disabled="column.disabled"
                :readonly="column.readonly || column.type === 'display'"
                :type="getInputType(column.type)"
                :style="column.style || 'width: 100%'"
                @change="handleCellChange(column, scope.row, scope.$index)"
              />
            </template>
          </template>
          </slot>
        </template>
      </el-table-column>
      
      <!-- 操作列 -->
      <el-table-column
        v-if="showOperation && (!operationPosition || operationPosition === 'right')"
        :label="operationColumn.label"
        :width="operationColumn.width"
        :fixed="operationColumn.fixed || 'right'"
        align="center"
      >
        <template #header>
          <div class="operation-header">
            {{ operationColumn.label }}
            <el-button
              v-if="showAddButton"
              :icon="Plus"
              size="small"
              type="danger"
              @click="handleAddButtonClick"
              :disabled="addButtonDisabled"
              style="height: 20px; width: 20px"
            />
          </div>
        </template>
        
        <template #default="scope">
          <div class="operation-cell">
            <!-- 操作列插槽，允许父组件完全自定义 -->
            <slot
              name="operation-cell"
              :row="scope.row"
              :index="scope.$index"
              :remove="() => handleRemoveRow(scope.$index)"
            >            
            </slot>
          </div>
        </template>
      </el-table-column>
      
      <!-- 空状态插槽 -->
      <!--<template #empty>
        <slot name="empty">
          <div class="empty-table">
            <el-empty :description="emptyText" :image-size="60">
               <template v-if="showReloadButton && (dataMethod )">
                <el-button
                  type="primary"
                  @click="loadData"
                  :loading="loading"
                  :disabled="loading"
                >
                  重新加载
                </el-button>
              </template>
              <template v-else-if="showAddButton && mode !== 'detail'">
              <el-button        type="primary"
                @click="handleAddRow"
              >
                添加数据
              </el-button>
              </template>
            </el-empty>
          </div>
        </slot>
      </template>-->
    </el-table>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted, defineExpose } from 'vue';
import { Plus, Delete } from '@element-plus/icons-vue';
import { getFormComponent } from '@/utils/componenthelper';
import dataformat from '@/utils/dataformat';

const props = defineProps({
  paddingLeft: {
    type: String,
    default: '0' // 默认无左边距。如果您希望默认行为是保留100px，请将默认值设为 '100px'
  },
  // 表格数据
  tableData: {
    type: Array,
    required: true,
    default: () => []
  },
  // 新增：异步数据获取方法
  dataMethod: {
    type: [Function, Promise],
    default: null
  },
  // 新增：数据获取方法的参数
  dataParams: {
    type: Object,
    default: () => ({})
  },
  // 新增：是否自动加载数据
  autoLoad: {
    type: Boolean,
    default: true
  },
  // 新增：是否自动刷新（当dataParams变化时）
  autoRefresh: {
    type: Boolean,
    default: true
  },
  // 新增：加载状态文本
  loadingText: {
    type: String,
    default: '加载中...'
  },
  // 新增：是否显示重新加载按钮
  showReloadButton: {
    type: Boolean,
    default: true
  },
  // 列配置
  columns: {
    type: Array,
    required: true,
    default: () => []
  },
  // 模式：add/edit/detail
  mode: {
    type: String,
    default: 'edit',
    validator: (value) => ['add', 'edit', 'detail'].includes(value)
  },
  // 是否显示操作列
  showOperation: {
    type: Boolean,
    default: true
  },
   operationPosition: {
    type: String,
    default: 'right',
    validator: (value) => !value || ['left', 'right'].includes(value)
  },
  // 操作列配置
  operationColumn: {
    type: Object,
    default: () => ({
      label: '操作',
      width: '120px'
    })
  },
  // 是否显示添加按钮
  showAddButton: {
    type: Boolean,
    default: true
  },
  // 添加按钮是否禁用
  addButtonDisabled: {
    type: Boolean,
    default: false
  },
  // 空状态文本
  emptyText: {
    type: String,
    default: '暂无数据'
  },
  // 表格属性透传
  tableProps: {
    type: Object,
    default: () => ({})
  },
  // 传递给自定义组件的额外数据
  extraData: {
    type: Object,
    default: () => ({})
  },
  // 新增：添加按钮点击事件的自定义处理函数
  onAddButtonClick: {
    type: Function,
    default: null
  }
});

const emit = defineEmits([
  'update:tableData',
  'cell-change',
  'cell-event',
  'row-add',
  'row-remove',
  'data-loaded',  // 新增：数据加载完成事件
  'data-error',   // 新增：数据加载错误事件
  'loading-change' // 新增：加载状态变化事件
]);

const tableRef = ref(null);
const loading = ref(false);
const internalTableData = ref([]);

// 监听dataParams变化，自动刷新数据
watch(() => props.dataParams, (newParams, oldParams) => {
  if (props.autoRefresh && JSON.stringify(newParams) !== JSON.stringify(oldParams)) {
    loadData();
  }
}, { deep: true });
// 监听tableData变化，保持向后兼容
watch(() => props.tableData, (newData) => {
  if (!props.dataMethod) {
    internalTableData.value = [...newData];
  }
}, { deep: true });
// 组件挂载时自动加载数据
onMounted(() => {
  if (props.autoLoad) {
    loadData();
  } else if (props.tableData && props.tableData.length > 0) {
    // 使用静态数据
    internalTableData.value = [...props.tableData];
  }
});

// 加载数据的方法
const loadData = async (params = {}) => {
  // 如果没有数据方法，使用静态数据
  if (!props.dataMethod) {
    internalTableData.value = [...props.tableData];
    emit('data-loaded', internalTableData.value);
    return internalTableData.value;
  }
  
  // 设置加载状态
  loading.value = true;
  emit('loading-change', true);
  
  try {
    // 合并参数
    const requestParams = { ...props.dataParams, ...params };
    
    // 调用数据获取方法
    let result;
    if (typeof props.dataMethod === 'function') {
      result = await props.dataMethod(requestParams);
    } else if (props.dataMethod.then) {
      // 如果传入的是Promise
      result = await props.dataMethod;
    } else {
      throw new Error('dataMethod必须是一个函数或Promise');
    }
    
    // 处理返回结果
    if (Array.isArray(result)) {
      internalTableData.value = result;
    } else if (result && Array.isArray(result.data)) {
      // 适配常见API响应格式
      internalTableData.value = result.data;
    } else if (result && result.rows) {
      // 适配分页响应格式
      internalTableData.value = result.rows;
    } else {
      console.warn('数据获取方法返回的数据格式不正确，期望数组或包含data/rows属性的对象');
      internalTableData.value = [];
    }
    emit('update:tableData', [...internalTableData.value]);
    // 触发数据加载完成事件
    emit('data-loaded', internalTableData.value, result);
    
    return internalTableData.value;
  } catch (error) {
    console.error('加载表格数据失败:', error);
    internalTableData.value = [];
    
    // 触发数据加载错误事件
    emit('data-error', error);
    
    throw error;
  } finally {
    loading.value = false;
    emit('loading-change', false);
  }
};

// 刷新数据（重新加载）
const refreshData = () => {
  return loadData();
};

// 清空数据
const clearData = () => {
  internalTableData.value = [];
};

// 获取当前数据
const getData = () => {
  return [...internalTableData.value];
};

// 处理列配置，确保每列都有唯一key
const processedColumns = computed(() => {
  return props.columns.map((column, index) => ({
    ...column,
    key: column.key || column.prop || `col_${index}`
  }));
});

// 获取组件属性
const getComponentProps = (column, row, index) => {
  const baseProps = {
    // 默认绑定到当前行的对应属性
    modelValue: row[column.prop],
    // 传递行数据和索引，方便自定义组件使用
    context: {
      // 基础上下文
      mode: props.mode,
      tableData: internalTableData.value,
      // 行相关数据
      row,
      index,
      // 列信息
      column,
      // 额外数据
      ...props.extraData
    },
   // row,
   // index,
    // 传递列配置
   // column,
    // 传递额外数据
  //  ...props.extraData
  };
  
  // 合并列配置中指定的props
  if (column.props) {
    // 如果props是函数，则调用它获取动态props
    if (typeof column.props === 'function') {
      Object.assign(baseProps, column.props(row, index));
    } else {
      Object.assign(baseProps, column.props);
    }
  }
  
  return baseProps;
};

// 获取组件事件处理
const getComponentEvents = (column, row, index) => {
  const events = {};
  
  // 处理值更新事件
  if (column.updateEvent) {
    events[column.updateEvent] = (value, ...args) => {
      handleCellUpdate(column, row, index, value, args);
    };
  } else {
    // 默认监听 update:modelValue
    events['update:modelValue'] = (value, ...args) => {
      handleCellUpdate(column, row, index, value, args);
    };
  }
  
  // 传递列配置中指定的事件
  if (column.events) {
    Object.keys(column.events).forEach(eventName => {
      events[eventName] = (...args) => {
        // 触发单元格自定义事件
        emit('cell-event', {
          type: eventName,
          column,
          row,
          index,
          args
        });
        
        // 如果列配置中有事件处理函数，执行它
        if (typeof column.events[eventName] === 'function') {
          column.events[eventName](...args, row, index);
        }
      };
    });
  }
  
  return events;
};

// 处理单元格更新
const handleCellUpdate = (column, row, index, value, args) => {
  const oldValue = row[column.prop];
  row[column.prop] = value;
  
  // 触发单元格变化事件
  emit('cell-change', {
    column,
    row,
    index,
    prop: column.prop,
    oldValue,
    newValue: value,
    args
  });
  
  // 如果列有自定义的 onChange 事件，执行它
  if (column.onChange && typeof column.onChange === 'function') {
    column.onChange(value, row, index, ...args);
  }
  
  // 触发列配置的 changeEvent
  if (column.changeEvent && typeof column.changeEvent === 'function') {
    column.changeEvent(row, index);
  }
};

// 处理单元格变化（用于默认输入框）
const handleCellChange = (column, row, index) => {
  emit('cell-change', {
    column,
    row,
    index,
    prop: column.prop,
    value: row[column.prop]
  });
  
  if (column.onChange) {
    column.onChange(row[column.prop], row, index);
  }
};
const handleAddButtonClick = () => {
  // 如果提供了自定义处理函数，则调用自定义函数
  if (props.onAddButtonClick && typeof props.onAddButtonClick === 'function') {
    const result = props.onAddButtonClick(internalTableData.value);
    
    // 如果自定义函数返回 false，则阻止默认行为
    if (result === false) {
      return;
    }
  }
  
  // 否则执行默认的添加行逻辑
  handleAddRow();
};
// 添加行
const handleAddRow = () => {
  emit('row-add');
};

// 删除行
const handleRemoveRow = (index) => {
  const removedRow = internalTableData.value[index];
  const newData = [...internalTableData.value];
  newData.splice(index, 1);
  internalTableData.value = newData;
  emit('update:tableData', newData);
  emit('row-remove', { row: removedRow, index });
};

// 格式化字段值
const formatFieldValue = (value, column, row) => {
  if (value === undefined || value === null || value === '') {
    return column.emptyText || '';
  }
  
  // 使用格式化函数
  if (column.formatter && typeof column.formatter === 'function') {
    return column.formatter(value, row, column);
  }
  
  // 字典值格式化
  if (column.dict && column.options) {
    const option = column.options.find(opt => opt.value == value);
    return option ? option.label : value;
  }
  
  return dataformat.formatFieldValue(value, column);
};

// 获取输入框类型
const getInputType = (type) => {
  const typeMap = {
    number: 'number',
    password: 'password',
    textarea: 'textarea',
    email: 'email',
    tel: 'tel',
    url: 'url'
  };
  return typeMap[type] || 'text';
};

// 获取 Element 组件
const getElComponent = (componentName) => {
  if (componentName.startsWith('el-')) {
    return componentName;
  }
  return getFormComponent(componentName);
};

// 暴露方法给父组件
defineExpose({
  loadData,
  refreshData,
  clearData,
  getData,
  tableRef
});
</script>
