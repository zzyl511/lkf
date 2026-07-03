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
        <span>总数量：{{ detail.qty || 0 }}</span>
        <span class="bound">已绑定数量：{{ boundQty }}</span>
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
          <el-input-number v-model="row.qty" :min="0" :controls="false" :disabled="dialogLoading" class="qty-input" />
          </template>
        </el-table-column>
        <el-table-column prop="loc" label="库位" min-width="220">
          <template #default="{ row }">
            <el-select
              v-model="row.loc"
              filterable
              remote
              reserve-keyword
              clearable
              placeholder="搜索库位"
              :disabled="dialogLoading"
              :remote-method="searchLocations"
              :loading="locationLoading"
              @change="value => handleLocChange(value, row)"
            >
              <el-option
                v-for="item in locationOptions"
                :key="item.id"
                :label="item.location"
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
import codeAll from '@/api/code/code'
import request from '@/utils/request'

const props = defineProps({
  show: { type: Boolean, default: false },
  detail: { type: Object, default: () => ({}) }
})

const emit = defineEmits(['close', 'success'])
const dialogVisible = ref(false)

// rows 是当前弹窗正在编辑的库位绑定行，保存前不代表数据库已绑定数量。
const rows = ref([])

// 已绑定数量只统计后端已经保存的 WMS_Loc_In 记录；新打开且未保存时应显示 0。
const savedBoundQty = ref(0)
const dialogLoading = ref(false)
const saving = ref(false)
const locationLoading = ref(false)
const locationOptions = ref([])

const dialogTitle = computed(() => `绑定库位 - ${props.detail?.sku || ''}`)

// 当前编辑行的数量合计，用于保存前校验不能超过入库明细数量。
const editQty = computed(() => rows.value.reduce((sum, row) => sum + Number(row.qty || 0), 0))

// 新增库位行默认使用剩余可绑定数量，方便多库位拆分时少手填一次。
const remainingQty = computed(() => Number(props.detail?.qty || 0) - editQty.value)

// 页面显示的已绑定数量不跟随编辑行实时变化，只有保存并重新读取后才会变化。
const boundQty = computed(() => savedBoundQty.value)

watch(
  () => props.show,
  async value => {
    dialogVisible.value = value
    if (value) {
      // 弹窗打开后再加载绑定记录和库位下拉数据，避免复用上一条明细的状态。
      await nextTick()
      dialogLoading.value = true
      try {
        await loadRows()
        await searchLocations('')
      } catch (error) {
        console.error('加载库位绑定信息失败:', error)
        ElMessage.error('加载库位绑定信息失败')
      } finally {
        dialogLoading.value = false
      }
    }
  },
  { immediate: true }
)

const loadRows = async () => {
  if (!props.detail?.id) {
    rows.value = []
    return
  }

  // 读取当前入库明细已经保存的库位绑定。
  const response = await request({
    url: '/LocIn/GetListByInDetailId',
    method: 'get',
    params: { inDetailId: props.detail.id }
  })
  const list = response?.data || []

  // 已绑定数量只从数据库记录计算，默认编辑行不计入。
  savedBoundQty.value = list.reduce((sum, item) => sum + Number(item.qty || 0), 0)

  // 没有保存过时给一行默认可编辑行，方便直接选择库位并保存。
  rows.value = list.length > 0
    ? list.map(item => ({
        id: item.id,
        inDetailId: props.detail.id,
        sku: item.sku || props.detail.sku,
        qty: item.qty,
        loc: item.loc,
        locId: item.locId
      }))
    : [{ inDetailId: props.detail.id, sku: props.detail.sku, qty: props.detail.qty || 1, loc: '', locId: 0 }]
}

const searchLocations = async query => {
  locationLoading.value = true
  try {
    // 远程模糊查询库位基础资料，输入为空时返回默认前 30 条。
    const response = await codeAll.getCodeLocationList(query || '', null, 30)
    locationOptions.value = response?.data || []
  } catch (error) {
    console.error('搜索库位失败:', error)
    locationOptions.value = []
  } finally {
    locationLoading.value = false
  }
}

const handleLocChange = (value, row) => {
  // 选择库位时同步 LocId，后端仍会按 Loc 再校验一次。
  const selected = locationOptions.value.find(item => item.location === value)
  row.locId = selected?.id || 0
}

const addRow = () => {
  // 多库位拆分时新增一行，默认数量为“总数量 - 当前已编辑数量合计”。
  const qty = remainingQty.value > 0 ? remainingQty.value : 1
  rows.value.push({
    inDetailId: props.detail.id,
    sku: props.detail.sku,
    qty,
    loc: '',
    locId: 0
  })
}

const removeRow = index => {
  // 删除当前编辑行；只有点击保存后才会真正更新数据库。
  rows.value.splice(index, 1)
}

const validate = () => {
  // 没有明细行时表示清空库位绑定，允许提交给后端删除旧绑定并清空 Location。
  if (rows.value.length < 1) return true

  const invalidQty = rows.value.find(row => !row.qty || Number(row.qty) <= 0)
  if (invalidQty) {
    ElMessage.error('数量必须大于0')
    return false
  }

  const emptyLoc = rows.value.find(row => !row.loc)
  if (emptyLoc) {
    ElMessage.error('库位不能为空')
    return false
  }

  if (editQty.value > Number(props.detail?.qty || 0)) {
    ElMessage.error(`合计数量不能大于总数量：${props.detail.qty}`)
    return false
  }

  return true
}

const save = async () => {
  if (!validate()) return

  saving.value = true
  try {
    // 每次保存提交完整绑定列表，后端会整组替换 WMS_Loc_In 并同步 WMS_InBoundEntry.Location。
    const payload = {
      inDetailId: props.detail.id,
      list: rows.value.map(row => ({
        inDetailId: props.detail.id,
        sku: props.detail.sku,
        qty: Number(row.qty || 0),
        loc: row.loc,
        locId: row.locId || 0,
        enable: true
      }))
    }

    await request({
      url: '/LocIn/SaveList',
      method: 'post',
      data: payload
    })

    ElMessage.success('库位绑定保存成功')
    emit('success')
  } catch (error) {
    console.error('保存库位绑定失败:', error)
  } finally {
    saving.value = false
  }
}

const handleClose = () => {
  // 关闭时通知父页面销毁弹窗，避免下次打开残留上一条明细数据。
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
