<template>
    <div>
        <el-dialog title="详情" v-model="dialogVisible"  width="700px" append-to-body @close="handleClose">
      <el-form
        ref="dynamicFormRef"
        :model="form"
        :rules="formRules"
        label-width="100px"
      >
              <el-row>
                  <el-col :span="12">
                    <el-form-item label="追踪号">{{ form.trackNo}}</el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="处理类型">{{ getCltypeName(form.clType) }}</el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="提交人">{{ form.tjr }}</el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="单号">
                        <span>{{ form.orderId}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="商品信息">
                        <span>{{ form.allGoods}}</span>
                    </el-form-item>
                  </el-col>
                  
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="发货仓库">
                        <span>{{ form.wareHouse}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="收货人">
                        <span>{{ form.oShipToName}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新收货人">
                      <span>{{ form.nShipToName}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="省份/州">
                        <span>{{ form.oShipToState}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新省份/州">
                      <span>{{ form.nShipToState}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="城市">
                        <span>{{ form.oShipToCity}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新城市">
                      <span>{{ form.nShipToCity}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="地址1">
                        <span>{{ form.oShipToStreet}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新地址1" >
                      <span>{{ form.nShipToStreet}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="地址2">
                        <span>{{ form.oShipToStreet2}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新地址2">
                      <span>{{ form.nShipToStreet2}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="邮编">
                        <span>{{ form.oShipToZip}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新邮编">
                      <span>{{ form.nShipToZip}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="电话">
                        <span>{{ form.oShipToPhoneNum}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新电话">
                      <span>{{ form.nShipToPhoneNum}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="12">
                    <el-form-item label="收货人">
                        <span>{{ form.oShipToName}}</span>
                    </el-form-item>
                  </el-col>
                  <el-col :span="12">
                    <el-form-item label="新收货人">
                      <span>{{ form.nShipToName}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
                  <el-col :span="24">
                    <el-form-item label="处理备注">
                        <span>{{ form.clRemark}}</span>
                    </el-form-item>
                  </el-col>
                </el-row>
                <el-row>
           <el-col :span="12">
            <el-form-item label="处理状态" prop="status">
              <el-select
                v-model="form.status"
                filterable
                placeholder="请选择处理状态"
                style="width: 100%"
              >
                <el-option
                  v-for="item in statusops"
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
                    <el-form-item label="处理回复" prop="hfRemark">
                      <el-input
                        v-model="form.hfRemark"
                        type="textarea"
                        placeholder="处理回复"
                        rows="2"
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
                  >确 定</el-button
                >
                <el-button @click="handleClose">取 消</el-button>
              </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="excaseorderDetail">
import { ref, defineEmits,  nextTick, watch, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage,  } from 'element-plus'
import codeAll from '@/api/code/code'
import { loadDictData } from '@/utils/dicthelper'
import { createApiModule } from '@/api/api-template'
import request from '@/utils/request'
// API 模块
const apiExCaseOrderFinish = createApiModule({
  controller: 'excaseorderfinish',
  customApis: {         
      save(data) {
          return request({
              url: '/ExCaseOrderFinish/Save',
              method: 'post',
              data: data
          })
          
      }
  }
})

// 提交按钮 loading 状态，防止用户连续点击造成重复提交。
const submitting = ref(false)
// 父组件传入的弹窗参数：是否显示、当前模式、新增/编辑数据、标题和额外校验规则。
const props = defineProps({
  // 控制弹窗显示隐藏，父组件改成 true 时本组件会初始化数据。
  show: { type: Boolean, default: false },
  // 当前弹窗模式：add 新增、edit 编辑、detail 详情。
  mode: { type: String, default: 'add' },
  // 编辑/详情时父组件传入的主表行数据，至少需要包含 id 用于查询完整明细。
  formData: { type: Object, default: () => ({}) },
  // 弹窗标题，直接显示到 el-dialog 上。
  title: {},
  // 父组件可追加的 el-form 校验规则，会合并到 formRules 中。
  rules: {},
})
// el-dialog 的本地显示状态，由 props.show 同步过来。
const dialogVisible = ref(false)
// 向父组件抛事件：关闭弹窗、保存成功、以及保留原来的 getSkuList 事件名。
const emit = defineEmits(['close', 'success'])
const form = ref({})
const cltypes = ref([])
const statusops = ref([])

function getCltypeName(cltype) {
    console.log('🔍 cltypes.value 当前值:', cltypes.value)
    const cltypename = cltypes.value.find(item => item.value === cltype)
    return cltypename ? cltypename.label : ''  // ✅ 改为 label
}

// 加载字典数据
const loadDicts = async () => {
  try {
    console.log('开始加载字典数据...')
    const [cltypesData,statusData] = await Promise.all([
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
      loadDictData(
        () => codeAll.getDicListByType('18'),
        (data) =>
          data.map((item) => ({
            value: item.value,
            label: item.name,
          }))
          .filter(item => {
            // 根据实际情况修改过滤条件
            return item.value == 30
          })
      ).catch((error) => {
        console.error('加载处理类型数据失败:', error)
        return []
      }),
    ])

    cltypes.value = cltypesData
    statusops.value = statusData
    console.log('处理类型字典加载完成:', statusops.value)

  } catch (error) {
    console.error('加载字典失败:', error)
  }
}
// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('close')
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
async function initForm() {
    await loadDicts()
    // 编辑或详情模式，使用传入的数据
    let data=await apiExCaseOrderFinish.getModelById(props.formData.id)
    form.value = { ...data.data }
}

// 提交表单
const submitForm = async () => {

  try {
    submitting.value = true
    
    // 准备提交数据
    const submitData = {
      ...form.value,
    }
     let response
    response = await apiExCaseOrderFinish.save(submitData)
 
    if (response.status === 'ok' || response.code === 0 || response.code === 200) {
      ElMessage.success(`操作成功`)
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
</script>
