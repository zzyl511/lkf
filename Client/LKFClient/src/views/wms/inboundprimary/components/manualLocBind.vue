<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="620px"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="dialogLoading" element-loading-text="加载库位信息中..." class="manual-loc-content">
      <div class="loc-summary">
        <span>SKU：{{ detail.sku }}</span>
        <span>仓库：{{ detail.warehouse || detail.warehouseName || detail.warehouseId || '' }}</span>
      </div>

      <div class="loc-toolbar">
        <el-button type="primary" size="small" :disabled="dialogLoading" @click="addRow">添加行</el-button>
      </div>

      <el-table :data="rows" border class="manual-loc-table">
        <el-table-column prop="loc" label="库位" min-width="260">
          <template #default="{ row }">
            <el-input v-model="row.loc" placeholder="请输入库位" :disabled="dialogLoading" clearable />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="90" align="center">
          <template #default="{ $index }">
            <el-button type="danger" size="small" :disabled="dialogLoading" @click="removeRow($index)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <template #footer>
      <el-button @click="handleClose">取消</el-button>
      <el-button type="primary" :loading="saving" :disabled="dialogLoading" @click="save">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, nextTick, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import request from '@/utils/request'

const props = defineProps({
  show: { type: Boolean, default: false },
  detail: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['close', 'success'])
const dialogVisible = ref(false)
const dialogLoading = ref(false)
const saving = ref(false)
const rows = ref([])

const dialogTitle = computed(() => `手工库位 - ${props.detail?.sku || ''}`)

watch(
  () => props.show,
  async value => {
    dialogVisible.value = value
    if (value) {
      dialogLoading.value = true
      try {
        await nextTick()
        loadRows()
      } finally {
        dialogLoading.value = false
      }
    }
  },
  { immediate: true }
)

const loadRows = () => {
  const locText = props.detail?.locText || props.detail?.location || ''
  const locs = String(locText)
    .split(',')
    .map(item => item.trim())
    .filter(Boolean)

  rows.value = locs.length > 0
    ? locs.map(loc => ({ loc }))
    : [{ loc: '' }]
}

const addRow = () => {
  rows.value.push({ loc: '' })
}

const removeRow = index => {
  rows.value.splice(index, 1)
}

const save = async () => {
  if (!props.detail?.id) {
    ElMessage.warning('入库明细不存在')
    return
  }

  const locations = rows.value
    .map(row => (row.loc || '').trim())
    .filter(Boolean)

  saving.value = true
  try {
    await request({
      url: '/LocIn/SaveManualList',
      method: 'post',
      data: {
        inDetailId: props.detail.id,
        locations
      }
    })

    ElMessage.success('库位保存成功')
    emit('success')
  } catch (error) {
    console.error('保存手工库位失败:', error)
  } finally {
    saving.value = false
  }
}

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
</script>

<style scoped>
.manual-loc-content {
  min-height: 220px;
}

.loc-summary {
  display: flex;
  gap: 24px;
  margin-bottom: 10px;
  line-height: 28px;
  color: #303133;
}

.loc-toolbar {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 8px;
}

.manual-loc-table :deep(.el-table__cell) {
  padding: 4px 0;
}
</style>
