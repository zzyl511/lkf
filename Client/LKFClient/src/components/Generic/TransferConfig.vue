<template>
  <div :class="[mergedConfig.containerClass, 'app-container']">
    <!-- 选择器部分 -->
    <el-form
      :model="queryParams"
      ref="queryRef"
      :inline="true"
      :label-width="mergedConfig.labelWidth || '90px'"
      :rules="rules"
         style="width: 100%; display: flex; justify-content: center"
    >
      <el-form-item
        :label="mergedConfig.selectorLabel"
        prop="selectedValue"
     
      >
        <el-select
          filterable
          v-model="queryParams.selectedValue"
          :placeholder="mergedConfig.selectorPlaceholder"
          :style="`width: ${mergedConfig.formItemWidth}px`"
          @change="handleQuery"
          :loading="loading"
          clearable
        >
          <el-option
            v-for="item in selectorList"
            :key="getItemValue(item)"
            :label="getItemLabel(item)"
            :value="getItemValue(item)"
            :disabled="item.disabled"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <!-- 双树形选择器部分 -->
    <el-row :gutter="mergedConfig.gutter || 20" class="transfer-trees mb8" style="height: 600px">
      <!-- 左侧树 -->
      <el-col :span="10" style="height: 100%">
        <div class="tree-header">
          <span class="tree-title">{{ mergedConfig.leftTitle || '可选项目' }}</span>
          <span class="tree-count">({{ getLeftItemCount }})</span>
        </div>
        <el-tree
          class="tree-border"
          :data="leftList"
          show-checkbox
          ref="leftRef"
          :node-key="mergedConfig.nodeKey"
          default-expand-all
          :empty-text="mergedConfig.emptyText"
          :props="{
            label: mergedConfig.labelProp,
            children: mergedConfig.childrenProp
          }"
          :style="`height: ${mergedConfig.treeHeight}px; overflow: auto`"
          :check-strictly="mergedConfig.checkStrictly"
          @check="handleLeftCheck"
        ></el-tree>
      </el-col>

      <!-- 中间操作按钮 -->
      <el-col
        :span="4"
        class="operation-column"
        style="height: 100%; display: flex; align-items: center"
      >
        <div class="operation-buttons" style="width: 100%">
           <div
            style="display: flex; align-items: center; justify-content: center"
          >
          <el-button
            type="primary"
            :icon="Plus"
            @click="handleTransfer('add')"
            :loading="transferLoading.add"
            :disabled="!canAdd || transferLoading.add"
            v-if="!mergedConfig.hideAddBtn"
            v-hasPermi=mergedConfig.permissions.addPerm
            class="transfer-button"
          >
            {{ mergedConfig.addBtnText }}
          </el-button>
          </div>
           <div
            style="display: flex; align-items: center; justify-content: center"
          >
          <el-button
            type="danger"
            :icon="Delete"
            @click="handleTransfer('remove')"
            :loading="transferLoading.remove"
            :disabled="!canRemove || transferLoading.remove"
            v-if="!mergedConfig.hideRemoveBtn"
              v-hasPermi=mergedConfig.permissions.delPerm
            class="transfer-button mt-10"
          >
            {{ mergedConfig.removeBtnText }}
          </el-button>
</div>  
          <!-- 自定义操作按钮插槽 -->
          <slot name="custom-buttons"></slot>
        </div>
      </el-col>

      <!-- 右侧树 -->
      <el-col :span="10" class="tree-container">
        <div class="tree-header">
          <span class="tree-title">{{ mergedConfig.rightTitle || '已选项目' }}</span>
          <span class="tree-count">({{ getRightItemCount }})</span>
        </div>
        <el-tree
          class="tree-border"
          :data="rightList"
          show-checkbox
          ref="rightRef"
          :node-key="mergedConfig.nodeKey"
          default-expand-all
          :empty-text="mergedConfig.emptyText"
          :props="{
            label: mergedConfig.labelProp,
            children: mergedConfig.childrenProp
          }"
          :style="`height: ${mergedConfig.treeHeight}px; overflow: auto`"
          :check-strictly="mergedConfig.checkStrictly"
          @check="handleRightCheck"
        ></el-tree>
      </el-col>
    </el-row>

    <!-- 底部插槽 -->
    <div class="footer-slot" v-if="$slots.footer">
      <slot name="footer"></slot>
    </div>

    <!-- 加载状态 -->
    <div v-if="loading" class="loading-overlay">
      <el-icon class="loading-icon"><Loading /></el-icon>
      <span>加载中...</span>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, toRefs, watch, onMounted, computed, nextTick } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Plus, Delete, Loading } from '@element-plus/icons-vue';

