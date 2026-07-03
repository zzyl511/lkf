<template>
    <div>
        <el-dialog title="新增" v-model="open" width="700px" append-to-body>
            <el-form :model="form" :rules="rules" ref="expresszoneRef" label-width="120px">
                <el-row>
                    <el-form-item label="重量" prop="weight">
                        <el-input-number v-model="form.weight" :min="0" :controls="false"
                        placeholder="请输入重量" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone1" prop="zones1">
                            <el-input-number v-model="form.zones1" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone2" prop="zones2">
                            <el-input-number v-model="form.zones2" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone3" prop="zones3">
                            <el-input-number v-model="form.zones3" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone4" prop="zones4">
                            <el-input-number v-model="form.zones4" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone5" prop="zones5">
                            <el-input-number v-model="form.zones5" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone6" prop="zones6">
                            <el-input-number v-model="form.zones6" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Zone7" prop="zones7">
                            <el-input-number v-model="form.zones7" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="Zone8" prop="zones8">
                            <el-input-number v-model="form.zones8" :precision="2" :min="0" :controls="false"
                            placeholder="请输入" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-form-item label="快递服务类型" prop="expressServiceType">
                        <el-select v-model="form.expressServiceType" placeholder="请输入快递服务类型" clearable
                            style="width: 100px">
                            <el-option label="A" value="A"></el-option>
                            <el-option label="G" value="G"></el-option>
                            <el-option label="H" value="H"></el-option>
                        </el-select>
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="快递类型" prop="expressType">
                        <el-select
                            v-model="form.expressType"
                            placeholder="请选择快递类型"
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
                                placeholder="选择计费日期">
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
<script setup name="expresszoneAdd">
import { watch } from 'vue'
import codeAll from '@/api/code/code'

import expresszoneAll from "@/api/finance/expresszone"
const props = defineProps(['show'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)

const rules = ref({
    weight: [{ required: true, message: "重量不能为空", trigger: "blur" }],
    zones1: [{ required: true, message: "Zone1不能为空", trigger: "blur" }],
    zones2: [{ required: true, message: "Zone2不能为空", trigger: "blur" }],
    zones3: [{ required: true, message: "Zone3不能为空", trigger: "blur" }],
    zones4: [{ required: true, message: "Zone4不能为空", trigger: "blur" }],
    zones5: [{ required: true, message: "Zone5不能为空", trigger: "blur" }],
    zones6: [{ required: true, message: "Zone6不能为空", trigger: "blur" }],
    zones7: [{ required: true, message: "Zone7不能为空", trigger: "blur" }],
    zones8: [{ required: true, message: "Zone8不能为空", trigger: "blur" }],
    expressServiceType: [{ required: true, message: "快递服务类型不能为空", trigger: "blur" }],
    expressType: [{ required: true, message: "快递类型不能为空", trigger: "blur" }],
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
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
         proxy.$refs.expresszoneRef?.clearValidate();
            initForm();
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
        weight:'',
        zones1:'',
        zones2:'',
        zones3:'',
        zones4:'',
        zones5:'',
        zones6:'',
        zones7:'',
        zones8:'',
        expressServiceType:'',
        expressType:'',
        owner:'',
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
function submitForm() {
    proxy.$refs["expresszoneRef"].validate((valid) => {
        if (valid) {
            expresszoneAll.addExpressZone(form.value).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
