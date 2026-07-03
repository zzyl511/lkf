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
              {{ form.orderNo }}</el-form-item
            >
          </el-col>
          <el-col :span="8">
            <el-form-item label="名称" prop="name">
              {{ form.name }}</el-form-item
            >
          </el-col>
          <el-col :span="8">
            <el-form-item label="公司名称" prop="attentionName">
              {{ form.attentionName }}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="订单来源" prop="receiverID">
              {{ form.receiverID }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="仓库" prop="wareHouseAddressName">
              {{ form.wareHouseAddressName }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="国家" prop="country">
              {{ form.country }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="地址1" prop="addressLine1">
              {{ form.addressLine1 }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="地址2" prop="addressLine2">
              {{ form.addressLine2 }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="城市" prop="city">
              {{ form.city }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="洲" prop="state">
              {{ form.state }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="邮编" prop="zipCode">
              {{ form.zipCode }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="手机" prop="phone">
              {{ form.phone }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="邮箱" prop="email">
              {{ form.email }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="备注" prop="reference2">
              {{ form.reference2 }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="账户" prop="accountNo">
              {{ form.accountNo }}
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
            </el-table-column>
            <el-table-column prop="size" label="尺寸" width="250">
            </el-table-column>
            <el-table-column prop="weight" label="重量" width="80">
            </el-table-column>
            <el-table-column label="数量" key="qty" prop="qty">
            </el-table-column>
            <el-table-column
              label="快递号"
              key="trackingNumber"
              prop="trackingNumber"
            >
            </el-table-column>
          </el-table>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>
            <script setup name="orderEdit">
import { watch } from 'vue'

const props = defineProps(['show', 'formData'])
const { proxy } = getCurrentInstance()
const emit = defineEmits(['close', 'success'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()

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

const handleClose = () => {
  open.value = false
  emit('close')
}

function initForm() {}
</script>
            <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>