// 定义组件 Props
const props = defineProps({
  // 配置对象
  config: {
    type: Object,
    required: true,
    default: () => ({})
  },
  // 初始选中的值
  initialSelectedValue: {
    type: [String, Number, Object],
    default: undefined
  },
  // 是否自动加载初始数据
  autoLoad: {
    type: Boolean,
    default: true
  },
  // 是否显示验证
  showValidation: {
    type: Boolean,
    default: true
  }
});

// 定义组件可触发的事件
const emit = defineEmits([
  'change',           // 转移操作事件
  'select-change',    // 选择项变更事件
  'loading',         // 加载状态事件
  'initialized',     // 初始化完成事件
  'left-check',      // 左侧选中事件
  'right-check',     // 右侧选中事件
  'error'           // 错误事件
]);

// 响应式数据
const loading = ref(true);
const selectorList = ref([]);
const allItems = ref([]);
const leftRef = ref();
const rightRef = ref();
const rightList = ref([]);
const leftList = ref([]);
const queryRef = ref();
const leftCheckedIds = ref(new Set());
const rightCheckedIds = ref(new Set());

const transferLoading = reactive({
  add: false,
  remove: false
});

// 合并用户配置和默认配置
const mergedConfig = computed(() => {
  const defaults = {
    // 选择器配置
    selectorLabel: '选择项',
    selectorPlaceholder: '请选择',
    valueField: 'value',
    labelField: 'label',
    nodeKey: 'id',
    labelProp: 'name',
    childrenProp: 'children',
    emptyText: '暂无数据',
    
    // 按钮配置
    hideAddBtn: false,
    hideRemoveBtn: false,
    addBtnText: '添加>>',
    removeBtnText: '删除<<',
    
    // 树结构配置
    enableAllNode: true,
    allNodeLabel: '全部',
    allNodeValue: '-1',
    checkStrictly: false,
    
    // 样式配置
    containerClass: 'transfer-config-container',
    treeHeight: 600,
    formItemWidth: 300,
    labelWidth: '90px',
    gutter: 20,
    formItemClass: '',
    
    // 标题配置
    leftTitle: '可选项目',
    rightTitle: '已选项目',
    
    // 确认对话框
    confirmBeforeAdd: false,
    confirmBeforeRemove: true,
    confirmAddText: '确认添加选中的项目吗？',
    confirmRemoveText: '确认移除选中的项目吗？',
    
    // 其他配置
    enableCache: true,
    cacheKey: 'generic-transfer-cache',
    showCount: true
  };
  
  return { ...defaults, ...props.config };
});

const data = reactive({
  form: {},
  queryParams: {
    selectedValue: props.initialSelectedValue || undefined,
  },
  rules: {
    selectedValue: [
      { required: true, message: '请先选择', trigger: 'blur' },
    ],
  },
});

const { queryParams, form, rules } = toRefs(data);

// 计算属性
const canAdd = computed(() => leftCheckedIds.value.size > 0);
const canRemove = computed(() => rightCheckedIds.value.size > 0);

const getLeftItemCount = computed(() => {
  if (!leftList.value.length) return 0;
  if (mergedConfig.value.enableAllNode) {
    return leftList.value[0]?.children?.length || 0;
  }
  return leftList.value.length;
});

const getRightItemCount = computed(() => {
  if (!rightList.value.length) return 0;
  if (mergedConfig.value.enableAllNode) {
    return rightList.value[0]?.children?.length || 0;
  }
  return rightList.value.length;
});

// 获取选项的值
function getItemValue(item) {
  if (typeof item === 'object') {
    return item[mergedConfig.value.valueField] || item.id || item.value;
  }
  return item;
}

