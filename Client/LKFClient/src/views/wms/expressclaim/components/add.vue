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
                    :disabled="isOwnerRole"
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
            <div class="upload-file">
              <!-- 上传按钮 -->
              <div class="upload-btn-wrapper">
                <el-button type="primary" @click="triggerFileInput" :disabled="disabled">
                  选取文件
                </el-button>
                <input
                  ref="fileInputRef"
                  type="file"
                  multiple
                  :accept="acceptTypes"
                  style="display: none"
                  @change="handleFileSelect"
                  :disabled="disabled"
                />
                <span style="margin-left: 10px; color: #909399; font-size: 12px;">
                  支持格式：{{ fileType.join('/') }}
                </span>
              </div>
              
              <!-- 上传提示 -->
              <div class="el-upload__tip" v-if="showTip && !disabled">
                请上传
                <template v-if="fileSize"> 大小不超过 <b style="color: #f56c6c">{{ fileSize }}MB</b> </template>
                <template v-if="fileType"> 格式为 <b style="color: #f56c6c">{{ fileType.join("/") }}</b> </template>
                的文件
              </div>
              
              <!-- 文件列表 -->
              <div class="upload-file-list">
                <div 
                  v-for="(file, index) in fileList" 
                  :key="file.uid || index"
                  class="upload-file-item"
                >
                  <div class="file-info">
                    <el-icon><Document /></el-icon>
                    <span class="file-name">{{ file.name }}</span>
                    <span class="file-size">{{ formatFileSize(file.size) }}</span>
                  </div>
                  <div class="file-actions">
                    <el-button 
                      type="danger" 
                      link 
                      @click="handleDelete(index)" 
                      v-if="!disabled"
                    >
                      删除
                    </el-button>
                  </div>
                </div>
              </div>
              
              <!-- 空状态 -->
              <div v-if="fileList.length === 0" class="upload-empty">
                <el-empty description="暂无上传文件" :image-size="80" />
              </div>
            </div>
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

<script setup name="add">
import { ref, watch, getCurrentInstance, nextTick, computed, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Document } from '@element-plus/icons-vue'
import apiexpressclaim from '@/api/wms/expressclaim'
import { getUserProfile } from "@/api/system/user"
import useUserStore from '@/store/modules/user'
import { loadDictData } from '@/utils/dicthelper'
import codeAll from '@/api/code/code'
import { getToken } from "@/utils/auth"

const userStore = useUserStore()
const { proxy } = getCurrentInstance()

const state = reactive({
  user: {},
  roleGroup: {},
  postGroup: {}
})

// 表单数据
const form = ref({
  rq: '',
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
  additionalComments: '',
  customerReferenceNumber: '',
  part: '',
  model: '',
  manufacturer: '',
  serialNumber: ''
})

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: '' },
  mode: { type: String, default: 'add' },
  id: { type: [Number, String], default: undefined },
  modelValue: { type: [String, Object, Array], default: '' },
  // 数量限制
  limit: { type: Number, default: 5 },
  // 大小限制(MB)
  fileSize: { type: Number, default: 5 },
  // 文件类型
  fileType: { type: Array, default: () => ["jpg", "png", "pdf", "exe", "zip", "rar"] },
  // 是否显示提示
  isShowTip: { type: Boolean, default: true },
  // 禁用组件
  disabled: { type: Boolean, default: false }
})

const emit = defineEmits(['close', 'success', 'update:modelValue'])

const dialogVisible = ref(false)
const formRef = ref(null)
const submitting = ref(false)
const activeName = ref('first')
const ownerOptions = ref([])
const claimTypes = ref([])
const currencyTypes = ref([])
const commoditys = ref([])
const contentsops = ref([])
const packagingops = ref([])
const packagingMaterialsops = ref([])

// ============ 文件上传相关 ============
const fileInputRef = ref(null)
const fileList = ref([])

// 计算接受的文件类型
const acceptTypes = computed(() => {
  return props.fileType.map(type => `.${type}`).join(',')
})

const showTip = computed(() => props.isShowTip && (props.fileType || props.fileSize))

// 判断是否为货主角色
const isOwnerRole = computed(() => {
  console.log('当前用户 roleName:', state.user.roleName)
  return state.user.roleName === '货主'
})

const rules = {
  rq: [{ required: true, message: '日期不能为空', trigger: 'blur' }],
  owner: [{ required: true, message: '货主不能为空', trigger: 'blur' }],
  trackNo: [{ required: true, message: '跟踪号不能为空', trigger: 'blur' }],
  claimType: [{ required: true, message: '索赔类型不能为空', trigger: 'change' }],
  currencyType: [{ required: true, message: '货币种类不能为空', trigger: 'change' }],
  commodity: [{ required: true, message: '货品种类不能为空', trigger: 'change' }],
}

