<template>
  <el-dialog
    v-model="dialogVisible"
    :title="dialogTitle"
    width="760px"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div v-loading="dialogLoading" element-loading-text="加载库位信息中..." class="loc-content">
      <div class="loc-summary">
        <span>SKU：{{ detail.sku }}</span>
        <span>出库数量：{{ detail.qty || 0 }}</span>
        <span class="bound">已选择数量：{{ editQty }}</span>
      </div>

      <div class="loc-toolbar">
        <el-button type="primary" size="small" :disabled="dialogLoading" @click="addRow">添加行</el-button>
      </div>

      <el-table :data="rows" border class="loc-table">
        <el-table-column prop="sku" label="SKU" min-width="180">
          <template #default="{ row }">
            <el-input v-model="row.sku" readonly />
          </template>
        </el-table-column>
        <el-table-column prop="qty" label="数量" width="130" align="right">
          <template #default="{ row }">
            <el-input-number
              v-model="row.qty"
              :min="0"
              :controls="false"
              :disabled="dialogLoading"
              class="qty-input"
            />
          </template>
        </el-table-column>
        <el-table-column prop="location" label="库位" min-width="240">
          <template #default="{ row }">
            <el-select
              v-model="row.location"
              filterable
              remote
              reserve-keyword
              clearable
              placeholder="搜索可用库位"
              :disabled="dialogLoading"
              :remote-method="searchLocations"
              :loading="locationLoading"
              @focus="searchLocations(row.location || '')"
            >
              <el-option
                v-for="item in locationOptions"
                :key="item.location"
                :label="getLocationLabel(item.location)"
                :value="item.location"
              />
            </el-select>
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
  master: { type: Object, default: () => ({}) },
  detail: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['close', 'success'])
const dialogVisible = ref(false)
const rows = ref([])
const originalRows = ref([])
const dialogLoading = ref(false)
const saving = ref(false)
const locationLoading = ref(false)
const locationOptions = ref([])

const dialogTitle = computed(() => `绑定出库库位 - ${props.detail?.sku || ''}`)
const editQty = computed(() => rows.value.reduce((sum, row) => sum + Number(row.qty || 0), 0))
const remainingQty = computed(() => Number(props.detail?.qty || 0) - editQty.value)

watch(
  () => props.show,
  async value => {
    dialogVisible.value = value
    if (value) {
      await nextTick()
      dialogLoading.value = true
      try {
        await loadRows()
        await searchLocations('')
      } catch (error) {
        console.error('加载出库库位失败:', error)
        ElMessage.error('加载出库库位失败')
      } finally {
        dialogLoading.value = false
      }
    }
  },
  { immediate: true }
)

const loadRows = async () => {
  if (!props.master?.id || !props.detail?.id) {
    rows.value = []
    originalRows.value = []
    return
  }

  const response = await request({
    url: '/OutBoundPrimary/GetLocationRows',
    method: 'get',
    params: {
      outId: props.master.id,
      outDetailId: props.detail.id
    }
  })
  const list = response?.data || []
  originalRows.value = list.map(item => ({
    location: item.location,
    qty: Number(item.qty || 0)
  }))
  rows.value = list.length > 0
    ? list.map(item => ({
        outBoundId: props.master.id,
        id: props.detail.id,
        sku: item.sku || props.detail.sku,
        qty: Number(item.qty || 0),
        location: item.location
      }))
    : [{
        outBoundId: props.master.id,
        id: props.detail.id,
        sku: props.detail.sku,
        qty: props.detail.qty || 1,
        location: ''
      }]
}

const buildLocationOptions = list => {
  const map = new Map()
  list.forEach(item => {
    if (!item.location || (Number(item.lockedFalseQty || 0) <= 0 && !hasOriginalQty(item.location))) return
    // 视图按入库日期分组，同一库位可能有多行；下拉按库位保存，所以这里先汇总可用数。
    const current = map.get(item.location) || {
      ...item,
      lockedFalseQty: 0,
      lockedTrueQty: 0,
      totalQty: 0
    }
    current.lockedFalseQty += Number(item.lockedFalseQty || 0)
    current.lockedTrueQty += Number(item.lockedTrueQty || 0)
    current.totalQty += Number(item.totalQty || 0)
    map.set(item.location, current)
  })
  return Array.from(map.values())
}