// 获取选项的显示文本
function getItemLabel(item) {
  if (typeof item === 'object') {
    return item[mergedConfig.value.labelField] || item.label || item.name || String(item);
  }
  return String(item);
}

// 监听初始值的变化
watch(() => props.initialSelectedValue, (newVal) => {
  if (newVal !== undefined) {
    queryParams.value.selectedValue = newVal;
    if (props.autoLoad) {
      handleQuery();
    }
  }
}, { immediate: true });

onMounted(() => {
  if (props.autoLoad) {
    initData();
  }
});

// 初始化数据
async function initData() {
  try {
    loading.value = true;
    emit('loading', true);

    // 并行获取选择器列表和所有项目列表
    const promises = [];
    
    if (mergedConfig.value.getSelectorList) {
      promises.push(mergedConfig.value.getSelectorList());
    }
    
    if (mergedConfig.value.getAllItems) {
      promises.push(mergedConfig.value.getAllItems());
    }
    
    if (promises.length === 0) {
      throw new Error('必须提供 getSelectorList 或 getAllItems 配置');
    }
    
    const results = await Promise.all(promises);
    
    if (mergedConfig.value.getSelectorList) {
      const selectorRes = results[0];
      selectorList.value = (selectorRes.data || selectorRes).map(item => {
        if (typeof item === 'object') {
          return {
            ...item,
            [mergedConfig.value.valueField]: getItemValue(item),
            [mergedConfig.value.labelField]: getItemLabel(item)
          };
        }
        return {
          [mergedConfig.value.valueField]: item,
          [mergedConfig.value.labelField]: String(item)
        };
      });
    }
    
    if (mergedConfig.value.getAllItems) {
      const itemsRes = results[1] || results[0];
      allItems.value = (itemsRes.data || itemsRes).map(item => {
        if (typeof item === 'object') {
          return {
            ...item,
            [mergedConfig.value.nodeKey]: getItemValue(item),
            [mergedConfig.value.labelProp]: getItemLabel(item)
          };
        }
        return {
          [mergedConfig.value.nodeKey]: item,
          [mergedConfig.value.labelProp]: String(item)
        };
      });
    }
    
    // 如果提供了初始选中值，并且该值在选择列表中，则自动加载其配置
    if (props.initialSelectedValue && selectorList.value.some(item => 
      getItemValue(item) === getItemValue(props.initialSelectedValue)
    )) {
      await loadSelectedConfig();
    }
    
    emit('initialized', {
      selectorList: selectorList.value,
      allItems: allItems.value
    });
    
  } catch (error) {
    console.error('初始化失败:', error);
    ElMessage({
      type: 'error',
      message: error.message || '数据加载失败'
    });
    emit('error', error);
  } finally {
    loading.value = false;
    emit('loading', false);
  }
}