// 获取用户信息
function getUser() {
  return getUserProfile(userStore.id).then(response => {
    state.user = response.data
    state.roleGroup = response.roleGroup
    state.postGroup = response.postGroup
    console.log('用户信息:', state.user)
  }).catch(err => {
    console.error('获取用户信息失败:', err)
  })
}

// 初始化表单
async function initForm() {
  activeName.value = 'first'
  
  await Promise.all([getUser(), loadDicts()])
  
  const now = new Date()
  const year = now.getFullYear()
  const month = String(now.getMonth() + 1).padStart(2, '0')
  const day = String(now.getDate()).padStart(2, '0')
  const today = `${year}-${month}-${day}`
  
  form.value = {
    rq: today,
    owner: state.user.owner || '',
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
    additionalComments: '',
    customerReferenceNumber: '',
    part: '',
    model: '',
    manufacturer: '',
    serialNumber: ''
  }
  
  // 清空文件列表
  fileList.value = []
  
  console.log('表单初始化完成:', form.value)
}

// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    
    const [
      ownersData,
      claimTypesData,
      currencyTypesData,
      commoditysData,
      contentsopsData,
      packagingopsData,
      packagingMaterialsopsData
    ] = await Promise.all([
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

    console.log('所有字典加载完成')

  } catch (error) {
    console.error('加载字典失败:', error)
    ElMessage.error('加载字典数据失败，请刷新重试')
  }
}

// ============ 文件上传相关方法 ============

// 触发文件选择
function triggerFileInput() {
  if (props.disabled) return
  if (fileList.value.length >= props.limit) {
    proxy.$modal.msgError(`上传文件数量不能超过 ${props.limit} 个!`)
    return
  }
  if (fileInputRef.value) {
    fileInputRef.value.click()
  }
}

// 处理文件选择
function handleFileSelect(event) {
  const files = event.target.files
  if (!files || files.length === 0) return
  
  const remainingSlots = props.limit - fileList.value.length
  if (files.length > remainingSlots) {
    proxy.$modal.msgError(`最多只能上传 ${props.limit} 个文件，还能上传 ${remainingSlots} 个`)
    event.target.value = ''
    return
  }
  
  let hasError = false
  
  for (let i = 0; i < files.length; i++) {
    const file = files[i]
    
    // 校检文件类型
    if (props.fileType.length) {
      const fileName = file.name.split('.')
      const fileExt = fileName[fileName.length - 1].toLowerCase()
      const isTypeOk = props.fileType.some(type => type.toLowerCase() === fileExt)
      if (!isTypeOk) {
        proxy.$modal.msgError(`文件 "${file.name}" 格式不正确，请上传 ${props.fileType.join("/")} 格式文件!`)
        hasError = true
        continue
      }
    }
    
    // 校检文件名是否包含特殊字符
    if (file.name.includes(',')) {
      proxy.$modal.msgError(`文件 "${file.name}" 文件名不正确，不能包含英文逗号!`)
      hasError = true
      continue
    }
    
    // 校检文件大小
    if (props.fileSize) {
      const isLt = file.size / 1024 / 1024 < props.fileSize
      if (!isLt) {
        proxy.$modal.msgError(`文件 "${file.name}" 大小超过 ${props.fileSize} MB!`)
        hasError = true
        continue
      }
    }
    
    // 检查是否已存在同名文件
    const exists = fileList.value.some(f => f.name === file.name)
    if (exists) {
      proxy.$modal.msgError(`文件 "${file.name}" 已存在，请勿重复上传!`)
      hasError = true
      continue
    }
    
    // 添加到文件列表
    fileList.value.push({
      uid: Date.now() + i,
      name: file.name,
      size: file.size,
      type: file.type,
      raw: file,
      url: URL.createObjectURL(file)
    })
  }
  
  if (!hasError && fileList.value.length > 0) {
    emit("update:modelValue", listToString(fileList.value))
    ElMessage.success(`成功选择 ${fileList.value.length} 个文件`)
  }
  
  event.target.value = ''
}

// 删除文件
function handleDelete(index) {
  const file = fileList.value[index]
  if (file.url && file.url.startsWith('blob:')) {
    URL.revokeObjectURL(file.url)
  }
  fileList.value.splice(index, 1)
  emit("update:modelValue", listToString(fileList.value))
}

// 格式化文件大小
function formatFileSize(size) {
  if (size < 1024) {
    return size + ' B'
  } else if (size < 1024 * 1024) {
    return (size / 1024).toFixed(2) + ' KB'
  } else {
    return (size / 1024 / 1024).toFixed(2) + ' MB'
  }
}

