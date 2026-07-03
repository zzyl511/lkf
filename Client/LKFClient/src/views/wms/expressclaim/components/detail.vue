<template>
  <div>
    <el-dialog 
      :title="title" 
      v-model="dialogVisible" 
      width="750px" 
      append-to-body
      :close-on-click-modal="false"
      @close="handleClose"
    >
      <el-form :model="form" label-width="150px">
        <el-tabs v-model="activeName" class="demo-tabs">
          <el-tab-pane label="基础信息" name="first">         
            <el-row>
              <el-col :span="24">
                <el-form-item label="日期">
                  <span>{{ formatDate(form.rq) }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="货主">
                  <span>{{ form.owner || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="跟踪号">
                  <span>{{ form.trackNo || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="索赔类型">
                  <span>{{ form.claimType || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="产品描述">
                  <span>{{ form.itemDescription || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="数量">
                  <span>{{ form.qty ?? '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="单价($)">
                  <span>{{ form.unitCost ?? '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="货币种类">
                  <span>{{ form.currencyType ?? '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="货品种类">
                  <span>{{ form.commodity ?? '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="运费($)">
                  <span>{{ form.shippingCost ?? '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="提交人">
                  <span>{{ form.tjr || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="KH编码">
                  <span>{{ form.khbm || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
          
          <el-tab-pane label="凭证上传" name="second">
            <!-- 凭证上传内容 -->
            <el-row>
              <el-col :span="24">
                <el-form-item label="凭证">
                  <span>暂无凭证</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
          
          <el-tab-pane label="破损类型" name="three">
            <el-row>
              <el-col :span="24">
                <el-form-item label="Type of Damage to Contents">
                  <span>{{ form.contents || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <el-form-item label="Type of Damage to Outer Packaging">
                  <span>{{ form.packaging || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <el-form-item label="Other (Damage to Outer Packaging)">
                  <span>{{ form.other || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <el-form-item label="Packaging Materials">
                  <span>{{ form.packagingMaterials || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>  
            <el-row>
              <el-col :span="24">
                <el-form-item label="Other (Packaging Materials)">
                  <span>{{ form.otherPackaging || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row> 
          </el-tab-pane>
          
          <el-tab-pane label="补充说明" name="four">  
            <el-row>
              <el-col :span="24">
                <el-form-item label="Additional Comments">
                  <span>{{ form.additionalComments || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Customer Reference Number">
                  <span>{{ form.customerReferenceNumber || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Part">
                  <span>{{ form.part || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Model">
                  <span>{{ form.model || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Manufacturer">
                  <span>{{ form.manufacturer || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Serial Number">
                  <span>{{ form.serialNumber || '-' }}</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleClose">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="detail">
import { ref, reactive, watch, nextTick, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import apiexpressclaim from '@/api/wms/expressclaim'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import dayjs from 'dayjs'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  mode: { type: String, default: 'detail' },
  id: { type: [Number, String], default: undefined },
})

const emit = defineEmits(['close', 'success'])

const dialogVisible = ref(false)
const activeName = ref('first')

// 表单数据
const form = reactive({
  id: undefined,
  rq: null,
  owner: '',
  trackNo: '',
  claimType: '',
  itemDescription: '',
  qty: null,
  unitCost: null,
  currencyType: '',
  commodity: '',
  shippingCost: null,
  tjr: '',
  khbm: '',
  contents: '',
  packaging: '',
  packagingMaterials: '',
  otherPackaging: '',
  other: '',
  customerReferenceNumber: '',
  part: '',
  model: '',
  manufacturer: '',
  serialNumber: '',
  additionalComments: '',
  status: '',
  createDateTime: '',
})


// 加载详情数据
const loadData = async () => {
  if (!props.id) {
    ElMessage.warning('缺少数据ID')
    return
  }
  
  try {
    const response = await apiexpressclaim.getModelById(props.id)
    const data = response?.data || response
    
    if (data) {
      Object.keys(form).forEach(key => {
        if (data[key] !== undefined) {
          form[key] = data[key]
        }
      })
      console.log('详情数据加载完成:', form)
    } else {
      ElMessage.warning('未找到相关数据')
    }
  } catch (error) {
    console.error('加载详情失败:', error)
    ElMessage.error('加载详情失败，请稍后重试')
  }
}

// 格式化日期
const formatDate = (date) => {
  if (!date) return '-'
  return dayjs(date).format('YYYY-MM-DD')
}

// 格式化日期时间
const formatDateTime = (dateTime) => {
  if (!dateTime) return '-'
  return dayjs(dateTime).format('YYYY-MM-DD HH:mm:ss')
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

// 监听弹窗显示
watch(
  () => props.open,
  async (newVal) => {
    dialogVisible.value = newVal
    if (newVal) {
      activeName.value = 'first'
      nextTick(() => {
        loadData()
      })
    }
  },
  { immediate: true }
)
</script>

<style scoped>
.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

:deep(.el-tabs__header) {
  margin-bottom: 20px;
}

:deep(.el-row) {
  margin-bottom: 10px;
}

:deep(.el-col) {
  padding: 0 10px;
}

:deep(.el-form-item) {
  margin-bottom: 18px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-form-item__content) {
  color: #303133;
  line-height: 32px;
  min-height: 32px;
}
</style>