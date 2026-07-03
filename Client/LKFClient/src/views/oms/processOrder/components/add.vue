<template>
  <el-dialog
    :title="title"
    v-model="dialogVisible"
    width="90%"
    :style="{ minWidth: '1000px', maxWidth: '1300px' }"
    append-to-body
    :close-on-click-modal="false"
    @close="handleClose"
  >
    <div
      class="dialog-loading-wrap"
      v-loading="detailLoading"
      element-loading-text="数据加载中..."
    >
      <el-form
        ref="formRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
        <!-- 第一行：平台、店铺、店铺单号 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="平台" prop="platform">
              <el-select
                v-model="form.platform"
                :disabled="mode === 'detail'"
                placeholder="请选择平台"
                @change="handlePlatformChange"
              >
                <el-option
                  v-for="item in platforms"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="店铺" prop="shop">
              <el-select
                v-model="form.shop"
                :disabled="mode === 'detail'"
                placeholder="请选择店铺"
              >
                <el-option
                  v-for="item in filteredShops"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="店铺单号" prop="onlineOrderNumber">
              <el-input
                v-model="form.onlineOrderNumber"
                :readonly="mode === 'detail'"
                placeholder="请输入店铺单号"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第二行：订单流水号、订单日期、国家 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="订单流水号" prop="transactionId">
              <el-input
                v-model="form.transactionId"
                :readonly="mode === 'detail'"
                placeholder="请输入订单流水号"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="订单日期" prop="orderTime">
              <el-date-picker
                v-model="form.orderTime"
                type="date"
                :readonly="mode === 'detail'"
                :disabled="mode === 'detail'"
                placeholder="请选择订单日期"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
                   <el-col :span="8">
            <el-form-item label="收货人姓名" prop="shipToName">
              <el-input
                v-model="form.shipToName"
                :readonly="mode === 'detail'"
                placeholder="请输入收货人姓名"
              />
            </el-form-item>
          </el-col>

        </el-row>

        <!-- 第三行：收货人姓名、州、城市 -->
        <el-row :gutter="20">
           <el-col :span="8">
            <el-form-item label="国家" prop="countryCode">
              <el-input
                v-model="form.countryCode"
                :readonly="mode === 'detail'"
                placeholder="请输入国家"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="州" prop="shipToState">
              <el-input
                v-model="form.shipToState"
                :readonly="mode === 'detail'"
                placeholder="请输入州"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="shipToCity">
              <el-input
                v-model="form.shipToCity"
                :readonly="mode === 'detail'"
                placeholder="请输入城市"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第四行：地址1、地址2、邮编 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="地址1" prop="shipToStreet">
              <el-input
                v-model="form.shipToStreet"
                :readonly="mode === 'detail'"
                placeholder="请输入地址1"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="地址2" prop="shipToStreet2">
              <el-input
                v-model="form.shipToStreet2"
                :readonly="mode === 'detail'"
                placeholder="请输入地址2"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="邮编" prop="shipToZip">
              <el-input
                v-model="form.shipToZip"
                :readonly="mode === 'detail'"
                placeholder="请输入邮编"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 第五行：电话、订单备注、金额、订单类型 -->
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="电话" prop="shipToPhone">
              <el-input
                v-model="form.shipToPhone"
                :readonly="mode === 'detail'"
                placeholder="请输入电话"
              />
            </el-form-item>
          </el-col>
          <el-col :span="16">
            <el-form-item label="订单备注" prop="note">
              <el-input
                v-model="form.note"
                :readonly="mode === 'detail'"
                placeholder="请输入订单备注"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
            <el-col :span="8">
                <el-form-item label="发货仓库" prop="warehouseId">
                  <el-select
                    v-model="form.warehouseId"
                    :disabled="mode === 'detail'"
                    placeholder="请选择发货仓库"
                    filterable
                    default-first-option
                    :reserve-keyword="false"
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
          <el-col :span="8">
            <el-form-item label="订单类型" prop="orderType">
              <el-select
                v-model="form.orderType"
                :disabled="mode === 'detail'"
                placeholder="请选择订单类型"
              >
                <el-option
                  v-for="item in orderTypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 订单明细表 - 改为普通 el-table -->
        <el-row>
          <el-col :span="24">
             
              <el-table
                :data="orderEntrys"
                border
                style="width: 100%"
                max-height="400"
              >
                <!-- SKU 列 -->
                <el-table-column
                  label="SKU"
                  width="300"
                  fixed="left"
                >
                  <template #default="scope">
                    <template v-if="mode === 'detail'">
                      <span>{{ scope.row.sku }}</span>
                    </template>
                    <template v-else>
                      <SkuSearchSelect
                        v-model="scope.row.sku"
                        :placeholder="'搜索SKU'"
                        :input-style="{ width: '100%' }"
                        :filterable="true"
                        :remote="true"
                        :data="products"
                        :pagination="{
                          page: queryParams.page,
                          rows: queryParams.rows,
                          total: total,
                        }"
                        :loading="skuLoading"
                        :result-columns="[
                          { label: 'SKU', prop: 'sku', width: 350 },
                          { label: '单价', prop: 'unitPrice' },
                        ]"
                        :row-data="scope.row"
                        :row-index="scope.$index"
                        @filter="(query) => handleSkuFilter(query, scope.$index)"
                        @pagination-change="(pageData) => handleSkuPagination(pageData, scope.$index)"
                        @select="(selectedRow) => handleSkuSelect(selectedRow, scope.row, scope.$index)"
                      />
                    </template>
                  </template>
                </el-table-column>

                <!-- 数量列 -->
                <el-table-column label="数量" width="140">
                  <template #default="scope">
                    <template v-if="mode === 'detail'">
                      <span>{{ scope.row.qty }}</span>
                    </template>
                    <template v-else>
                      <el-input-number
                        v-model="scope.row.qty"
                        :controls="false"
                        style="width: 100%"
                        @change="(val) => handleQtyChange(val, scope.row)"
                      />
                    </template>
                  </template>
                </el-table-column>

           
                <!-- 操作列 -->
                <el-table-column
                  v-if="mode !== 'detail'"
                  label="操作"
                  width="120"
                  fixed="right"
                  align="center"
                >
                 <template #header>
          <div class="operation-header">
            <el-button
              v-if="mode !== 'detail'"
              :icon="Plus"
              size="small"
              type="danger"
              @click="addEntryDetail"
              style="height: 20px; width: 20px"
            >+</el-button>
          </div>
        </template>
                  <template #default="scope">
                    <el-button
                      type="danger"
                      size="small"
                      @click="removeEntryDetail(scope.$index)"
                    >
                      删除
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
          </el-col>
        </el-row>

        <!-- 内部备注 -->
        <el-row style="margin-top: 20px">
          <el-col :span="24">
            <el-form-item label="内部备注" prop="remark">
              <el-input
                v-model="form.remark"
                type="textarea"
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
          :disabled="detailLoading"
        >
          确 定
        </el-button>
        <el-button @click="handleClose">取 消</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup name="OrderEditDialog">
