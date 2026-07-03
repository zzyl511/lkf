<template>
    <div>
        <el-dialog 
            :title="title || '详情'" 
            v-model="open" 
            width="700px" 
            append-to-body
            @close="handleClose"
        >
            <el-form :model="form" label-width="120px">
              <el-row>
                  <el-col :span="12">
                    <el-form-item label="追踪号">{{ form.trackNo || '-' }}</el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="处理类型">{{ getCltypeName(form.clType) }}</el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="提交人">{{ form.tjr || '-' }}</el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="单号">
                        <span>{{ form.orderId || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="商品信息">
                        <span>{{ form.allGoods || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="发货仓库">
                        <span>{{ form.wareHouse || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="收货人">
                        <span>{{ form.oShipToName || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新收货人">
                      <span>{{ form.nShipToName || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="省份/州">
                        <span>{{ form.oShipToState || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新省份/州">
                      <span>{{ form.nShipToState || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="城市">
                        <span>{{ form.oShipToCity || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新城市">
                      <span>{{ form.nShipToCity || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="地址1">
                        <span>{{ form.oShipToStreet || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新地址1" >
                      <span>{{ form.nShipToStreet || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="地址2">
                        <span>{{ form.oShipToStreet2 || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新地址2">
                      <span>{{ form.nShipToStreet2 || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="邮编">
                        <span>{{ form.oShipToZip || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新邮编">
                      <span>{{ form.nShipToZip || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="电话">
                        <span>{{ form.oShipToPhoneNum || '-' }}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新电话">
                      <span>{{ form.nShipToPhoneNum || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row style="margin-top: 20px">
                  <el-col :span="24">
                    <el-form-item label="处理备注">
                        <span>{{ form.clRemark || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row style="margin-top: 20px">
                  <el-col :span="24">
                    <el-form-item label="处理回复">
                        <span>{{ form.hfRemark || '-' }}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="handleClose">关 闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script setup name="excaseorderDetail">
import { ref, watch, nextTick } from 'vue'
import dayjs from 'dayjs'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'

// 异常处理接口模块
const apiExCaseOrder = createApiModule({
  controller: 'excaseorder',
})

// 父组件传入的弹窗参数
const props = defineProps({
  show: { type: Boolean, default: false },
  hidden: { type: Boolean, default: false },
  mode: { type: String, default: 'add' },
  formData: { type: Object, default: () => ({}) },
  title: { type: String, default: '详情' },
  rules: { type: Object, default: () => ({}) },
})

// 定义事件
const emit = defineEmits(['close', 'success'])

const open = ref(false)
const form = ref({})
const cltypes = ref([])

// 格式化时间
function formatTime(dateTimeStr) {
    if (!dateTimeStr) return '-'
    return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}

// 获取处理类型名称
function getCltypeName(cltype) {
    if (!cltype) return '-'
    const cltypename = cltypes.value.find(item => item.value === cltype)
    return cltypename ? cltypename.label : cltype
}

// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const cltypesData = await loadDictData(
      () => codeAll.getDicListByType('19'),
      (data) => {
        if (!Array.isArray(data)) return []
        return data.map((item) => ({
          value: item.value,
          label: item.name,
        }))
      }
    ).catch((error) => {
      console.error('加载处理类型数据失败:', error)
      return []
    })

    cltypes.value = cltypesData
    console.log('处理类型字典加载完成:', cltypes.value)

  } catch (error) {
    console.error('加载字典失败:', error)
  }
}

// 监听 show 变化
watch(
  () => props.show,
  (newVal) => {
    if (newVal) {
      initForm()
      open.value = true
    } else {
      open.value = false
    }
  },
  { immediate: true }
)

// 初始化表单数据
async function initForm() {
  await loadDicts()
  try {
    console.log('获取详情数据，ID:', props.formData.id)
    const response = await apiExCaseOrder.getModelById(props.formData.id)
    console.log('详情数据返回:', response)
    if (response?.data) {
      form.value = { ...response.data }
    } else {
      form.value = { ...props.formData }
    }
  } catch (error) {
    console.error('获取详情失败:', error)
    // 如果接口获取失败，使用传入的数据
    form.value = { ...props.formData }
  }
}

// 关闭弹窗
function handleClose() {
  open.value = false
  // 通知父组件关闭
  emit('close')
  // 重置表单数据
  nextTick(() => {
    form.value = {}
  })
}

// 暴露给父组件
defineExpose({
  open,
  form
})
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>