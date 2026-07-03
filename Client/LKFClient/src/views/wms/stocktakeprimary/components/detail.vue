<template>
   <div >
    <el-dialog :title="title" v-model="dialogVisible" width="1000px" append-to-body   
      :close-on-click-modal="false" @close="handleClose">
      <div v-loading="pageLoading" element-loading-text="数据加载中..." style="min-height: 200px;">
      <el-form
        ref="dynamicFormRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        :disabled="mode === 'detail'"
      >
        <el-row>
          <el-col :span="12">
            <el-form-item label="单据日期" prop="orderDate">
              <el-date-picker
                v-model="form.orderDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择单据日期"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库" prop="warehouseId">
              <el-select
                v-model="form.warehouseId"
                filterable
                placeholder="请选择仓库"
                style="width: 100%"
              >
                <el-option
                  v-for="item in warehouses"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
        <el-col :span="12">
            <el-form-item label="货主" prop="ownerId">
              <el-select
                v-model="form.ownerId"
                filterable
                placeholder="请选择货主"
                style="width: 100%"
                :disabled="mode === 'detail'||isOwnerRole"
              >
                <el-option
                  v-for="item in owners"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        
        </el-row>

        <el-table :data="EntryDetails" border style="width: 100%">
          <el-table-column label="SKU" prop="sku" width="300" fixed="left" align="center">
            <template #default="{ row, $index }">
              <div class="sku-editor-cell">
                <el-popover
                  :visible="activeSkuIndex === $index"
                  placement="bottom-start"
                  trigger="manual"
                  :width="820"
                  popper-class="sku-table-popper"
                >
                  <template #reference>
                    <el-input
                      v-model="row.sku"
                      class="sku-edit-input"
                      placeholder="搜索SKU"
                      clearable
                      :disabled="mode === 'detail'"
                      @focus="handleSkuInputFocus(row, $index)"
                      @input="(value) => handleSkuInput(value, row, $index)"
                      @clear="handleSkuClear(row)"
                      @keydown.enter.prevent
                    />
                  </template>
                  <el-table
                    :data="products"
                    :highlight-current-row="true"
                    row-key="id"
                    max-height="300"
                    border
                    v-loading="skuLoading"
                    style="width: 100%"
                    @row-click="(selectedRow) => handleSkuSelect(selectedRow, row, $index)"
                  >
                    <el-table-column
                      v-for="col in skuResultColumns"
                      :key="col.prop"
                      :label="col.label"
                      :prop="col.prop"
                      :width="col.width"
                      :align="col.align || 'center'"
                      :show-overflow-tooltip="true"
                    />
                  </el-table>
                  <Pagination
                    v-show="total > 0"
                    :total="total"
                    style="margin: 10px"
                    v-model:page="queryParams.page"
                    v-model:limit="queryParams.rows"
                    @pagination="handleSkuPaginationChange"
                  />
                </el-popover>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="仓库库存" prop="invQty" width="120" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.invQty"
                :controls="false"
                disabled
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column label="盘库数量" prop="qty" width="120" align="right">
            <template #default="{ row, $index }">
              <el-input-number
                v-model="row.qty"
                :controls="false"
                class="entry-qty-input"
                :data-entry-index="$index"
                style="width: 100%"
                @change="(value) => calculateDiff(value, row, $index)"
              />
            </template>
          </el-table-column>
          <el-table-column label="差异数量" prop="diffQty" width="120" align="right">
            <template #default="{ row }">
              <el-input-number
                v-model="row.diffQty"
                :controls="false"
                disabled
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column v-if="mode !== 'detail'" label="操作" width="120" fixed="right" align="center">
            <template #header>
              <div class="operation-header">
                操作
                <el-button type="danger" size="small" style="height: 20px; width: 20px" @click="addEntryDetail">+</el-button>
              </div>
            </template>
            <template #default="{ $index }">
              <el-button type="danger" @click="removeEntryDetail($index)">删除</el-button>
            </template>
          </el-table-column>
        </el-table>

        <el-row style="margin-top: 20px">
          <el-col :span="24">
            <el-form-item label="备注" key="memo" prop="memo">
              <el-input
                v-model="form.memo"
                type="textarea"
                placeholder="备注"
                rows="2"
                :readonly="mode === 'detail'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            v-if="mode !== 'detail'"
            @click="submitForm"
            :loading="submitting"
            >确 定</el-button
          >
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="add">
import { ref, defineEmits,  nextTick, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage,  } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'