import { ref, computed, watch, nextTick, getCurrentInstance } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { createApiModule } from '@/api/api-template'
import SkuSearchSelect from '@/components/Generic/SkuSearchSelect.vue'
import { loadDictData } from '@/utils/dicthelper'
import { focusTableColumn } from '@/utils/focusTableColumn'

const { proxy } = getCurrentInstance()
const emit = defineEmits(['close', 'success'])

const formRef = ref(null)

const props = defineProps({
  show: Boolean,
  mode: { type: String, default: 'add' },
  formData: { type: Object, default: () => ({}) },
  title: String,
})

const apiorder = createApiModule({
  controller: 'processOrder',
})

/* ================= 基础状态 ================= */
const dialogVisible = ref(false)
const detailLoading = ref(false)
const submitting = ref(false)
const form = ref({})
const orderEntrys = ref([])

/* ================= 字典数据 ================= */
const platforms = ref([])
const shops = ref([])
const warehouses = ref([])
const owners=ref([])
const filteredShops = ref([])
const orderTypes = ref([
  { label: '线上订单', value: 0 },
  { label: '线上售后订单', value: 1 },
])

/* ================= 表单校验规则 ================= */
const formRules = computed(() => {
  if (props.mode === 'detail') return {}
  
  return {
    platform: [{ required: true, message: '请选择平台', trigger: 'change' }],
    transactionId: [{ required: true, message: '请输入流水号', trigger: 'change' }],
    shop: [{ required: true, message: '请选择店铺', trigger: 'change' }],
    warehouseId: [{ required: true, message: '请选择发货仓库', trigger: 'change' }],
    onlineOrderNumber: [{ required: true, message: '请输入店铺单号', trigger: 'blur' }],
    orderTime: [{ required: true, message: '请选择订单日期', trigger: 'change' }],
    shipToName: [{ required: true, message: '请输入收货人姓名', trigger: 'blur' }],
    shipToState:[{ required: true, message: '请输入州', trigger: 'blur' }],
    shipToCity: [{ required: true, message: '请输入城市', trigger: 'blur' }],
    shipToStreet: [{ required: true, message: '请输入地址1', trigger: 'blur' }],
    shipToZip: [{ required: true, message: '请输入邮编', trigger: 'blur' }],
    orderType: [{ required: true, message: '请选择订单类型', trigger: 'change' }],
  }
})

/* ================= SKU 搜索 ================= */
const products = ref([])
const total = ref(0)
const skuLoading = ref(false)
const querySKU = ref('')
const queryParams = ref({
  page: 1,
  rows: 10,
  filterRuleList: [],
})