const searchLocations = async query => {
  if (!props.master?.id || !props.detail?.id) {
    locationOptions.value = []
    return
  }

  locationLoading.value = true
  try {
    const response = await request({
      url: '/OutBoundPrimary/GetAvailableLocations',
      method: 'get',
      params: {
        outId: props.master.id,
        outDetailId: props.detail.id,
        keyword: query || ''
      }
    })
    const list = response?.data || []
    const options = buildLocationOptions(list)
    // 已绑定库位可能已经没有可用库存，仍然补入下拉框，保证打开页面可以正常回显和保存。
    originalRows.value.forEach(row => {
      if (row.location && !options.some(item => item.location === row.location)) {
        options.unshift({
          location: row.location,
          lockedFalseQty: 0,
          lockedTrueQty: row.qty,
          totalQty: row.qty
        })
      }
    })
    locationOptions.value = options
  } catch (error) {
    console.error('搜索出库库位失败:', error)
    locationOptions.value = []
  } finally {
    locationLoading.value = false
  }
}

const hasOriginalQty = location => {
  return originalRows.value.some(item => item.location === location && Number(item.qty || 0) > 0)
}

const getOriginalQty = location => {
  return originalRows.value
    .filter(item => item.location === location)
    .reduce((sum, item) => sum + Number(item.qty || 0), 0)
}

const getAvailableQty = location => {
  const option = locationOptions.value.find(item => item.location === location)
  // 下拉展示的是视图里的未锁定库存，已绑定数量不能再算成可用数。
  return Number(option?.lockedFalseQty || 0)
}

const getLocationLabel = location => {
  const availableQty = getAvailableQty(location)
  // 已绑定库位如果已经没有未锁定库存，回显时只展示库位，避免显示“可用:0”造成误解。
  if (availableQty <= 0 && hasOriginalQty(location)) return location
  return `${location}（可用:${availableQty}）`
}

const addRow = () => {
  const qty = remainingQty.value > 0 ? remainingQty.value : 1
  rows.value.push({
    outBoundId: props.master.id,
    id: props.detail.id,
    sku: props.detail.sku,
    qty,
    location: ''
  })
}

const removeRow = index => {
  rows.value.splice(index, 1)
}

const validate = () => {
  const invalidQty = rows.value.find(row => !row.qty || Number(row.qty) <= 0)
  if (invalidQty) {
    ElMessage.error('数量必须大于0')
    return false
  }

  const emptyLocation = rows.value.find(row => !row.location)
  if (emptyLocation) {
    ElMessage.error('库位不能为空')
    return false
  }

  if (editQty.value > Number(props.detail?.qty || 0)) {
    ElMessage.error(`合计数量不能大于出库明细数量：${props.detail.qty}`)
    return false
  }

  const grouped = rows.value.reduce((map, row) => {
    map[row.location] = (map[row.location] || 0) + Number(row.qty || 0)
    return map
  }, {})

  const overLocation = Object.keys(grouped).find(location => {
    // 已保存过的库位数量已经锁定，只校验本次新增/增加的数量是否超过 LockedFalseQty。
    const newQty = grouped[location] - getOriginalQty(location)
    return newQty > getAvailableQty(location)
  })
  if (overLocation) {
    ElMessage.error(`${overLocation} 可用数量不足`)
    return false
  }

  return true
}

const save = async () => {
  if (!validate()) return

  saving.value = true
  try {
    await request({
      url: '/OutBoundPrimary/Edit',
      method: 'post',
      data: {
        id: props.master.id,
        // 空明细保存表示清空当前 SKU 的库位绑定，后端需要明细 Id 来释放对应库存锁定。
        outDetailId: props.detail.id,
        details: rows.value.map(row => ({
          id: props.detail.id,
          sku: props.detail.sku,
          location: row.location,
          qty: Number(row.qty || 0)
        }))
      }
    })

    ElMessage.success('出库库位保存成功')
    emit('success')
  } catch (error) {
    console.error('保存出库库位失败:', error)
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
.loc-summary {
  display: flex;
  gap: 24px;
  margin-bottom: 10px;
  line-height: 28px;
  color: #303133;
}

.loc-summary .bound {
  color: #f56c6c;
  font-weight: 600;
}

.loc-toolbar {
  display: flex;
  justify-content: flex-start;
  margin-bottom: 8px;
}

.loc-table :deep(.el-table__cell) {
  padding: 4px 0;
}

.qty-input {
  width: 100%;
}
</style>