const apistock= createApiModule({
  controller: 'stocktakeprimary',
})
import { getUserProfile } from "@/api/system/user"
import useUserStore from '@/store/modules/user'
const userStore = useUserStore()
const state = reactive({
  user: {},
  roleGroup: {},
  postGroup: {}
})
const getUser=()=> {
    return getUserProfile(userStore.id).then(response => {
        state.user = response.data
        state.roleGroup = response.roleGroup
        state.postGroup = response.postGroup
    })
}
const pageLoading = ref(false) // 控制整个页面加载状态
const submitting = ref(false)
// 判断是否为货主角色
const isOwnerRole = computed(() => {
    // 检查角色名称是否为"货主"
    // 根据实际情况可能需要调整角色名称的判断逻辑
        console.log('当前用户 roleName:', state.user.roleName)
    if (state.user.roleName=== '货主') {
        return true
    }
    return false
})
const props = defineProps({
  show: { type: Boolean, default: false },
  mode: { type: String, default: 'add' },
  formData: { type: Object, default: () => ({}) },
  title: {},
  rules: {},
})

const EntryDetails = ref([])

const emit = defineEmits(['getSkuList', 'close', 'success'])

const dialogVisible = ref(false)

const form = ref({})

const dynamicFormRef = ref(null)

const products = ref([])

const warehouses = ref([])
const owners = ref([])
const stockTypes = ref([])

const total = ref(0)

const querySKU = ref('')

const activeSkuIndex = ref(null)

const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})

const filterRules = ref([])

const skuLoading = ref(false)

const skuResultColumns = [
  { label: 'SKU', prop: 'sku', width: 350 },
  { label: '库存数量', prop: 'qty' },
  { label: '占用数量', prop: 'occQty' },
  { label: '剩余数量', prop: 'remainQty' },
  { label: '仓库', prop: 'warehouseName' },
]

const formRules = computed(() => ({
  orderDate: [{ required: true, message: '请选择单据日期', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  ownerId: [{ required: true, message: '请选择货主', trigger: 'change' }],
//  stockType: [{ required: true, message: '请选择盘库类型', trigger: 'change' }],
  ...props.rules
}))

// 计算差异数量：差异 = 盘库数量 - 仓库库存
const calculateDiff = (value, row, index) => {
  try {
    const invQty = parseInt(row.invQty) || 0
    const qty = parseInt(row.qty) || 0
    row.diffQty = qty - invQty
  } catch (error) {
    console.error('计算差异数量错误:', error)
    row.diffQty = 0
  }
}

// SKU 选择时自动填充仓库库存数量
const handleSkuSelect = (skuData, row, index) => {
  if (skuData && skuData.sku) {
    row.sku = skuData.sku
    row.productId = skuData.productId
    // 自动填充仓库库存数量
    row.invQty = parseInt(skuData.qty) || 0
    // 触发差异计算
    calculateDiff(null, row, index)
    closeSkuPanel()
    nextTick(() => {
      closeSkuPanel()
      focusQtyInput(index)
    })
  }
}

const handleSkuInputFocus = (row, index) => {
  activeSkuIndex.value = index
  querySKU.value = row.sku || ''
  queryParams.value.page = 1
  getSkuList()
}

const handleSkuInput = (value, row, index) => {
  row.productId = undefined
  // 清空仓库库存和差异数量
  row.invQty = 0
  row.diffQty = 0
  activeSkuIndex.value = index
  querySKU.value = value
  queryParams.value.page = 1
  getSkuList()
}

const handleSkuFilter = (query) => {
  console.log('SKU搜索:', query)
  querySKU.value = query
  getSkuList()
}

const handleSkuPaginationChange = (pageData) => {
  console.log('分页变化:', pageData)
  queryParams.value.page = pageData.page
  queryParams.value.rows = pageData.limit
  getSkuList()
}

const handleSkuClear = (row) => {
  row.sku = ''
  row.productId = undefined
  row.invQty = 0
  row.diffQty = 0
  querySKU.value = ''
  queryParams.value.page = 1
  getSkuList()
}

const closeSkuPanel = () => {
  activeSkuIndex.value = null
}

const handleDocumentMouseDown = (event) => {
  if (activeSkuIndex.value === null) return

  const target = event.target
  if (
    target?.closest?.('.sku-editor-cell') ||
    target?.closest?.('.sku-table-popper')
  ) {
    return
  }

  closeSkuPanel()
}

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentMouseDown)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentMouseDown)
})

const focusQtyInput = (index) => {
  closeSkuPanel()
  nextTick(() => {
    closeSkuPanel()
    let input = document.querySelector(`.entry-qty-input[data-entry-index="${index}"] input`)
    if (!input) {
      input = document.querySelectorAll('.entry-qty-input input')[index]
    }
    if (input) {
      input.focus()
      input.select?.()
    }
  })
}