const getSkuList = async () => {
  queryParams.value.filterRuleList = [
    { field: 'sku', op: 'contains', value: querySKU.value },
  ]
  const res = await codeAll.getCodeProductList(queryParams.value)
  products.value = res.data.rows
  total.value = res.data.total
}

/* ================= 加载字典数据 ================= */
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [pRes, sRes,wRes,oRes] = await Promise.all([
      loadDictData(codeAll.getCodePlatform, (data) =>
        data.map((item) => ({
          value: item.name,
          label: item.name,
          id: item.id,
        }))
      ),
      loadDictData(codeAll.getCodeShop, (data) =>
        data.map((item) => ({
          value: item.name,
          label: item.name,
          platform: item.platformId,
        }))
      ),
      loadDictData(codeAll.getCodeWarehouse, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.code,
      }))
    ),
     loadDictData(codeAll.getEnableOwnerList, (data) =>
      data.map((item) => ({
        value: item.id,
        label: item.code,
      }))
    ),
    ])
    platforms.value = pRes
    shops.value = sRes
    warehouses.value=wRes
    owners.value=oRes
    console.log('字典数据加载完成:', {
      平台: platforms.value.length,
      店铺: shops.value.length,
    })
  } catch (error) {
    console.error('加载失败:', error)
  }
}

/* ================= 平台切换处理 ================= */
const handlePlatformChange = (platform) => {
  if (!platform) {
    filteredShops.value = shops.value
    form.value.shop = ''
    return
  }

  const platformItem = platforms.value.find(p => p.value === platform)

  if (!platformItem) {
    filteredShops.value = []
    form.value.shop = ''
    return
  }

  const platformId = platformItem.id
  filteredShops.value = shops.value.filter(shop => shop.platform === platformId)

  if (form.value.shop && !filteredShops.value.find(s => s.value === form.value.shop)) {
    form.value.shop = ''
  }
}

/* ================= 初始化 ================= */
const initForm = async () => {
  detailLoading.value = true

  try {
    await loadDicts()

    if (props.mode === 'add') {
      form.value = {}
      orderEntrys.value = []
   //   if (owners.value && owners.value.length > 0) {
   // form.value.ownerId = owners.value[0].value
  //}
      return
    }

    const data = await apiorder.getModelById(props.formData.id)
    form.value = { ...data.data.oMSOrderDTO }
    orderEntrys.value = data.data.oMSOrderDTO.list || []
  } catch (error) {
    console.error('加载订单详情失败:', error)
    ElMessage.error('加载详情失败，请稍后重试')
  } finally {
    detailLoading.value = false
  }
}

/* ================= 弹窗控制 ================= */
watch(
  () => props.show,
  (v) => {
    dialogVisible.value = v
    if (v) nextTick(initForm)
  },
  { immediate: true }
)

const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

/* ================= 提交 ================= */
const submitForm = async () => {
  if (!formRef.value) return

  try {
    await formRef.value.validate()
  } catch (e) {
    ElMessage.error('请完善表单信息')
    return
  }

  if (!orderEntrys.value.length) {
    ElMessage.error('请至少添加一条商品')
    return
  }

  try {
    form.value.list = orderEntrys.value
    submitting.value = true

/*  form.value.owner=owners.value.find(
    (o)=>o.value==form.value.ownerId
  )?.label
*/
  form.value.warehouseName = warehouses.value.find(
    (w) => w.value === form.value.warehouseId
  )?.label


    let response
    if (props.mode === 'add' && apiorder.add) {
      response = await apiorder.add(form.value)
    } else if (props.mode === 'edit' && apiorder.edit) {
      response = await apiorder.edit(form.value)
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

/* ================= 订单明细事件 ================= */
function addEntryDetail() {
  orderEntrys.value.push({
    sku: null,
    qty: 1,
    unitPrice: 0,
    price: 0,
  })
}

const removeEntryDetail = (index) => {
  orderEntrys.value.splice(index, 1)
}

const handleQtyChange = (val, row) => {
  row.price = (val || 0) * (row.unitPrice || 0)
}

const handleUnitPriceChange = (val, row) => {
  row.price = (row.qty || 0) * (val || 0)
}

const handleSkuFilter = async (query, index) => {
  querySKU.value = query
  await getSkuList()
}

const handleSkuPagination = (pageData, index) => {
  queryParams.value.page = pageData.page
  queryParams.value.rows = pageData.limit
  getSkuList()
}

const handleSkuSelect = (skuData, row, index) => {
  if (skuData && skuData.id) {
    row.sku = skuData.sku
    row.productId = skuData.id
    row.unitPrice = skuData.unitPrice
    row.price = (row.qty || 1) * (skuData.unitPrice || 0)
    // 聚焦到数量列（如果需要）
    // focusTableColumn(tableRef, index, 'qty')
  }
}
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
}

.entry-table-wrapper {
  margin-top: 10px;
}

.entry-table-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.entry-table-title {
  font-weight: bold;
  font-size: 14px;
}
</style>