<template>
  <div>
    <el-dialog title="修改" v-model="open" width="1000px" append-to-body>
      <el-form
        :model="form"
        :rules="rules"
        ref="PenddingShipOrderRef"
        label-width="100px"
      >
        <el-row>
          <el-col :span="8">
            <el-form-item label="平台" prop="platform">
              <el-input
                v-model="form.platform"
                placeholder="请输入平台"
                readonly
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="店铺" prop="shop">
              <el-input v-model="form.shop" placeholder="请输入店铺" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="店铺单号" prop="onlineOrderNumber">
              <el-input
                v-model="form.onlineOrderNumber"
                placeholder="请输入店铺单号"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="订单流水号" prop="transactionId">
              <el-input
                v-model="form.transactionId"
                placeholder="请输入订单流水号"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="订单日期" prop="orderTime">
              <el-date-picker
                v-model="form.orderTime"
                type="date"
                placeholder="订单日期"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                style="width: 345px"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="国家" prop="countryCode">
              <el-input
                v-model="form.countryCode"
                placeholder="请输入国家"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="收货人姓名" prop="shipToName">
              <el-input
                v-model="form.shipToName"
                placeholder="请输入收货人姓名"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="州" prop="shipToState">
              <el-input v-model="form.shipToState" placeholder="请输入州" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="shipToCity">
              <el-input
                v-model="form.shipToCity"
                placeholder="请输入城市"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="地址1" prop="shipToStreet">
              <el-input
                v-model="form.shipToStreet"
                placeholder="请输入地址1"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="地址2" prop="shipToStreet2">
              <el-input
                v-model="form.shipToStreet2"
                placeholder="请输入地址2"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="电话" prop="shipToPhone">
              <el-input
                v-model="form.shipToPhone"
                placeholder="请输入电话"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="邮编" prop="shipToZip">
              <el-input
                v-model="form.shipToZip"
                placeholder="请输入邮编"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="金额" prop="amount">
              <el-input
                v-model="form.amount"
                placeholder="请输入金额"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="订单留言" prop="note">
              <el-input
                v-model="form.note"
                placeholder="请输入订单留言"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="快递号" prop="trackNo">
              <el-input
                v-model="form.trackNo"
                placeholder="请输入快递号"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="获取时间" prop="labelTime">
              <el-input
                v-model="form.labelTime"
                placeholder="请输入获取时间"
                disabled
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="转获取快递号时间" prop="printTime">
              <el-input
                v-model="form.printTime"
                placeholder="请输入转获取快递号时间"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="仓库发货时间" prop="wmsShipTime">
              <el-date-picker
                v-model="form.wmsShipTime"
                type="date"
                placeholder="请输入仓库发货时间"
                value-format="YYYY-MM-DD"
                format="YYYY-MM-DD"
                style="width: 345px"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="apiReturnId" prop="apiReturnId">
              <el-input
                v-model="form.apiReturnId"
                placeholder="请输入apiReturnId"
              />
            </el-form-item>
          </el-col>
          <el-col :span="8"> </el-col>
        </el-row>

        <el-row>
          <el-col :span="16">
            <el-form-item label="内部备注" prop="remark">
              <el-input v-model="form.remark" placeholder="内部备注" disabled />
            </el-form-item>
          </el-col>

          <el-col :span="8">
            <el-form-item label="订单类型" prop="orderType">
              <el-select
                v-model="form.orderType"
                placeholder="请选择订单类型"
                filterable
                default-first-option
                :reserve-keyword="false"
                disabled
              >
                <el-option
                  v-for="item in orderTypes"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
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
            <el-table-column label="SKU" key="sku" prop="sku" width="160px">
            </el-table-column>

            <el-table-column label="数量" key="qty" prop="qty">
            </el-table-column>
            <el-table-column label="单价" key="unitPrice" prop="unitPrice">
            </el-table-column>
            <el-table-column label="金额" key="price" prop="price">
            </el-table-column>
          </el-table>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
          <script setup name="orderEdit">
import { watch } from 'vue'
import mainApi from '@/api/main'

const props = defineProps(['show', 'editForm'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()

const products = ref([])

const total = ref(0)

const selectRefs = ref({})
const qtyRefs = ref({})

const orderTypes = ref([
  { name: '正常订单', id: 1 },
  { name: '售后订单', id: 2 },
])

const queryParams = ref({
  page: 1,
  rows: 10,
  sku: undefined,
  filterRuleList: undefined,
})
const filterRules = ref([])
const rules = ref({})

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      initForm()
      open.value = true

      console.log('editForm:', props.editForm)
      form.value = { ...props.editForm.oMSOrderDTO }

      orderEntrys.value = props.editForm.oMSOrderDTO.list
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

function initForm() {}

/** 提交按钮 */
function submitForm() {
  form.value.list = orderEntrys.value

  proxy.$refs['PenddingShipOrderRef'].validate((valid) => {
    if (valid) {
      mainApi.edit(form.value, 'PenddingShipOrder').then((response) => {
        proxy.$modal.msgSuccess('新增成功')
        open.value = false
        emits('getList')
      })
    }
  })
}

const querySKU = ref('')
</script>
          <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>