const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [warehousesData,  ownersData] = await Promise.all([
      loadDictData(codeAll.getCodeWarehouse, (data) =>
        data.map((item) => ({
          value: item.id,
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载仓库数据失败:', error)
        return []
      }),
          loadDictData(codeAll.getEnableOwnerList, (data) =>
        data.map((item) => ({
          value: Number(item.id),
          label: item.code,
        }))
      ).catch((error) => {
        console.error('加载货主数据失败:', error)
        return []
      }),
    ])
    warehouses.value = warehousesData
        owners.value = ownersData
    console.log('字典数据加载完成:', {
      仓库数量: warehouses.value.length,
      盘库类型: stockTypes.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}

async function initForm() {
  pageLoading.value = true  // 开始加载
  try {
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
 await loadDicts()
 await getUser()
//  await getSkuList()
  if (props.mode === 'add') {
    form.value = {
      orderDate: `${year}-${month}-${day}`,
      ownerId:state.user.ownId,
    }
    EntryDetails.value = []
  }else if (props.mode === 'edit' || props.mode === 'detail') {
    // 编辑或详情模式只从列表拿到基础行数据，这里再调用后端获取完整 details。
    let data=await apistock.getModelById(props.formData.id)
    form.value = { ...data.data }
    if (data.data.details) {
      EntryDetails.value = [...data.data.details]
    }
  }}catch (error) {
    console.error('初始化数据失败:', error)
    ElMessage.error('数据加载失败，请重试')
  } finally {
    pageLoading.value = false  // 所有数据加载完毕
  }
}

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    dialogVisible.value = newVal
    if (newVal) {
      pageLoading.value = true  // 打开时先显示loading
      nextTick(() => {
        initForm()
      })
    } else {
      pageLoading.value = false
      if (dynamicFormRef.value) {
        dynamicFormRef.value.clearValidate()
      }
    }
  },
  { immediate: true }
)

function addEntryDetail() {
  var addEntry = {
    sku: null,
    invQty: 0,
    diffQty: 0
  }
  EntryDetails.value.push(addEntry)
}

function removeEntryDetail(index) {
  EntryDetails.value.splice(index, 1)
}

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

const validateForm = () => {
  if (!dynamicFormRef.value) {
    console.error('【表单验证失败】dynamicFormRef 未获取到组件实例')
    return Promise.resolve(false)
  }

  return new Promise((resolve) => {
    dynamicFormRef.value
      .validate()
      .then((valid) => {
        if (!valid) {
          ElMessage.error('请完善表单信息')
          resolve(false)
          return
        }

        if (EntryDetails.value.length === 0) {
          ElMessage.error('请至少添加一条盘库明细')
          resolve(false)
          return
        }

        const invalidDetails = EntryDetails.value.filter(
          (detail) => !detail.sku || detail.qty == null || detail.qty < 0
        )

        if (invalidDetails.length > 0) {
          ElMessage.error('请完善盘库明细信息')
          resolve(false)
          return
        }

        resolve(true)
      })
      .catch(() => {
        ElMessage.error('请完善表单信息')
        resolve(false)
      })
  })
}

const submitForm = async () => {
  const isValid = await validateForm()
  if (!isValid) {
    return
  }
  try {
     // 补全货主名称 */
    if (form.value.ownerId != null && form.value.ownerId != '') {
      const selectedOwner = owners.value.find(
        (e) => e.value == form.value.ownerId
      )
      if (selectedOwner) {
        form.value.owner = selectedOwner.label
      }
    }
    if (form.value.warehouseId != null && form.value.warehouseId != '') {
      form.value.warehouse = warehouses.value.filter(
        (e) => e.value == form.value.warehouseId
      )[0].label
    }
    form.value.details = EntryDetails.value

    submitting.value = true
    let response
    if (props.mode === 'add' && apistock.add) {
      response = await apistock.add(form.value)
    } else if (props.mode === 'edit' && apistock.edit) {
      response = await apistock.edit(form.value)
    } else {
      response = { status: 'ok' }
    }
    if (response.status === 'ok' || response.code === 0) {
      ElMessage.success(`${props.mode === 'add' ? '新增' : '修改'}成功`)
      emit('success')
      handleClose()
    }
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    submitting.value = false
  }
}

function getSkuList() {
  filterRules.value = []
  filterRules.value.push({
    field: 'sku',
    op: 'contains',
    value: querySKU.value,
  })
  queryParams.value.filterRuleList = filterRules.value
  codeAll.getInvAndOccList(queryParams.value).then((res) => {
    products.value = res.data.rows
    total.value = res.data.total
  })
}

</script>

<style scoped>
.sku-editor-cell {
  width: 100%;
}

.sku-edit-input {
  width: 100%;
}

:deep(.sku-edit-input .el-input__inner) {
  cursor: text;
  user-select: text;
}
</style>