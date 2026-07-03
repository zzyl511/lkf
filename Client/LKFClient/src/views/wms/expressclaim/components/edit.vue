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
      <el-form ref="formRef" :model="form" :rules="rules" label-width="150px">
        <el-tabs v-model="activeName" class="demo-tabs">
          <el-tab-pane label="基础信息" name="first">         
            <el-row>
              <el-col :span="24">
                <el-form-item label="日期" prop="rq">
                  <el-date-picker
                    v-model="form.rq"
                    type="date"
                    placeholder="请选择日期"
                    style="width: 100%"
                    value-format="YYYY-MM-DD"
                  />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="货主" prop="owner">
                  <el-select
                    v-model="form.owner"
                    placeholder="请选择货主"
                    style="width: 100%"
                    filterable
                    default-first-option
                    :reserve-keyword="false"
                    disabled
                  >
                    <el-option
                      v-for="item in ownerOptions"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="跟踪号" prop="trackNo">
                  <el-input v-model="form.trackNo" placeholder="请输入跟踪号" maxlength="50" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="索赔类型" prop="claimType">
                  <el-select
                    v-model="form.claimType"
                    filterable
                    placeholder="请选择索赔类型"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in claimTypes"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="产品描述" prop="itemDescription">
                  <el-input v-model="form.itemDescription" type="textarea" rows="2" placeholder="请输入产品描述" maxlength="500" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="数量" prop="qty">
                  <el-input-number v-model="form.qty" :min="0" style="width: 100%" placeholder="请输入数量" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="单价($)" prop="unitCost">
                  <el-input-number v-model="form.unitCost" :precision="2" :min="0" style="width: 100%" placeholder="请输入单价" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="货币种类" prop="currencyType">
                  <el-select
                    v-model="form.currencyType"
                    filterable
                    placeholder="请选择货币种类"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in currencyTypes"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="货品种类" prop="commodity">
                  <el-select
                    v-model="form.commodity"
                    filterable
                    placeholder="请选择货品种类"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in commoditys"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="运费($)" prop="shippingCost">
                  <el-input-number v-model="form.shippingCost" :precision="2" :min="0" style="width: 100%" placeholder="请输入运费" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="提交人" prop="tjr">
                  <el-input v-model="form.tjr" placeholder="请输入提交人"/>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="KH编码" prop="khbm">
                  <el-input v-model="form.khbm" placeholder="请输入KH编码"/>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
          
          <el-tab-pane label="凭证上传" name="second">
            <!-- 凭证上传内容 -->
            <el-row>
              <el-col :span="24">
                <el-form-item label="凭证">
                  <span style="color: #909399;">暂无凭证</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
          
          <el-tab-pane label="破损类型" name="three">
            <el-row>
              <el-col :span="24">
                <el-form-item label="Type of Damage to Contents" prop="contents">
                  <el-select
                    v-model="form.contents"
                    filterable
                    placeholder="Enter Type of Damage to Contents"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in contentsops"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <el-form-item label="Type of Damage to Outer Packaging" prop="packaging">
                  <el-select
                    v-model="form.packaging"
                    filterable
                    placeholder="Enter Type of Damage to Outer Packaging"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in packagingops"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <el-form-item label="Other (Damage to Outer Packaging)" prop="other">
                  <el-input v-model="form.other" placeholder="请输入其他破损描述" maxlength="200" />
                </el-form-item>
              </el-col>
            </el-row>

            <el-row>
              <el-col :span="24">
                <el-form-item label="Packaging Materials" prop="packagingMaterials">
                  <el-select
                    v-model="form.packagingMaterials"
                    filterable
                    placeholder="Enter Packaging Materials"
                    style="width: 100%"
                  >
                    <el-option
                      v-for="item in packagingMaterialsops"
                      :key="item.value"
                      :label="item.label"
                      :value="item.value"
                    />
                  </el-select>
                </el-form-item>
              </el-col>
            </el-row>  
            <el-row>
              <el-col :span="24">
                <el-form-item label="Other (Packaging Materials)" prop="otherPackaging">
                  <el-input v-model="form.otherPackaging" placeholder="请输入其他包装材料" maxlength="200" />
                </el-form-item>
              </el-col>
            </el-row> 
          </el-tab-pane>
          
          <el-tab-pane label="补充说明" name="four">  
            <el-row>
              <el-col :span="24">
                <el-form-item label="Additional Comments" prop="additionalComments">
                  <el-input v-model="form.additionalComments" placeholder="Enter Additional Comments" maxlength="500" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Customer Reference Number" prop="customerReferenceNumber">
                  <el-input v-model="form.customerReferenceNumber" placeholder="Enter Customer Reference Number" maxlength="200" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Part" prop="part">
                  <el-input v-model="form.part" placeholder="Enter Part" maxlength="100" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Model" prop="model">
                  <el-input v-model="form.model" placeholder="Enter Model" maxlength="100" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Manufacturer" prop="manufacturer">
                  <el-input v-model="form.manufacturer" placeholder="Enter Manufacturer" maxlength="100" />
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="24">
                <el-form-item label="Serial Number" prop="serialNumber">
                  <el-input v-model="form.serialNumber" placeholder="Enter Serial Number" maxlength="100" />
                </el-form-item>
              </el-col>
            </el-row>
          </el-tab-pane>
        </el-tabs>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm" :loading="submitting">确定</el-button>
          <el-button @click="handleClose">取消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="edit">
