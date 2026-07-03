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
            <el-form-item label="订单编号" prop="orderSn">
              {{ form.orderSn }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="父级订单编号" prop="parentOrderSn">
              {{ form.parentOrderSn }}</el-form-item
            >
          </el-col>
          <el-col :span="8">
            <el-form-item label="商品编号" prop="goodsId">
              {{ form.goodsId }}
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="SKU编号" prop="skuId">
              {{ form.skuId }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="SKU" prop="sku">
              <el-input v-model="form.sku" @change="skuChange(form)"></el-input>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="数量" prop="quantity">
              {{ form.quantity }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="客户产品名称" prop="goodsName">
              {{ form.goodsName }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item
              label="卖家的产品名称"
              label-width="110"
              prop="originalGoodsName"
            >
              {{ form.originalGoodsName }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="产品编号" prop="productId">
              {{ form.productId }}
            </el-form-item>
          </el-col>
        </el-row>

        <el-row>
          <el-col :span="8">
            <el-form-item label="产品SKU编号" prop="productSkuId">
              {{ form.productSkuId }}
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="洲" prop="regionName2">
              {{ form.regionName2 }}
            </el-form-item>
          </el-col>
          <el-col :span="8"> </el-col>
        </el-row>
        <el-row>
          <el-table
            :data="form.temuProductSizeViews"
            border
            id="exportTable"
            ref="exportTableref"
          >
            <el-table-column label="SKU" key="sku" prop="sku" width="300px">
              <template #default="scope">
                <el-input v-model="scope.row.sku"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="length" label="长" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.length"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="width" label="宽" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.width"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="height" label="高" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.height"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="weight" label="重量" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.weight"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="quantity" label="数量" width="80">
              <template #default="scope">
                <el-input v-model="scope.row.quantity"></el-input>
              </template>
            </el-table-column>
            <el-table-column prop="warehouseId" label="仓库" width="140">
              <template #default="scope">
                <el-select
                  v-model="scope.row.warehouseId"
                  placeholder="请选择仓库"
                  @change="warehouseChange(scope.row)"
                >
                  <el-option
                    v-for="item in temuWarehouses"
                    :key="item.warehouseId"
                    :label="item.warehouseName"
                    :value="item.warehouseId"
                  ></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="channelId" label="服务" width="140">
              <template #default="scope">
                <el-select
                  v-model="scope.row.channelId"
                  placeholder="请选择服务"
                >
                  <el-option
                    v-for="item in scope.row.temuShippingservices"
                    :key="item.channelId"
                    :label="
                      item.shippingCompanyName + '   ' + item.shipLogisticsType
                    "
                    :value="item.channelId"
                  ></el-option>
                </el-select>
              </template>
            </el-table-column>
            <el-table-column prop="weight" label="操作">
              <template #header> 操作 </template>
              <template #default="{ $index }">
                <el-button
                  type="danger"
                  @click="form.temuProductSizeViews.splice($index, 1)"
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
import temuOrderApi from '@/api/oms/temuOrder'

const props = defineProps(['show', 'formData'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])
const orderEntrys = ref([])

const open = ref(false)
const form = ref()

const temuWarehouses = ref([])

const queryTemuTokenID = ref(0)

const rules = ref({
  shipToName: [
    { required: true, message: '收货人姓名必须输入', trigger: 'blur' },
  ],
})

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      open.value = true
      console.log('formData:', props.formData)
      form.value = { ...props.formData }

      queryTemuTokenID.value = props.formData.temuTokenID
      console.log('queryTemuTokenID:', queryTemuTokenID.value)
      initForm()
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
  temuOrderApi
    .getshippinginfo(form.value.parentOrderSn, queryTemuTokenID.value)
    .then((response) => {
      form.value.regionName2 = response.data.shippinginfoView.regionName2
    })

  temuOrderApi.getWarehouses(queryTemuTokenID.value).then((response) => {
    temuWarehouses.value = response.data.temuWarehouseViews
  })
}

function warehouseChange(row) {
  row.temuTokenID = queryTemuTokenID.value
  temuOrderApi.getShippingservices(row).then((response) => {
    row.temuShippingservices = response.data.temuShippingservicesViews
  })
}

function skuChange(form) {
  temuOrderApi.getSkus(form.sku, form.quantity).then((response) => {
    console.log(form.value)

    response.data.temuProductSizes.forEach((item) => {
      item.orderSn = form.orderSn
    })
    form.temuProductSizeViews = response.data.temuProductSizes
    console.log(form.temuProductSizeViews)
  })
}

/** 提交按钮 */
function submitForm() {
  console.log('form.value::', form.value)
  console.log('warehouseId::', form.value.temuProductSizeViews)
  for (var i = 0; i < form.value.temuProductSizeViews.length; i++) {
    var item = form.value.temuProductSizeViews[i]
    item.warehouseName = temuWarehouses.value.find(
      (p) => p.warehouseId == item.warehouseId
    )?.warehouseName
  }

  var obj = { temuOrderInfos: form.value, temuTokenID: queryTemuTokenID.value }
  proxy.$refs['orderRef'].validate((valid) => {
    if (valid) {
      temuOrderApi.add(obj).then((response) => {
        proxy.$modal.msgSuccess('下单成功')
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
</script>
        <style lang="scss" scoped>
.custom-tree-node {
  display: flex;
  align-items: center;
}
</style>