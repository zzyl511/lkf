<template>
  <div>
    <el-dialog :title="title" v-model="dialogVisible" width="1000px" append-to-body   
      :close-on-click-modal="false" @close="handleClose">
      <div v-loading="dialogLoading" element-loading-text="加载入库单信息中..." class="inbound-dialog-content">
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
              <el-form-item label="ContainerNo" prop="containerNo">
                  <el-input v-model="form.containerNo" placeholder="请输入ContainerNo" maxlength="30" />
              </el-form-item>
          </el-col>
        </el-row>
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
            <el-form-item label="货主" prop="ownerId">
              <el-select
                v-model="form.ownerId"
                filterable
                placeholder="请选择货主"
                style="width: 100%"
                :disabled="isOwnerRole || dialogLoading"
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
        <el-row>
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
          <el-col :span="12">
            <el-form-item label="类型" prop="inType">
              <el-select
                v-model="form.inType"
                filterable
                placeholder="请选择类型"
                style="width: 100%"
              >
                <el-option
                  v-for="item in intypes"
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
          <el-table-column label="SKU" prop="sku" width="300" fixed="left" align="center">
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
              <!-- 数量变化时重新计算当前行金额：price = qty * unitPrice -->
              <el-input-number
                v-model="row.qty"
                :controls="false"
                :disabled="dialogLoading"
                class="entry-qty-input"
                :data-entry-index="$index"
                style="width: 100%"
              />
            </template>
          </el-table-column>
          
          <el-table-column label="入库时间" prop="realInTime" width="200" align="right">
            <template #default="{ row }">
              <el-date-picker
                v-model="row.realInTime"
                type="date"
                value-format="YYYY-MM-DD"
                placeholder="请选择入库时间"
                style="width: 100%"
                :disabled="dialogLoading"
              />
            </template>
          </el-table-column>
          <el-table-column v-if="mode !== 'detail'" label="操作" width="120" fixed="right" align="center">
            <template #header>
              <div class="operation-header">
                操作
                <!-- 原生表格没有通用组件的新增按钮，这里直接在操作列表头放一个新增明细按钮 -->
                <el-button type="danger" size="small" style="height: 20px; width: 20px" :disabled="dialogLoading" @click="addEntryDetail">+</el-button>
              </div>
            </template>
            <template #default="{ $index }">
              <el-button type="danger" :disabled="dialogLoading" @click="removeEntryDetail($index)">删除</el-button>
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
import { ref, reactive, defineEmits,  nextTick, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage,  } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'

import { getUserProfile } from "@/api/system/user"
import useUserStore from '@/store/modules/user'
const userStore = useUserStore()
const state = reactive({
  user: {},
  roleGroup: {},
  postGroup: {}
})

// 出库单接口模块，createApiModule 会按 controller 生成 add/edit 等通用请求方法。
const apiinBound = createApiModule({
  controller: 'inBound',
})

// 提交按钮 loading 状态，防止用户连续点击造成重复提交。
const submitting = ref(false)
const dialogLoading = ref(false)

// 父组件传入的弹窗参数：是否显示、当前模式、新增/编辑数据、标题和额外校验规则。
const props = defineProps({
  // 控制弹窗显示隐藏，父组件改成 true 时本组件会初始化数据。
  show: { type: Boolean, default: false },
  // 当前弹窗模式：add 新增、edit 编辑、detail 详情。
  mode: { type: String, default: 'add' },
  // 编辑/详情时父组件传入的主表行数据，新增时一般为空对象。
  formData: { type: Object, default: () => ({}) },
  // 弹窗标题，直接显示到 el-dialog 上。
  title: {},
  // 父组件可追加的 el-form 校验规则，会合并到 formRules 中。
  rules: {},
})

// 明细表格数据源；提交时会赋值给 form.details 传给后端。
const EntryDetails = ref([])

// 向父组件抛事件：关闭弹窗、保存成功、以及保留原来的 getSkuList 事件名。
const emit = defineEmits(['getSkuList', 'close', 'success'])

// el-dialog 的本地显示状态，由 props.show 同步过来。
const dialogVisible = ref(false)

// 主表单对象，保存单据日期、仓库、类型、备注等字段。
const form = ref({})

// el-form 实例引用，用来调用 validate/clearValidate 等表单方法。
const dynamicFormRef = ref(null)

// SKU 查询结果列表，显示在 SKU 输入框下面的弹出表格中。
const products = ref([])

// 货主下拉框数据，格式是 { value, label }，value label都 提交给后端。
const owners = ref([])

const warehouses = ref([])

