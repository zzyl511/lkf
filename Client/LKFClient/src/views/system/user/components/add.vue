<template>
  <div>
    <el-dialog title="新增" v-model="dialogVisible" width="600px" append-to-body
    :close-on-click-modal="false" @close="handleClose">
      <!-- 使用 DynamicFormGenerator 组件替代原有的 el-form -->
      <DynamicFormGenerator
        ref="dynamicFormRef"
        :form="form"
        :mode="mode"
        :fields="dynamicFields"
        :dicts="dynamicDicts"
        :rules="dynamicRules"
        label-width="100px"
        @field-change="handleDynamicFieldChange"

      >
        <!-- 备注字段通过默认插槽渲染 -->
        <el-row>
          <el-col :span="24">
            <el-form-item label="描述" prop="memo">
              <el-input
                v-model="form.memo"
                type="textarea"
                placeholder="请输入内容"
                rows="2"
                :readonly="mode === 'detail'"
              />
            </el-form-item>
          </el-col>
        </el-row>
      </DynamicFormGenerator>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="submitForm">确 定</el-button>
          <el-button @click="handleClose">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup name="userAdd">
import { watch, ref, computed, getCurrentInstance } from 'vue'
import codeAll from '@/api/code/code'
import userAll from "@/api/system/userapi"
import { ElMessage } from 'element-plus'
// 引入 DynamicFormGenerator 组件
import DynamicFormGenerator from '@/components/Generic/DynamicFormGenerator.vue'
const emit = defineEmits(['close', 'success'])
const props = defineProps(['show', 'list', 'codeOrgList', 'mode'])
const { proxy } = getCurrentInstance()
const dialogVisible = ref(false)
const form = ref({})
const ownerList = ref()
// DynamicFormGenerator 的引用
const dynamicFormRef = ref(null)
const loading = ref(false)

// 表单验证规则
const dynamicRules = computed(() => {
  if (props.mode === 'detail') return {}
  
  return {
    userName: [{ required: true, message: "用户名不能为空", trigger: "blur" }],
    trueName: [{ required: true, message: "真实姓名不能为空", trigger: "blur" }],
    password: [{ required: true, message: "用户密码不能为空", trigger: "blur" }],
    ownId: [{ required: true, message: "货主不能为空", trigger: "change" }]
  }
})

const getOwnList=async()=> {
  const res=await codeAll.getEnableOwnerList()
  const data=res.data.map((item) => ({
    value: item.id,
    label: item.code,
  }))
  ownerList.value=data
}

/* ================= Dict / Rules ================= */
const dynamicDicts = computed(() => ({
  owners: ownerList.value,
}))

// 字段配置
const dynamicFields = computed(() => 
[
      { label: '用户名', prop: 'userName', required: true,maxlength: 30},
      { 
        label: '用户密码', 
        prop: 'password', 
        component: 'input',
        type: 'password',
        required: true,
        maxlength: 20,
        props: {
          showPassword: true
        }
      },
   { 
        label: '真实姓名', 
        prop: 'trueName', 
        component: 'input',
        required: true,
        maxlength: 30
      },
      { 
        label: '手机号码', 
        prop: 'mobileNumber', 
        component: 'input',
        maxlength: 15
      },

      { label: '货主',  prop: 'ownId', required:true,component: 'select',dict:'owners' },
      { 
        label: '是否启用', 
        prop: 'enable', 
        component: 'switch',
        props: {
          size: 'large'
        }
      }
]
)

watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    dialogVisible.value = newVal
    if (newVal) {
      nextTick(() => {
        initForm()
      })
    }
  },
  { immediate: true, deep: true }
)

// 初始化表单
function initForm() {
  form.value = {
    orgId: '1',
    userName: '',
    password: '',
    trueName: '',
    ownId: '',
    owner: '',
    mobileNumber: '',
    memo: '',
    enable: true,
  }
  getOwnList();
  // 清除表单验证状态
  if (dynamicFormRef.value) {
    dynamicFormRef.value.clearValidate()
  }
}

// DynamicFormGenerator 字段变化事件处理
const handleDynamicFieldChange = (prop, value) => {
  console.log(`字段 ${prop} 值变为:`, value)
  // 可以根据需要处理特定字段的变化逻辑
}

// 提交表单验证
const validateForm = async () => {
  if (!dynamicFormRef.value) {
    console.error('dynamicFormRef 未获取到组件实例')
    return false
  }

  try {
    const valid = await dynamicFormRef.value.validate()
    if (!valid) {
      proxy.$modal.msgError('请完善表单信息')
      return false
    }
    return true
  } catch (error) {
    console.error('表单验证失败:', error)
    proxy.$modal.msgError('表单验证失败')
    return false
  }
}
// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
}
/** 提交按钮 */
async function submitForm() {
  const isValid = await validateForm()
  if (!isValid) {
    return
  }

  try {
    if (form.value.ownId != null && form.value.ownId != '') {
        form.value.owner = ownerList.value.filter(
            (e) => e.value == form.value.ownId
        )[0].label
    }
       const response = await userAll.add(form.value)
    if (response) {
      ElMessage.success(`${props.mode === 'add' ? '新增' : '修改'}成功`)
      emit('success')
      handleClose()
    }
  } catch (error) {
    console.error('提交失败:', error)
  } finally {
    loading.value = false
  }
}
</script>
