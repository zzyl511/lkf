<template>
  <div>
    <el-dialog
      :title="title"
      v-model="dialogVisible"
      width="1000px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <div v-loading="dialogLoading" element-loading-text="加载出库单信息中..." class="inbound-dialog-content">
      <el-form
        ref="dynamicFormRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        :disabled="mode === 'detail' || dialogLoading"
      >
        <!--
          这里改成原生 el-form，不再使用 DynamicFormGenerator。
          好处是字段、校验、布局都直接写在当前文件里，后端同事排查提交参数时不用再跳到通用组件里看配置解析逻辑。
        -->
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
                @change="handleWarehouseChange"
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
            <el-form-item label="类型" prop="outType">
              <el-select
                v-model="form.outType"
                filterable
                placeholder="请选择类型"
                style="width: 100%"
              >
                <el-option
                  v-for="item in outtypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="货主" prop="ownerId">
              <el-select
                v-model="form.ownerId"
                filterable
                placeholder="请选择货主"
                style="width: 100%"
                @change="handleOwnerChange"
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

        <!--
          明细表也改成原生 el-table，不再使用 EntryDetailTable。
          EntryDetails 是最终提交给后端的 details 数组，表格里每一行的输入都会直接修改对应的 row 对象。
        -->
        <el-table :data="EntryDetails" border style="width: 100%">
          <el-table-column label="SKU" prop="sku" width="240" fixed="left" align="center">
            <template #default="{ row, $index }">
              <div class="sku-editor-cell">
                <!--
                  SKU 用 el-input + el-popover 手动组合：
                  el-input 负责展示和编辑 SKU 文本，支持选中复制、退格后继续模糊查询；
                  el-popover 负责展示查询结果表格，避免 el-select 选中后不好再次编辑的问题。
                -->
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
                      :disabled="mode === 'detail' || dialogLoading"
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
          <el-table-column label="数量" prop="qty" width="120" align="right">
            <template #default="{ row, $index }">
              <el-input-number
                v-model="row.qty"
                :controls="false"
                class="entry-qty-input"
                :data-entry-index="$index"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column label="出库时间" prop="realOutDate" width="200" align="right">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.realOutDate"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择出库时间"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          <el-table-column v-if="mode !== 'detail'" label="操作" width="120" fixed="right" align="center">
            <template #header>
              <div class="operation-header">
                操作
                <!-- 原生表格没有通用组件的新增按钮，这里直接在操作列表头放一个新增明细按钮 -->
                <el-button
                  type="danger"
                  size="small"
                  style="height: 20px; width: 20px"
                  :disabled="dialogLoading"
                  @click="addEntryDetail"
                  >+</el-button
                >
              </div>
            </template>
            <template #default="{ $index }">
              <el-button
                type="danger"
                :disabled="dialogLoading"
                @click="removeEntryDetail($index)"
                >删除</el-button
              >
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
            :disabled="dialogLoading"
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

// 出库单接口模块，createApiModule 会按 controller 生成 add/edit/getModelById 等通用请求方法。
const apioutBound = createApiModule({
  controller: 'outBound',
})

// 提交按钮 loading 状态，防止用户连续点击造成重复提交。
const submitting = ref(false)

// 弹窗打开后的初始化 loading 状态，编辑时会加载字典和完整明细。
const dialogLoading = ref(false)

// 父组件传入的弹窗参数：是否显示、当前模式、新增/编辑数据、标题和额外校验规则。
const props = defineProps({
  // 控制弹窗显示隐藏，父组件改成 true 时本组件会初始化数据。
  show: { type: Boolean, default: false },
  // 当前弹窗模式：add 新增、edit 编辑、detail 详情。
  mode: { type: String, default: 'add' },
  // 编辑/详情时父组件传入的主表行数据，至少需要包含 id 用于查询完整明细。
  formData: { type: Object, default: () => ({}) },
  // 弹窗标题，直接显示到 el-dialog 上。
  title: {},
  // 父组件可追加的 el-form 校验规则，会合并到 formRules 中。
  rules: {},
})

// 明细表格数据源；编辑保存时会赋值给 form.details 传给后端。
const EntryDetails = ref([])

// 向父组件抛事件：关闭弹窗、保存成功、以及保留原来的 getSkuList 事件名。
const emit = defineEmits(['getSkuList', 'close', 'success'])

// el-dialog 的本地显示状态，由 props.show 同步过来。
const dialogVisible = ref(false)

// 主表单对象，编辑模式会从 getModelById 返回值回填。
const form = ref({})

