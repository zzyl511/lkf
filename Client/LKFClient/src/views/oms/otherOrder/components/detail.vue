<template>
  <div>
    <el-dialog title="修改" v-model="open" width="1000px" append-to-body>
      <el-form
        :model="form"
        :rules="rules"
        ref="OtherOrderRef"
        label-width="100px"
      >
        <el-row>
          <el-col :span="8">
            <el-form-item label="平台" prop="platform">
              <el-input
                v-model="form.platform"
                placeholder="请输入平台"
                disabled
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
            <el-form-item label="快递号" prop="trackNo">
              <el-input
                v-model="form.trackNo"
                placeholder="请输入快递号"
                disabled
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="16">
            <el-form-item label="内部备注" prop="remark">
              <el-input v-model="form.remark" placeholder="内部备注" disabled />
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
          <script setup name="preOrderDetail">
import { watch } from 'vue'
import { Plus } from '@element-plus/icons-vue'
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
</script>
          <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>