<template>
  <div>
    <el-dialog
      title="修改"
      v-model="open"
      width="1000px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form :model="form" :rules="rules" ref="orderRef" label-width="100px">
        <el-row>
          <el-col :span="8">
            <el-form-item label="订单编号" prop="orderNo">
              <el-input v-model="form.orderNo" placeholder="请输入订单编号"
            /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入名称"
            /></el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="公司名称" prop="attentionName">
              <el-input
                v-model="form.attentionName"
                placeholder="请输入公司名称"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="订单来源" prop="receiverID">
              <el-input
                v-model="form.receiverID"
                placeholder="请输入订单来源"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库" prop="wareHouseAddressName">
              <el-input
                v-model="form.wareHouseAddressName"
                placeholder="请输入仓库"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="国家" prop="country">
              <el-input v-model="form.country" placeholder="请输入国家" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="地址1" prop="addressLine1">
              <el-input v-model="form.addressLine1" placeholder="请输入地址1" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="地址2" prop="addressLine2">
              <el-input v-model="form.addressLine2" placeholder="请输入地址2" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="city">
              <el-input v-model="form.city" placeholder="请输入城市" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="洲" prop="state">
              <el-input v-model="form.state" placeholder="请输入洲" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="邮编" prop="zipCode">
              <el-input v-model="form.zipCode" placeholder="请输入邮编" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="手机" prop="phone">
              <el-input v-model="form.phone" placeholder="请输入手机" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="邮箱" prop="email">
              <el-input v-model="form.email" placeholder="请输入邮箱" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备注" prop="reference2">
              <el-input v-model="form.reference2" placeholder="请输入备注" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="账户" prop="accountNo">
              <el-input v-model="form.accountNo" placeholder="请输入账户" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-table
            :data="orderEntrys"
            border
            id="exportTable"
            ref="exportTableref"
          >
            <el-table-column label="SKU" key="sku" prop="sku" width="300px">
              <template #default="scope">
                <el-select
                  v-model="scope.row.sku"
                  placeholder="SKU"
                  filterable
                  :ref="(el) => (selectRefs[scope.$index] = el)"
                  style="width: 230px"
                  :filter-method="filterMethod"
                >
                  <template #empty>
                    <el-table
                      max-height="300px"
                      :highlight-current-row="true"
                      @row-click="
                        (row, column, e) => rowClickOne(row, scope, e)
                      "
                      style="width: 700px; margin: 10px"
                      border
                      :data="products"
                    >
                      <el-table-column
                        label="SKU"
                        align="center"
                        key="sku"
                        prop="sku"
                        :show-overflow-tooltip="true"
                        width="400"
                      />
                      <el-table-column
                        label="单价"
                        align="center"
                        key="unitPrice"
                        prop="unitPrice"
                      >
                      </el-table-column>
                    </el-table>
                    <pagination
                      v-show="total > 0"
                      :total="total"
                      style="margin: 10px"
                      v-model:page="queryParams.page"
                      v-model:limit="queryParams.rows"
                      @pagination="getList"
                    /> </template></el-select
              ></template>
            </el-table-column>
            <el-table-column prop="size" label="尺寸" width="250">
            </el-table-column>
            <el-table-column prop="weight" label="重量" width="80">
            </el-table-column>
            <el-table-column label="数量" key="qty" prop="qty">
              <template #default="scope">
                <el-input-number
                  style="width: 110px"
                  :ref="(el) => (qtyRefs[scope.$index] = el)"
                  v-model="scope.row.qty"
                  controls-position="right"
                  placeholder="数量"
                  :controls="false"
                  align="right"
                />
              </template>
            </el-table-column>
            <el-table-column prop="weight" label="操作">
              <template #header>
                操作
                <el-button
                  @click="addOrderEntry"
                  :icon="Plus"
                  size="small"
                  style="height: 20px; width: 20px"
                  type="danger"
                />
              </template>
              <template #default="{ $index }">
                <el-button
                  type="danger"
                  @click="orderEntrys.splice($index, 1)"
                  style="margin-left: 5px"
                  >删除</el-button
                ></template
              >
            </el-table-column>
          </el-table>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
      <script setup name="orderEdit">
import { watch } from 'vue'
import mainApi from '@/api/main'

import { Plus } from '@element-plus/icons-vue'
import codeApi from '@/api/code/code'

const props = defineProps(['show', 'formData'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()

const products = ref([])

const total = ref(0)

const selectRefs = ref({})
const qtyRefs = ref({})

const querySKU = ref('')

const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})
const filterRules = ref([])
const rules = ref({
  shipToName: [
    { required: true, message: '收货人姓名必须输入', trigger: 'blur' },
  ],
  shipToStreet: [{ required: true, message: '地址1必须输入', trigger: 'blur' }],
  shipToZip: [{ required: true, message: '邮编必须输入', trigger: 'blur' }],
  onlineOrderNumber: [
    { required: true, message: '店铺单号必须输入', trigger: 'blur' },
  ],
  shipToCity: [{ required: true, message: '城市必须输入', trigger: 'blur' }],
  orderType: [{ required: true, message: '订单类型必须选择', trigger: 'blur' }],
})

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      initForm()
      open.value = true

      console.log('formData:', props.formData)
      form.value = { ...props.formData }
      orderEntrys.value = form.value.details
    } else {
      open.value = false
      if (proxy.$refs['orderRef'] != undefined) {
        proxy.$refs['orderRef'].resetFields()
      }
    }
  },
  { immediate: true },
  { deep: true }
)

function initForm() {
  getList()
}

function addOrderEntry() {
  var addOrderEntry = {
    id: 0,
    sku: '',
    size: '--',
    qty: 0,
    weight: '--',
  }
  orderEntrys.value.push(addOrderEntry)
}

/** 提交按钮 */
function submitForm() {
  form.value.details = orderEntrys.value
  console.log(form.value)
  proxy.$refs['orderRef'].validate((valid) => {
    if (valid) {
      mainApi.edit(form.value, 'HomeDepotOrder').then((response) => {
        proxy.$modal.msgSuccess('修改')
        open.value = false
        emits('getList')
      })
    }
  })
}

const handleClose = () => {
  open.value = false
  emits('close')
}

const filterMethod = (value) => {
  querySKU.value = value
  getList()
}

function getList() {
  filterRules.value = []
  filterRules.value.push({
    field: 'sku',
    op: 'contains',
    value: querySKU.value,
  })
  queryParams.value.filterRuleList = filterRules.value
  codeApi.getCodeProductList(queryParams.value).then((res) => {
    products.value = res.data.rows
    total.value = res.data.total
  })
}

async function rowClickOne(row, column, e) {
  column.row.productId = row.productId
  column.row.sku = row.sku
  column.row.unitPrice = row.unitPrice
  column.row.productId = row.id

  column.row.size =
    row.length + '(长) *' + row.width + '(宽)*' + row.height + '(高)英寸'
  column.row.weight = row.weight + '磅'

  const selectRef = selectRefs.value[column.$index]
  if (selectRef) {
    selectRef.blur()
    // 或: selectRef.handleClose();
  }
  await nextTick()
  const qtyRef = qtyRefs.value[column.$index]
  if (qtyRef) {
    console.log('找到对应的 select 组件:', selectRef)
    qtyRef.focus()
    // 或: selectRef.handleClose();
  }
}
</script>
      <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>