// 编辑模式下保留打开弹窗时的原始仓库/货主/明细，用于把当前单据自身占用加回可用量。
const originalOutboundSnapshot = ref({ warehouseId: null, ownerId: null, details: [] })

// el-form 实例引用，用来调用 validate/clearValidate 等表单方法。
const dynamicFormRef = ref(null)

// SKU 查询结果列表，显示在 SKU 输入框下面的弹出表格中。
const products = ref([])

// 仓库下拉框数据，格式是 { value, label }，value 提交给后端。
const warehouses = ref([])

// 出库类型下拉框数据，来源于字典 type=8。
const outtypes = ref([])

// 货主下拉框数据；SKU 候选按当前货主过滤，保存时后端再做强校验。
const owners = ref([])

// SKU 查询结果总数，给 Pagination 组件显示分页用。
const total = ref(0)

// 当前 SKU 输入框里的查询关键字，会组装成 filterRuleList 传给后端。
const querySKU = ref('')

// 当前打开 SKU 弹出面板的明细行索引；为 null 表示所有面板都关闭。
const activeSkuIndex = ref(null)

// SKU 查询接口分页和过滤参数，最终传给 codeAll.getInvAndOccList。
const queryParams = ref({
  // 当前页码。
  page: 1,
  // 每页条数。
  rows: 10,
  // 预留字段，当前主要使用 filterRuleList 做模糊查询。
  sku: undefined,
  // 后端通用过滤条件数组，例如 [{ field: 'sku', op: 'contains', value: 'ABC' }]。
  filterRuleList: undefined,
})

// 每次查询 SKU 前重新组装的过滤条件数组。
const filterRules = ref([])

// SKU 查询 loading 状态，控制弹出结果表格的加载效果。
const skuLoading = ref(false)

