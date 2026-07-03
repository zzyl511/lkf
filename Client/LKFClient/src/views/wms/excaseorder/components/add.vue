<template>
  <div>
    <el-dialog :title="title" v-model="dialogVisible" width="1000px" append-to-body   
      :close-on-click-modal="false" @close="handleClose">
      <el-form
        ref="dynamicFormRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
        :disabled="mode === 'detail'"
      >
      <el-row>
          <el-col :span="12">
            <el-form-item label="追踪号" prop="trackNo">
              <div style="display: flex; gap: 8px; width: 100%;">
                <el-input 
                  v-model="form.trackNo" 
                  placeholder="请输入追踪号" 
                  maxlength="30" 
                  style="flex: 1;"
                  @keyup.enter.prevent="searchByTrackNo"
                />
                <el-button 
                  type="primary" 
                  @click.prevent="searchByTrackNo"
                  :loading="searching"
                >
                  搜索
                </el-button>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
           <el-col :span="12">
            <el-form-item label="处理类型" prop="clType">
              <el-select
                v-model="form.clType"
                filterable
                placeholder="请选择处理类型"
                style="width: 100%"
              >
                <el-option
                  v-for="item in cltypes"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="提交人" prop="tjr">
              <el-input v-model="form.tjr" placeholder="请输入提交人"/>
            </el-form-item>
          </el-col>
         
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="单号" prop="orderId">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.orderId}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="发货仓库" prop="wareHouse">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.wareHouse}}</span>
              </div>
            </el-form-item>
          </el-col>
          
          
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="商品信息" prop="allGoods">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.allGoods}}</span>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="收货人" prop="oShipToName">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.oShipToName}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新收货人" prop="nShipToName">
              <el-input v-model="form.nShipToName" placeholder="请输入新收货人" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="省份/州" prop="oShipToState">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.oShipToState}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新省份/州" prop="nShipToState">
              <el-input v-model="form.nShipToState" placeholder="请输入新省份/州" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="城市" prop="oShipToCity">
              <div style="display: flex; align-items: center;">
                <span>{{ form.oShipToCity}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新城市" prop="nShipToCity">
              <el-input v-model="form.nShipToCity" placeholder="请输入新城市"  />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="地址1" prop="oShipToStreet">
              <div style="display: flex; align-items: center;">
                <span>{{ form.oShipToStreet}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新地址1" prop="nShipToStreet">
              <el-input v-model="form.nShipToStreet" placeholder="请输入新地址1"  />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="地址2" prop="oShipToStreet2">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.oShipToStreet2}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新地址2" prop="nShipToStreet2">
              <el-input v-model="form.nShipToStreet2" placeholder="请输入新地址2" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="邮编" prop="oShipToZip">
              <div style="display: flex; align-items: center; ">
                <span>{{ form.oShipToZip}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新邮编" prop="nShipToZip">
              <el-input v-model="form.nShipToZip" placeholder="请输入新邮编"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="电话" prop="oShipToPhoneNum">
              <div style="display: flex; align-items: center;">
                <span>{{ form.oShipToPhoneNum}}</span>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="新电话" prop="nShipToPhoneNum">
              <el-input v-model="form.nShipToPhoneNum" placeholder="请输入新电话" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="处理备注" prop="clRemark">
              <el-input
                v-model="form.clRemark"
                type="textarea"
                placeholder="处理备注"
                rows="2"
                :readonly="mode === 'detail'"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="处理回复" prop="hfRemark">
              <el-input
                v-if="hidden"
                v-model="form.hfRemark"
                type="textarea"
                placeholder="处理回复"
                rows="2"
                :readonly="mode === 'detail'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button
            type="primary"
            v-if="mode !== 'detail'"
            @click="submitForm"
            :loading="submitting"
          >确 定</el-button>
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="add">
import { ref, reactive, defineEmits, defineProps, nextTick, watch, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { getUserProfile } from "@/api/system/user"
import useUserStore from '@/store/modules/user'
import apiExCaseOrder from '@/api/wms/excaseorder'

const userStore = useUserStore()
const state = reactive({
  user: {},
  roleGroup: {},
  postGroup: {}
})


// 提交按钮 loading 状态
const submitting = ref(false)
// 搜索按钮 loading 状态
const searching = ref(false)

// 添加一个防抖标志，防止重复请求
const isSearching = ref(false)
// 父组件传入的参数
const props = defineProps({
  show: { type: Boolean, default: false },
  hidden: { type: Boolean, default: false },
  mode: { type: String, default: 'add' },
  formData: { type: Object, default: () => ({}) },
  title: { type: String, default: '' },
  rules: { type: Object, default: () => ({}) },
})

// 向父组件抛事件
const emit = defineEmits(['close', 'success'])

// el-dialog 的本地显示状态
const dialogVisible = ref(false)

// 主表单对象
const form = ref({
  trackNo: '',
  tjr: '',
  clType: '',
  orderId: '',
  clRemark: '',
})

// el-form 实例引用
const dynamicFormRef = ref(null)

// 处理类型下拉框数据
const cltypes = ref([])

// el-form 的校验规则
const formRules = computed(() => ({
  trackNo: [{ required: true, message: '追踪号不能为空', trigger: 'blur' }],
  clType: [{ required: true, message: '请选择处理类型', trigger: 'change' }],
  orderId: [{ required: true, message: '单号不能为空', trigger: 'change' }],
  ...props.rules
}))

// 获取用户信息
function getUser() {
  return getUserProfile(userStore.id).then(response => {
    state.user = response.data
    state.roleGroup = response.roleGroup
    state.postGroup = response.postGroup
  }).catch(err => {
    console.error('获取用户信息失败:', err)
  })
}

// 加载字典数据
const loadDicts = async () => {
  try {
    const [cltypesData] = await Promise.all([
      loadDictData(
        () => codeAll.getDicListByType('19'),
        (data) =>
          data.map((item) => ({
            value: item.value,
            label: item.name,
          }))
      ).catch((error) => {
        console.error('加载处理类型数据失败:', error)
        return []
      }),
    ])

    cltypes.value = cltypesData

  } catch (error) {
    console.error('加载字典失败:', error)
  }
}

// 根据追踪号搜索单号
const searchByTrackNo = async () => {
if (searching.value) {
    console.log('正在搜索中，跳过重复请求')
    return
  }
  const trackNo = form.value.trackNo?.trim()
  if (!trackNo) {
    ElMessage.warning('请输入追踪号')
    return
  }

  try {
    isSearching.value = true
    searching.value = true
    // 调用接口查询追踪号对应的单号
    // 请根据实际接口调整这里的调用方式
    const response = await codeAll.getByTrackNo(trackNo)

    if (response.status === 'ok') {
      let orderData = null
      console.log('数据:', response.data)
      orderData = response.data
      console.log('从数组取第一条数据:', orderData)
    
      if (orderData) {
        form.value.trackNo = orderData.trackNo
        form.value.orderId = orderData.orderId
        form.value.wareHouse = orderData.wareHouse
        form.value.allGoods = orderData.allGoods
        form.value.oShipToName = orderData.oShipToName
        form.value.oShipToState = orderData.oShipToState
        form.value.oShipToCity = orderData.oShipToCity
        form.value.oShipToStreet = orderData.oShipToStreet
        form.value.oShipToStreet2 = orderData.oShipToStreet2
        form.value.oShipToZip = orderData.oShipToZip
        form.value.oShipToPhoneNum = orderData.oShipToPhoneNum
      } else {
        ElMessage.warning('未找到该追踪号对应的数据')
        clearOrderFields()
        form.value.trackNo = orderData.trackNo

  
      }
    } else {
      clearOrderFields()
      form.value.trackNo = trackNo
      ElMessage.error(response.msg || '查询失败')
    }
  } catch (error) {
    clearOrderFields()
    form.value.trackNo = trackNo
  } finally {
    isSearching.value = false
    searching.value = false
  }
}
// 清空订单相关字段（保留追踪号）
const clearOrderFields = () => {
  form.value.orderId = ''
  form.value.wareHouse = ''
  form.value.allGoods = ''
  form.value.oShipToName = ''
  form.value.oShipToState = ''
  form.value.oShipToCity = ''
  form.value.oShipToStreet = ''
  form.value.oShipToStreet2 = ''
  form.value.oShipToZip = ''
  form.value.oShipToPhoneNum = ''
  // 注意：不清空追踪号
}

// 初始化表单
async function initForm() {
  await Promise.all([loadDicts(), getUser()])
  
  if (props.mode === 'add') {
    form.value = {
      trackNo: '',
      tjr: '',
      clType: '',
      orderId: '',
      clRemark: '',
    }
  } else if (props.mode === 'edit' || props.mode === 'detail') {
    // 编辑或详情模式，使用父组件传入的数据
    form.value = {
      ...props.formData,
      trackNo: props.formData?.trackNo || '',
      tjr: props.formData?.tjr|| '',
      clType: props.formData?.clType || '',
      orderId: props.formData?.orderId || '',
      clRemark: props.formData?.clRemark || '',
    }
  }
}

// 监听父组件的 show，控制弹窗显示
watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    dialogVisible.value = newVal
    if (newVal) {
      nextTick(() => {
        initForm()
        // 清除校验状态
        if (dynamicFormRef.value) {
          dynamicFormRef.value.clearValidate()
        }
      })
    }
  },
  { immediate: true }
)

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}