// 对象转成指定字符串分隔
function listToString(list, separator) {
  let strs = ""
  separator = separator || ","
  for (let i in list) {
    if (list[i].name) {
      strs += list[i].name + separator
    }
  }
  return strs !== '' ? strs.substr(0, strs.length - 1) : ''
}

// ============ 提交表单（包含文件上传） ============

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
  
      // ============ 关键：字段名映射（前端小写 -> 后端大写） ============
    // 后端 WMSExpressClaimAddModel 的字段名是首字母大写的
    const fieldMapping = {
      rq: 'Rq',
      owner: 'Owner',
      trackNo: 'TrackNo',
      claimType: 'ClaimType',
      itemDescription: 'ItemDescription',
      qty: 'Qty',
      unitCost: 'UnitCost',
      currencyType: 'CurrencyType',
      commodity: 'Commodity',
      shippingCost: 'ShippingCost',
      tjr: 'Tjr',
      khbm: 'Khbm',
      contents: 'Contents',
      packaging: 'Packaging',
      packagingMaterials: 'PackagingMaterials',
      otherPackaging: 'OtherPackaging',
      other: 'Other',
      additionalComments: 'AdditionalComments',
      customerReferenceNumber: 'CustomerReferenceNumber',
      part: 'Part',
      model: 'Model',
      manufacturer: 'Manufacturer',
      serialNumber: 'SerialNumber'
    }

  submitting.value = true
  try {
    // 创建 FormData 对象
    const formData = new FormData()
    
    // 添加表单数据
    const formDataObj = { ...form.value }
    console.log('表单1:', form.value)

      // 添加普通字段
  Object.keys(form.value).forEach((key) => {
    console.log('key:', key)
    console.log('keydata:', form.value[key])
    if(key=="trackNo"){
  //  if (key !== 'files' && key !== 'list') {
   //   formData.append(fieldMapping[key], form.value[key])
   formData.append(key, form.value[key])
    }
  })

/*     Object.keys(formDataObj).forEach(key => {
      if (formDataObj[key] !== null && formDataObj[key] !== undefined) {
        formData.append(key, formDataObj[key])
      }
    }) */
   
      console.log('表单2:', formData)
    // 添加文件
    if (fileList.value.length > 0) {
/*       // 添加文件列表（用逗号分隔的文件名）
      const fileNames = fileList.value.map(f => f.name).join(',')
      formData.append('attachments', fileNames) */
      
      // 添加每个文件
      fileList.value.forEach((file, index) => {
        if (file.raw) {
          formData.append(`files`, file.raw)
        }
      })
    }
    
    // 根据模式调用不同的接口
    let response
       console.log('表单3:', formData)
    if (props.mode === 'edit' && props.id) {
      formData.append('id', props.id)
      response = await apiexpressclaim.edit(formData)
      ElMessage.success('修改成功')
    } else {
      response = await apiexpressclaim.addWithFile(formData)
      ElMessage.success('新增成功')
    }
    
    emit('success', response)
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
  // 释放所有 blob URL
  fileList.value.forEach(file => {
    if (file.url && file.url.startsWith('blob:')) {
      URL.revokeObjectURL(file.url)
    }
  })
  fileList.value = []
  emit('close')
}

// 监听弹窗显示
watch(
  () => props.open,
  (newVal) => {
    dialogVisible.value = newVal
    if (newVal) {
      nextTick(() => {
        initForm()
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
  if (props.open && props.mode === 'edit' && props.id) {
    initForm()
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

.upload-file {
  padding: 10px 0;
}

.upload-btn-wrapper {
  display: flex;
  align-items: center;
  margin-bottom: 10px;
}

.upload-file .el-upload__tip {
  margin-top: 8px;
  font-size: 12px;
  color: #909399;
}

.upload-file .el-upload__tip b {
  color: #f56c6c;
}

.upload-file-list {
  margin-top: 15px;
}

.upload-file-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 15px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  margin-bottom: 8px;
  background-color: #fafafa;
  transition: all 0.2s;
}

.upload-file-item:hover {
  background-color: #f0f2f5;
}

.file-info {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 10px;
}

.file-info .el-icon {
  font-size: 20px;
  color: #409EFF;
}

.file-info .file-name {
  color: #303133;
  font-size: 14px;
}

.file-info .file-size {
  color: #909399;
  font-size: 12px;
}

.file-actions {
  display: flex;
  gap: 8px;
}

.upload-empty {
  margin-top: 20px;
}

:deep(.el-empty__description) {
  font-size: 13px;
}
</style>