// SKU 弹出结果表格的列配置，只影响前端展示，不直接提交给后端。
const skuResultColumns = [
  { label: 'SKU', prop: 'sku', width: 400 },
  { label: '库存数量', prop: 'qty' },
  { label: '占用数量', prop: 'occQty' },
  { label: '剩余数量', prop: 'remainQty' },
  { label: '仓库', prop: 'warehouseName' },
]
// 原生 el-form 的校验规则。这里只校验主表字段，明细行的 SKU/数量在 validateForm 里单独校验。
const formRules = computed(() => ({
  orderDate: [{ required: true, message: '请选择单据日期', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  ownerId: [{ required: true, message: '请选择货主', trigger: 'change' }],
  outType: [{ required: true, message: '请选择类型', trigger: 'change' }],
  ...props.rules
}))

// SKU 查询结果行点击后调用；把选中的 SKU 信息写回当前明细行。
const handleSkuSelect = (skuData, row, index) => {
  if (skuData && skuData.sku) {
    // 选中查询结果后，把后端需要的 SKU 和 productId 写回当前明细行。
    row.sku = skuData.sku
    row.productId = skuData.productId
    // nextTick 等 Vue 把 row.sku 渲染完成后，再关闭面板并把光标移到数量框。
    closeSkuPanel()
    nextTick(() => {
      closeSkuPanel()
      focusQtyInput(index)
    })
  }
}

const handleSkuInputFocus = (row, index) => {
  // 输入框获得焦点时打开当前行的 SKU 面板，并按已有 SKU 文本查询。
  activeSkuIndex.value = index
  querySKU.value = row.sku || ''
  queryParams.value.page = 1
  getSkuList()
}

const handleSkuInput = (value, row, index) => {
  // 用户手工改了 SKU，之前选中的 productId 就不能再信任，需要清空并重新按文本查询。
  row.productId = undefined
  activeSkuIndex.value = index
  querySKU.value = value
  queryParams.value.page = 1
  getSkuList()
}

const handleSkuPaginationChange = (pageData) => {
  // SKU 弹出表格翻页时更新分页参数，然后重新请求后端库存数据。
  console.log('分页变化:', pageData)
  queryParams.value.page = pageData.page
  queryParams.value.rows = pageData.limit
  getSkuList()
}

const handleSkuClear = (row) => {
  // 清空 SKU 输入框时，同时清掉 productId，避免提交旧 SKU 对应的产品 ID。
  row.sku = ''
  row.productId = undefined
  querySKU.value = ''
  queryParams.value.page = 1
  getSkuList()
}

const handleWarehouseChange = () => {
  // 切换仓库后清空 SKU 弹出列表，后续 SKU 查询只取当前仓库库存。
  // 已选 SKU 不在这里批量清空，避免用户误切仓库时直接丢掉已录入明细。
  products.value = []
  total.value = 0
  queryParams.value.page = 1
  closeSkuPanel()
}

const handleOwnerChange = () => {
  // 切换货主后只清空候选列表，已录入明细交给后端货主校验兜底。
  products.value = []
  total.value = 0
  queryParams.value.page = 1
  closeSkuPanel()
}

const closeSkuPanel = () => {
  // 关闭 SKU 弹出面板；通过 activeSkuIndex 控制 el-popover 的 visible。
  activeSkuIndex.value = null
}

const handleDocumentMouseDown = (event) => {
  // 点击 SKU 输入框和弹出表格以外的位置时，自动关闭 SKU 面板。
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
  // 组件挂载后监听全局鼠标点击，用于实现“点外部关闭 SKU 面板”。
  document.addEventListener('mousedown', handleDocumentMouseDown)
})

onBeforeUnmount(() => {
  // 组件销毁前移除全局监听，避免弹窗反复打开后重复绑定事件。
  document.removeEventListener('mousedown', handleDocumentMouseDown)
})

const focusQtyInput = (index) => {
  // 选择 SKU 后自动定位到同一行数量输入框，方便仓库人员连续录入。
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

// 加载仓库和出库类型字典；这些数据用于主表下拉框展示。
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [warehousesData, ownersData, outtypesData] = await Promise.all([
      loadDictData(codeAll.getCodeWarehouse, (data) =>
        data.map((item) => ({
          // el-select 使用严格匹配；这里统一转字符串，避免 3 和 "3" 不匹配时直接显示原始 Id。
          value: String(item.id ?? item.Id ?? item.value ?? item.Value),
          label: item.code ?? item.Code ?? item.name ?? item.Name,
          isLocation: item.isLocation,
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
      loadDictData(
        () => codeAll.getDicListByType('8'),
        (data) =>
          data.map((item) => ({
            value: item.value,
            label: item.name,
          }))
      ).catch((error) => {
        console.error('加载入库类型数据失败:', error)
        return []
      }),
    ])
    warehouses.value = warehousesData
    owners.value = ownersData
    outtypes.value = outtypesData
    console.log('字典数据加载完成:', {
      仓库数量: warehouses.value.length,
      入库类型: outtypes.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}

const normalizeLoadedForm = data => {
  const normalized = { ...data }
  // 后端回填的 Id 可能是数字，页面下拉统一用字符串匹配，否则会显示原始 Id。
  if (normalized.warehouseId != null && normalized.warehouseId !== '') {
    normalized.warehouseId = String(normalized.warehouseId)
  }
  if (normalized.ownerId != null && normalized.ownerId !== '') {
    normalized.ownerId = Number(normalized.ownerId)
  }
  const selectedOutType = outtypes.value.find(item => String(item.value) === String(normalized.outType))
  if (selectedOutType) {
    normalized.outType = selectedOutType.value
  }
  return normalized
}

async function initForm() {
  // 弹窗打开时初始化数据；编辑模式会根据 props.formData.id 拉取完整单据和明细。
  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  //await getSkuList()
  await loadDicts()
  if (props.mode === 'add') {
    form.value = {
      orderDate: `${year}-${month}-${day}`,
    }
    EntryDetails.value = []
    originalOutboundSnapshot.value = { warehouseId: null, ownerId: null, details: [] }
  }else if (props.mode === 'edit' || props.mode === 'detail') {
    // 编辑或详情模式只从列表拿到基础行数据，这里再调用后端获取完整 details。
    let data=await apioutBound.getModelById(props.formData.id)
    originalOutboundSnapshot.value = {
      warehouseId: data.data?.warehouseId == null ? null : String(data.data.warehouseId),
      ownerId: data.data?.ownerId == null ? null : String(data.data.ownerId),
      details: data.data?.details ? [...data.data.details] : [],
    }
    form.value = normalizeLoadedForm(data.data)
    if (data.data.details) {
      EntryDetails.value = [...data.data.details]
    }
  }
}

watch(
  // 监听父组件的 show，控制弹窗显示，并在打开时初始化数据。
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    dialogVisible.value = newVal
    if (newVal) {
      nextTick(async () => {
        dialogLoading.value = true
        try {
          await initForm()
        } catch (error) {
          console.error('加载出库单编辑页面失败:', error)
          ElMessage.error('加载出库单信息失败')
        } finally {
          dialogLoading.value = false
        }
      })
    } else {
      if (dynamicFormRef.value) {
        dynamicFormRef.value.clearValidate()
      }
    }
  },
  { immediate: true }
)

function addEntryDetail() {
  // 新增一行空明细。后续用户在表格中录入的字段，会直接挂到这个对象上。
  var addEntry = {
    sku: null,
  }
  EntryDetails.value.push(addEntry)
}

function removeEntryDetail(index) {
  // 原生表格删除行就是从 EntryDetails 数组移除这一项，提交时 details 会同步少一行。
  EntryDetails.value.splice(index, 1)
}

// 关闭弹窗并通知父组件；父组件通常会把 show 改回 false。
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

// 提交前统一校验：先校验主表 el-form，再校验明细是否至少一行且 SKU/数量有效。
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
          ElMessage.error('请至少添加一条出库明细')
          resolve(false)
          return
        }

        const invalidDetails = EntryDetails.value.filter(
          (detail) => !detail.sku || !detail.qty || detail.qty <= 0
        )

        if (invalidDetails.length > 0) {
          ElMessage.error('请完善出库明细信息')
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

/** 提交按钮：校验通过后组装主表和明细数据，然后调用新增或编辑接口。 */
const submitForm = async () => {
  const isValid = await validateForm()
  if (!isValid) {
    return
  }
  try {
    // 后端接口需要仓库名称时，这里根据 warehouseId 从下拉字典里补出 warehouse 文本。
    if (form.value.warehouseId != null && form.value.warehouseId != '') {
      const selectedWarehouse = warehouses.value.find(
        (e) => String(e.value) === String(form.value.warehouseId)
      )
      if (!selectedWarehouse) {
        ElMessage.error('仓库数据未加载完整，请关闭后重试')
        return
      }
      form.value.warehouse = selectedWarehouse.label
    }
    if (form.value.ownerId != null && form.value.ownerId != '') {
      const selectedOwner = owners.value.find((e) => String(e.value) === String(form.value.ownerId))
      if (!selectedOwner) {
        ElMessage.error('货主数据未加载完整，请关闭后重试')
        return
      }
      form.value.owner = selectedOwner.label
    }
    // 出库单不再维护单价和金额，提交前统一清空，后端也会再次兜底。
    form.value.amount = 0
    form.value.details = EntryDetails.value.map((item) => ({
      ...item,
      unitPrice: null,
      price: null,
    }))

    submitting.value = true
    let response
    const submitData = {
      ...form.value,
      // 提交给后端仍按数字 Id 传，页面显示和接口入参各用自己稳定的类型。
      warehouseId: form.value.warehouseId === '' ? null : Number(form.value.warehouseId),
      ownerId: form.value.ownerId === '' ? null : Number(form.value.ownerId),
    }
    if (props.mode === 'add' && apioutBound.add) {
      response = await apioutBound.add(submitData)
    } else if (props.mode === 'edit' && apioutBound.edit) {
      response = await apioutBound.edit(submitData)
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

function adjustInventoryRowsForEdit(rows) {
  if (props.mode !== 'edit') return rows
  const snapshot = originalOutboundSnapshot.value
  if (
    snapshot.warehouseId !== String(form.value.warehouseId) ||
    snapshot.ownerId !== String(form.value.ownerId)
  ) {
    return rows
  }

  const originalQtyMap = snapshot.details.reduce((map, detail) => {
    const key = String(detail.productId)
    map[key] = (map[key] || 0) + Number(detail.qty || 0)
    return map
  }, {})

  return rows.map((item) => {
    const originalQty = originalQtyMap[String(item.productId)] || 0
    if (originalQty <= 0) return item
    // 编辑本单时，库存视图的占用包含当前单据自身；前端展示要先把自身占用扣掉。
    return {
      ...item,
      occQty: Math.max(Number(item.occQty || 0) - originalQty, 0),
      remainQty: Number(item.remainQty || 0) + originalQty,
    }
  })
}

function getSkuList() {
  // SKU 查询走库存/占用接口，并同时按仓库和货主过滤；后端保存时还会再次校验货主归属。
  if (!form.value.warehouseId || !form.value.ownerId) {
    products.value = []
    total.value = 0
    return
  }
  filterRules.value = []
  filterRules.value.push({
    field: 'sku',
    op: 'contains',
    value: querySKU.value,
  })
  filterRules.value.push({
    field: 'warehouseId',
    op: 'equal',
    value: form.value.warehouseId,
  })
  filterRules.value.push({
    field: 'ownerId',
    op: 'equal',
    value: String(form.value.ownerId),
  })
  // 出库单修改时 SKU 下拉只展示当前仓库、当前货主库存，避免选到不可出库的 SKU。
  queryParams.value.filterRuleList = filterRules.value
  codeAll.getInvAndOccList(queryParams.value).then((res) => {
    products.value = adjustInventoryRowsForEdit(res.data.rows || [])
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