import { ref, watch, nextTick, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import apiexpressclaim from '@/api/wms/expressclaim'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  mode: { type: String, default: 'edit' },
  id: { type: [Number, String], default: undefined },
})

const emit = defineEmits(['close', 'success'])

const dialogVisible = ref(false)
const formRef = ref(null)
const submitting = ref(false)
const activeName = ref('first')

// 字典数据
const ownerOptions = ref([])
const claimTypes = ref([])
const currencyTypes = ref([])
const commoditys = ref([])
const contentsops = ref([])
const packagingops = ref([])
const packagingMaterialsops = ref([])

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
})

// 校验规则
const rules = {
  rq: [{ required: true, message: '日期不能为空', trigger: 'blur' }],
  owner: [{ required: true, message: '货主不能为空', trigger: 'blur' }],
  trackNo: [{ required: true, message: '跟踪号不能为空', trigger: 'blur' }],
  claimType: [{ required: true, message: '索赔类型不能为空', trigger: 'change' }],
  currencyType: [{ required: true, message: '货币种类不能为空', trigger: 'change' }],
  commodity: [{ required: true, message: '货品种类不能为空', trigger: 'change' }],
}

// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载编辑页字典数据...')
    
    const [
      ownersData,
      claimTypesData,
      currencyTypesData,
      commoditysData,
      contentsopsData,
      packagingopsData,
      packagingMaterialsopsData
    ] = await Promise.all([
      // 货主列表
      loadDictData(
        () => codeAll.getEnableOwnerList(),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.code,
            label: item.code,
          }))
        }
      ).catch((error) => {
        console.error('加载货主字典失败:', error)
        return []
      }),

      // 索赔类型 (type=24)
      loadDictData(
        () => codeAll.getDicListByType('24'),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.name,
            label: item.name,
          }))
        }
      ).catch((error) => {
        console.error('加载索赔类型字典失败:', error)
        return []
      }),

      // 货币种类 (type=25)
      loadDictData(
        () => codeAll.getDicListByType('25'),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.name,
            label: item.name,
          }))
        }
      ).catch((error) => {
        console.error('加载货币种类字典失败:', error)
        return []
      }),

      // 货品种类 (type=26)
      loadDictData(
        () => codeAll.getDicListByType('26'),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.name,
            label: item.name,
          }))
        }
      ).catch((error) => {
        console.error('加载货品种类字典失败:', error)
        return []
      }),

      // 破损内容类型 (type=27)
      loadDictData(
        () => codeAll.getDicListByType('27'),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.name,
            label: item.name,
          }))
        }
      ).catch((error) => {
        console.error('加载破损内容类型字典失败:', error)
        return []
      }),

      // 外包装破损类型 (type=28)
      loadDictData(
        () => codeAll.getDicListByType('28'),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.name,
            label: item.name,
          }))
        }
      ).catch((error) => {
        console.error('加载外包装破损类型字典失败:', error)
        return []
      }),

      // 包装材料类型 (type=29)
      loadDictData(
        () => codeAll.getDicListByType('29'),
        (data) => {
          if (!Array.isArray(data)) return []
          return data.map((item) => ({
            value: item.name,
            label: item.name,
          }))
        }
      ).catch((error) => {
        console.error('加载包装材料类型字典失败:', error)
        return []
      }),
    ])

    ownerOptions.value = ownersData
    claimTypes.value = claimTypesData
    currencyTypes.value = currencyTypesData
    commoditys.value = commoditysData
    contentsops.value = contentsopsData
    packagingops.value = packagingopsData
    packagingMaterialsops.value = packagingMaterialsopsData

    console.log('编辑页字典加载完成')

  } catch (error) {
    console.error('加载字典失败:', error)
    ElMessage.error('加载字典数据失败，请刷新重试')
  }
}

// 加载数据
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
      console.log('编辑数据加载完成:', form)
    } else {
      ElMessage.warning('未找到相关数据')
    }
  } catch (error) {
    console.error('加载数据失败:', error)
    ElMessage.error('加载数据失败，请稍后重试')
  }
}

// 提交表单
const submitForm = async () => {
  if (!formRef.value) {
    ElMessage.warning('表单未初始化')
    return
  }
  
  try {
    await formRef.value.validate()
  } catch (error) {
    console.log('表单验证失败:', error)
    return
  }
  
  submitting.value = true
  try {
    const submitData = { ...form }
    submitData.id = props.id
    
    await apiexpressclaim.edit(submitData)
    ElMessage.success('修改成功')
    emit('success')
    handleClose()
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(error.message || '提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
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
      await loadDicts()
      nextTick(() => {
        loadData()
        if (formRef.value) {
          formRef.value.clearValidate()
        }
      })
    }
  },
  { immediate: true }
)

// 组件挂载时初始化
onMounted(() => {
  if (props.open && props.id) {
    loadDicts()
  }
})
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
</style>