/** 加载选中项的配置 */
async function loadSelectedConfig() {
  if (!queryParams.value.selectedValue) {
    if (props.showValidation) {
      ElMessage({
        type: 'warning',
        message: '请先选择'
      });
    }
    return;
  }

  try {
    loading.value = true;
    emit('loading', true);

    if (!mergedConfig.value.getSelectedConfig) {
      throw new Error('必须提供 getSelectedConfig 配置');
    }
    
    const res = await mergedConfig.value.getSelectedConfig(
      queryParams.value.selectedValue
    );
    
    const selectedItemIds = (res.data || res).map(row => 
      typeof row === 'object' ? (row.id || row.value || row[mergedConfig.value.nodeKey]) : row
    );
    
    const selectedItems = allItems.value.filter(e => 
      selectedItemIds.includes(e[mergedConfig.value.nodeKey])
    );
    const unselectedItems = allItems.value.filter(e => 
      !selectedItemIds.includes(e[mergedConfig.value.nodeKey])
    );

    // 构建右侧（已选中）树数据
    const right = [];
    if (selectedItems.length > 0 && mergedConfig.value.enableAllNode) {
      const allAssigned = {
        [mergedConfig.value.labelProp]: mergedConfig.value.allNodeLabel,
        [mergedConfig.value.nodeKey]: mergedConfig.value.allNodeValue,
        [mergedConfig.value.childrenProp]: selectedItems.map(e => ({
          [mergedConfig.value.labelProp]: e[mergedConfig.value.labelProp],
          [mergedConfig.value.nodeKey]: e[mergedConfig.value.nodeKey],
          [mergedConfig.value.childrenProp]: []
        }))
      };
      right.push(allAssigned);
    } else if (selectedItems.length > 0) {
      right.push(...selectedItems.map(e => ({
        [mergedConfig.value.labelProp]: e[mergedConfig.value.labelProp],
        [mergedConfig.value.nodeKey]: e[mergedConfig.value.nodeKey],
        [mergedConfig.value.childrenProp]: []
      })));
    }
    rightList.value = right;
    rightCheckedIds.value.clear();

    // 构建左侧（未选中）树数据
    const left = [];
    if (unselectedItems.length > 0 && mergedConfig.value.enableAllNode) {
      const allUnselected = {
        [mergedConfig.value.labelProp]: mergedConfig.value.allNodeLabel,
        [mergedConfig.value.nodeKey]: mergedConfig.value.allNodeValue,
        [mergedConfig.value.childrenProp]: unselectedItems.map(e => ({
          [mergedConfig.value.labelProp]: e[mergedConfig.value.labelProp],
          [mergedConfig.value.nodeKey]: e[mergedConfig.value.nodeKey],
          [mergedConfig.value.childrenProp]: []
        }))
      };
      left.push(allUnselected);
    } else if (unselectedItems.length > 0) {
      left.push(...unselectedItems.map(e => ({
        [mergedConfig.value.labelProp]: e[mergedConfig.value.labelProp],
        [mergedConfig.value.nodeKey]: e[mergedConfig.value.nodeKey],
        [mergedConfig.value.childrenProp]: []
      })));
    }
    leftList.value = left;
    leftCheckedIds.value.clear();

  } catch (error) {
    console.error('加载配置失败:', error);
    ElMessage({
      type: 'error',
      message: error.message || '配置数据加载失败'
    });
    emit('error', error);
  } finally {
    loading.value = false;
    emit('loading', false);
  }
}

/** 搜索/查询按钮操作 */
function handleQuery() {
  if (!queryRef.value) return;
  queryRef.value.validate((valid) => {
    if (valid) {
      emit('select-change', queryParams.value.selectedValue);
      loadSelectedConfig();
    } else if (props.showValidation) {
      ElMessage({
        type: 'warning',
        message: '请先选择'
      });
    }
  });
}

/** 处理树节点选中事件 */
function handleLeftCheck(checkedNodes, { checkedKeys, halfCheckedKeys }) {
  leftCheckedIds.value = new Set([...checkedKeys, ...halfCheckedKeys]);
  emit('left-check', {
    checkedIds: Array.from(leftCheckedIds.value),
    checkedNodes
  });
}

function handleRightCheck(checkedNodes, { checkedKeys, halfCheckedKeys }) {
  rightCheckedIds.value = new Set([...checkedKeys, ...halfCheckedKeys]);
  emit('right-check', {
    checkedIds: Array.from(rightCheckedIds.value),
    checkedNodes
  });
}