// 入库类型下拉框数据，来源于字典 type=8。
const intypes = ref([])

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
  { label: '箱量', prop: 'quantityPerBox' },
  { label: '箱重量', prop: 'weight' },
]
// 原生 el-form 的校验规则。这里只校验主表字段，明细行的 SKU/数量在 validateForm 里单独校验。
const formRules = computed(() => ({
  orderDate: [{ required: true, message: '请选择单据日期', trigger: 'change' }],
  ownerId: [{ required: true, message: '请选择货主', trigger: 'change' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  inType: [{ required: true, message: '请选择类型', trigger: 'change' }],
  ...props.rules
}))

function getUser() {
    return getUserProfile(userStore.id).then(response => {
        state.user = response.data
        state.roleGroup = response.roleGroup
        state.postGroup = response.postGroup
    })
}

// SKU 查询结果行点击后调用；把选中的 SKU 信息写回当前明细行。
const handleSkuSelect = (skuData, row, index) => {
  if (skuData && skuData.id) {
    row.sku = skuData.sku
    row.productId = skuData.id
    row.quantityPerBox=skuData.quantityPerBox
    row.weight=skuData.weight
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

const handleSkuFilter = (query) => {
  // 兼容旧的筛选方法；当前原生输入框主要走 handleSkuInput。
  console.log('SKU搜索:', query)
  querySKU.value = query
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
    const [warehousesData, ownersData, intypesData] = await Promise.all([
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
      loadDictData(
        () => codeAll.getDicListByType('7'),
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
    intypes.value = intypesData
    console.log('字典数据加载完成:', {
      仓库数量: warehouses.value.length,
      入库类型: intypes.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}
async function initForm() {

   await Promise.all([loadDicts(), getUser()])

  const date = new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  
  if (props.mode === 'add') {
    form.value = {
      ownerId: state.user.ownId || '',
      orderDate: `${year}-${month}-${day}`,
    }
    // 如果 ownerId 存在，在初始化时也查询一次 SKU
    if (form.value.ownerId) {
      await getSkuList()
    } else {
      await getSkuList() // 不传 ownerId 的查询
    }
    EntryDetails.value = []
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
          console.error('加载入库单新增页面失败:', error)
          ElMessage.error('加载入库单信息失败')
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

/** 提交按钮：校验通过后组装主表和明细数据，然后调用新增或编辑接口。 */
const submitForm = async () => {
  const isValid = await validateForm()
  if (!isValid) {
    return
  }
  try {
    // 后端接口需要仓库名称时，这里根据 warehouseId 从下拉字典里补出 warehouse 文本。
   /*  if (form.value.warehouseId != null && form.value.warehouseId != '') {
      form.value.warehouse = warehouses.value.filter(
        (e) => e.id == form.value.warehouseId
      )[0].code
    }

    // 补全货主名称 */
    if (form.value.ownerId != null && form.value.ownerId != '') {
      const selectedOwner = owners.value.find(
        (e) => e.value == form.value.ownerId
      )
      if (selectedOwner) {
        form.value.owner = selectedOwner.label
      }
    }

    // 补全仓库名称 */
    if (form.value.warehouseId != null && form.value.warehouseId != '') {
      const selectedWarehouse = warehouses.value.find(
        (e) => e.value == form.value.warehouseId
      )
      if (selectedWarehouse) {
        form.value.warehouse = selectedWarehouse.label
      }
    }

    // EntryDetails 是明细表格的数据源，提交前统一放到主表 form.details 里。
    form.value.details = EntryDetails.value

    submitting.value = true
    let response
    if (props.mode === 'add' && apiinBound.add) {
      response = await apiinBound.add(form.value)
    } else if (props.mode === 'edit' && apiinBound.edit) {
      response = await apiinBound.edit(form.value)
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
  // SKU 查询走库存/占用接口，filterRuleList 对应后端通用查询条件：sku contains 输入文本。
  filterRules.value = []
  filterRules.value.push({
    field: 'sku',
    op: 'contains',
    value: querySKU.value,
  })

// 2. 添加货主查询条件
  const currentOwnerId = form.value?.ownerId || state.user?.ownId
  console.log('当前货主ID:', currentOwnerId, '类型:', typeof currentOwnerId)
  
  // 只有当 ownerId 存在且不是空字符串时才添加
  if (currentOwnerId && currentOwnerId !== '' && currentOwnerId !== null && currentOwnerId !== undefined) {
    filterRules.value.push({
      field: "ownId",
      op: "equal",  //
      value: String(currentOwnerId)  // 强制转换为字符串
    })
  }

  queryParams.value.filterRuleList = filterRules.value
   // 添加调试日志
  console.log('SKU查询参数:', queryParams.value)

  skuLoading.value = true
  return codeAll.getCodeProduct(queryParams.value)
    .then((res) => {
      console.log('SKU查询结果:', res)
      products.value = res.data.rows
      total.value = res.data.total
    })
    .finally(() => {
      skuLoading.value = false
    })
}

</script>

<style scoped>
.inbound-dialog-content {
  min-height: 360px;
}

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