// 表单验证
const validateForm = () => {
  return new Promise((resolve) => {
    if (!dynamicFormRef.value) {
      console.error('【表单验证失败】dynamicFormRef 未获取到组件实例')
      resolve(false)
      return
    }
    
    dynamicFormRef.value.validate((valid) => {
      if (valid) {
        resolve(true)
      } else {
        resolve(false)
      }
    })
  })
}

// 提交表单
const submitForm = async () => {
  const isValid = await validateForm()
  if (!isValid) {
    return
  }
  
  try {
    submitting.value = true
    
    // 准备提交数据
    const submitData = {
      ...form.value,
    }
    
    let response
    if (props.mode === 'add') {
      response = await apiExCaseOrder.add(submitData)
    } else if (props.mode === 'edit') {
      response = await apiExCaseOrder.edit(submitData)
    } else {
      ElMessage.warning('未知的操作模式')
      return
    }
    
    if (response.status === 'ok' || response.code === 0 || response.code === 200) {
      ElMessage.success(`${props.mode === 'add' ? '新增' : '修改'}成功`)
      emit('success')
      handleClose()
    } else {
      ElMessage.error(response.msg || response.message || '操作失败')
    }
  } catch (error) {
    console.error('提交失败:', error)
    ElMessage.error(error.message || '提交失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

// 组件挂载时初始化
onMounted(() => {
  // 如果 show 为 true，初始化数据
  if (props.show) {
    initForm()
  }
})
</script>

<style scoped>
.sku-editor-cell {
  width: 100%;
}

.sku-edit-input {
  width: 100%;
}

:deep(.sku-edit-input .el-input__inner) {
  cursor: text;
  user-select: text;
}
</style>