/** 处理转移操作（添加/删除） */
async function handleTransfer(type) {
  const selectedValue = queryParams.value.selectedValue;
  const actionName = type === 'add' ? '添加' : '移除';
  
  try {
    // 获取选中的节点ID
    let selectedIds = type === 'add' 
      ? Array.from(leftCheckedIds.value)
      : Array.from(rightCheckedIds.value);

    if (selectedIds.length < 1) {
      if (props.showValidation) {
        ElMessage({
          type: 'warning',
          message: '未选中数据',
        });
      }
      return;
    }

    // 过滤掉虚拟的"全部"节点
    if (mergedConfig.value.enableAllNode) {
      selectedIds = selectedIds.filter(id => id !== mergedConfig.value.allNodeValue);
    }

    if (selectedIds.length < 1) {
      if (props.showValidation) {
        ElMessage({
          type: 'warning',
          message: '请选择具体的项',
        });
      }
      return;
    }

    // 执行前置回调
    if (mergedConfig.value.onBeforeTransfer && 
        typeof mergedConfig.value.onBeforeTransfer === 'function') {
      const shouldContinue = await mergedConfig.value.onBeforeTransfer({
        type,
        selectedValue,
        selectedIds
      });
      if (shouldContinue === false) {
        return;
      }
    }

    // 确认对话框
    if (type === 'add' && mergedConfig.value.confirmBeforeAdd) {
      try {
        await ElMessageBox.confirm(
          mergedConfig.value.confirmAddText,
          '确认添加',
          { type: 'warning' }
        );
      } catch {
        return; // 用户取消
      }
    } else if (type === 'remove' && mergedConfig.value.confirmBeforeRemove) {
      try {
        await ElMessageBox.confirm(
          mergedConfig.value.confirmRemoveText,
          '确认移除',
          { type: 'warning' }
        );
      } catch {
        return; // 用户取消
      }
    }

    // 设置加载状态
    transferLoading[type === 'add' ? 'add' : 'remove'] = true;

    // 执行转移操作
    let response = null;
    if (type === 'add' && mergedConfig.value.addItems) {
      response = await mergedConfig.value.addItems({
        selectedValue: selectedValue,
        itemIds: selectedIds
      });
    } else if (type === 'remove' && mergedConfig.value.removeItems) {
      response = await mergedConfig.value.removeItems({
        selectedValue: selectedValue,
        itemIds: selectedIds
      });
    } else if (mergedConfig.value.transferItems) {
      // 统一的转移接口
      response = await mergedConfig.value.transferItems({
        type,
        selectedValue: selectedValue,
        itemIds: selectedIds
      });
    } else {
      throw new Error(`未配置 ${type === 'add' ? 'addItems' : 'removeItems'} 或 transferItems 方法`);
    }

    // 触发变更事件
    emit('change', {
      type: type,
      selectedValue: selectedValue,
      itemIds: selectedIds,
      data: response?.data || response
    });

    // 执行后置回调
    if (mergedConfig.value.onAfterTransfer && 
        typeof mergedConfig.value.onAfterTransfer === 'function') {
      await mergedConfig.value.onAfterTransfer({
        type,
        selectedValue,
        selectedIds,
        response: response?.data || response
      });
    }

    if (props.showValidation) {
      ElMessage({
        type: 'success',
        message: `${actionName}操作成功`
      });
    }

    // 刷新列表
    await loadSelectedConfig();

  } catch (error) {
    console.error(`${actionName}操作失败:`, error);
    if (props.showValidation) {
      ElMessage({
        type: 'error',
        message: error.message || `${actionName}操作失败`
      });
    }
    emit('error', error);
  } finally {
    transferLoading[type === 'add' ? 'add' : 'remove'] = false;
  }
}

// 对外暴露的方法
defineExpose({
  /** 手动刷新配置列表 */
  refreshConfigList: loadSelectedConfig,
  /** 设置选中的值并加载配置 */
  setSelectedValue: (value) => {
    queryParams.value.selectedValue = value;
    handleQuery();
  },
  /** 获取当前选中的值 */
  getSelectedValue: () => queryParams.value.selectedValue,
  /** 获取选择器列表 */
  getSelectorList: () => selectorList.value,
  /** 获取所有项目列表 */
  getAllItems: () => allItems.value,
  /** 获取左侧树数据 */
  getLeftList: () => leftList.value,
  /** 获取右侧树数据 */
  getRightList: () => rightList.value,
  /** 获取左侧选中的ID */
  getLeftCheckedIds: () => Array.from(leftCheckedIds.value),
  /** 获取右侧选中的ID */
  getRightCheckedIds: () => Array.from(rightCheckedIds.value),
  /** 清空选择 */
  clearSelection: () => {
    leftCheckedIds.value.clear();
    rightCheckedIds.value.clear();
    if (leftRef.value) leftRef.value.setCheckedKeys([]);
    if (rightRef.value) rightRef.value.setCheckedKeys([]);
  },
  /** 重新初始化 */
  reinitialize: () => {
    initData();
  }
});
</script>

