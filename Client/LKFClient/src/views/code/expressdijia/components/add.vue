<template>
    <div>
        <el-dialog title="新增" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="expressdijiaRef" label-width="80px">
                <el-row>
                    <el-form-item label="货主" prop="owner">
                        <el-select
                            v-model="form.owner"
                            placeholder="请选择货主"
                            style="width: 400px"
                            filterable
                            default-first-option
                            :reserve-keyword="false"
                        >
                            <el-option
                            v-for="item in ownerOptions"
                            :key="item.code"
                            :label="item.code"
                            :value="item.code"
                            />
                        </el-select>
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="金额" prop="amount">
                        <el-input-number v-model="form.amount" :precision="2"  :min="0" :controls="false"
                        placeholder="请输入数字" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="物流类型" prop="expressType">
                        <el-select
                            v-model="form.expressType"
                            placeholder="请选择物流类型"
                            style="width: 400px"
                            filterable
                            default-first-option
                            :reserve-keyword="false"
                        >
                            <el-option
                            v-for="item in expressTypeOptions"
                            :key="item.name"
                            :label="item.name"
                            :value="item.name"
                            />
                        </el-select>
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="账单类型" prop="tag">
                        <el-select
                            v-model="form.tag"
                            placeholder="请选择账单类型"
                            style="width: 400px"
                            filterable
                            default-first-option
                            :reserve-keyword="false"
                        >
                            <el-option
                            v-for="item in tagOptions"
                            :key="item.name"
                            :label="item.name"
                            :value="item.name"
                            />
                        </el-select>
                    </el-form-item>
                </el-row>

                <el-row>
                    <el-col :span="24">
                        <el-form-item label="计费日期" prop="countDate">
                            <el-date-picker
                                v-model="form.countDate"
                                type="date"
                                value-format="YYYY-MM-DD"
                                placeholder="选择日期">
                            </el-date-picker>
                        </el-form-item>
                    </el-col>
                </el-row>

                <el-row>
                    <el-col :span="24">
                        <el-form-item label="排序" prop="sort">
                            <el-input v-model="form.sort" placeholder="请输入排序" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="备注" prop="memo">
                            <el-input v-model="form.memo" type="textarea" placeholder="请输入内容"></el-input>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="有效无效">
                            <el-switch v-model="form.enable" size="large" />
                        </el-form-item>
                    </el-col>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="expressdijiaAdd">
import { watch } from 'vue'
import codeAll from '@/api/code/code'

import expressdijiaAll from "@/api/finance/expressdijia"
const props = defineProps(['show'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)

const rules = ref({
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
    amount: [{ required: true, message: "金额不能为空", trigger: "blur" }],
    expressType: [{ required: true, message: "物流类型不能为空", trigger: "blur" }],
    tag: [{ required: true, message: "账单类型不能为空", trigger: "blur" }],
    countDate: [{ required: true, message: "计费日期不能为空", trigger: "blur" }],
})
const form = ref({})
const ownerOptions = ref([])
const expressTypeOptions = ref([])
const tagOptions = ref([])
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
         proxy.$refs.banstateRef?.clearValidate();//清空表单rules
            initForm();
            ownerOptions.value = props.list
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true },
    { amount: ''}
)

function getOwnList() {
        codeAll.getEnableOwnerList().then(res => {
        ownerOptions.value = res.data
    })
}
function getExpressTypeList(type) {
        codeAll.getDicListByType(type).then(res => {
        expressTypeOptions.value = res.data
    })
}

function getTagList(type) {
        codeAll.getDicListByType(type).then(res => {
        tagOptions.value = res.data
    })
}


function initForm() {
    form.value = {
        owner:'',
        amount:'',
        expressType:'',
        tag:'',
        countDate:'',
        sort:'',
        memo: '',
        enable: true,
    }
    getOwnList();
    getExpressTypeList(11);
    getTagList(12);
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["expressdijiaRef"].validate((valid) => {
        if (valid) {
            expressdijiaAll.addExpressDijia(form.value).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}

const handleDecimalLimit = (value) => {
  // 允许清空
  if (value === '' || value === null || value === undefined) {
    form.amount = ''
    return
  }

  // 1. 只保留数字、小数点
  let newVal = value.toString().replace(/[^\d.]/g, '')
  
  // 2. 确保只有一个小数点
  const firstDotIndex = newVal.indexOf('.')
  if (firstDotIndex !== -1) {
    const beforeDot = newVal.slice(0, firstDotIndex + 1)
    const afterDot = newVal.slice(firstDotIndex + 1).replace(/\./g, '')
    newVal = beforeDot + afterDot
  }
  
  // 3. 限制小数点后最多4位
  const dotIndex = newVal.indexOf('.')
  if (dotIndex !== -1) {
    const decimalPart = newVal.slice(dotIndex + 1)
    if (decimalPart.length > 4) {
      newVal = newVal.slice(0, dotIndex + 5)
    }
  }
  
  // 4. 处理以0开头的整数（如 "012" -> "12"），但保留"0.xxx"
  if (!newVal.startsWith('0.')) {
    newVal = newVal.replace(/^0+/, '')
    if (newVal === '' || newVal === '.') newVal = '0'
  }
  
  // 5. 避免重复赋值导致光标跳跃
  if (form.amount !== newVal) {
    form.amount = newVal
  }
}
</script>
