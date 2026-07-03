<template>
  <div>
    <el-dialog
      title="修改"
      v-model="open"
      width="600px"
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form
        :model="form"
        :rules="rules"
        ref="OtherOrderRef"
        label-width="100px"
      >
        <el-row>
          <el-col>
            <el-form-item label="仓库" prop="warehouse">
              <el-select
                v-model="form.warehouse"
                placeholder="请选择仓库"
                filterable
                default-first-option
                :reserve-keyword="false"
              >
                <el-option
                  v-for="item in warehouses"
                  :key="item.id"
                  :label="item.code"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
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
        <script setup name="otherOrderEdit">
import { watch } from 'vue'
import otherOrderApi from '@/api/oms/otherOrder.js'
import codeAll from '@/api/code/code'
const props = defineProps(['show', 'editIds'])
const { proxy } = getCurrentInstance()
const emit = defineEmits(['getList'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()

const editIds = ref([])

const warehouses = ref([])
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
      console.log(props)
      editIds.value = props.editIds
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
  form.value = {
    warehouse: undefined,
  }
  codeAll.getCodeWarehouse().then((response) => {
    warehouses.value = response.data
  })
}

/** 提交按钮 */
function submitForm() {
  console.log('editIds', editIds.value)
  proxy.$refs['OtherOrderRef'].validate((valid) => {
    if (valid) {
      otherOrderApi
        .ChangeWarehouse(editIds.value, form.value.warehouse)
        .then((response) => {
          proxy.$modal.msgSuccess('修改成功')
          emit('getList')
          handleClose()
        })
    }
  })
}
const handleClose = () => {
  open.value = false
  emit('close')
}
</script>
        <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>