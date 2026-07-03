<template>
    <div>
        <el-dialog title="新增" v-model="open" width="700px" append-to-body>
            <el-form :model="form" :rules="rules" ref="formulaRef" label-width="120px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="起始量" prop="qs">
                            <el-input-number v-model="form.qs" :precision="2" :min="0" :controls="false"
                            placeholder="请输入起始量" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="截止量" prop="jz">
                            <el-input-number v-model="form.jz" :precision="2" :min="0" :controls="false"
                            placeholder="请输入截止量" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="折扣率" prop="zkl">
                            <el-input-number v-model="form.zkl" :precision="3" :min="0" :controls="false"
                            placeholder="请输入折扣率" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="出库费" prop="ck">
                            <el-input-number v-model="form.ck" :precision="2" :min="0" :controls="false"
                            placeholder="请输入折扣率" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="货主" prop="owner">
                            <el-select
                                v-model="form.owner"
                                placeholder="请选择货主"
                                style="width: 230px"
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
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="仓库" prop="storeId">
                            <el-select
                                v-model="form.storeId"
                                placeholder="请选择仓库"
                                style="width: 230px"
                                filterable
                                default-first-option
                                :reserve-keyword="false"
                                clearable
                            >
                                <el-option label="请选择" :value="null" />
                                <template v-for="item in warehouseList" :key="item.id">
                                    <el-option
                                        v-if="item.id !== 0"
                                        :label="item.code"
                                        :value="item.id"
                                    />
                                </template>
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="快递服务类型" prop="expressServiceType">
                            <el-select
                                v-model="form.expressServiceType"
                                placeholder="请选择快递服务类型"
                                style="width: 230px"
                                filterable
                                default-first-option
                                :reserve-keyword="false"
                            >
                                <el-option
                                v-for="item in expressServiceTypeList"
                                :key="item.value"
                                :label="item.name"
                                :value="item.value"
                                />
                            </el-select>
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
<script setup name="formulaAdd">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import formulaAll from "@/api/wms/Formula"
const props = defineProps(['show', 'warehouseList'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)

const rules = ref({
    qs: [{ required: true, message: "起始量不能为空", trigger: "blur" }],
    jz: [{ required: true, message: "截止量不能为空", trigger: "blur" }],
    zkl: [{ required: true, message: "折扣率不能为空", trigger: "blur" }],
    ck: [{ required: true, message: "出库费不能为空", trigger: "blur" }],
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
    expressServiceType: [{ required: true, message: "快递服务类型不能为空", trigger: "blur" }],
})
const form = ref({})
const ownerOptions = ref([])
const expressServiceTypeList = ref([])
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.formulaRef?.clearValidate();
            initForm();
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)

function getOwnList() {
        codeAll.getEnableOwnerList().then(res => {
        ownerOptions.value = res.data
    })
}

function getExpressServiceTypeList(type) {
        codeAll.getDicListByType(type).then(res => {
                // 确保数据格式统一，包含 value 和 name
        expressServiceTypeList.value = res.data.map(item => ({
            value: item.code,
            name: item.name,
        }))
    })
}

function initForm() {
    form.value = {
        qs:'',
        jz: '',
        zkl: '',
        ck: '',
        ck: '',
        expressServiceType:'',
        storeId: '',
        owner: '',
        sort: '',
        memo: '',
        enable: true,
    }
    getOwnList();
    getExpressServiceTypeList(15);
}
function submitForm() {
    proxy.$refs["formulaRef"].validate((valid) => {
        if (valid) {
            // 处理仓库ID：如果没选或为空，则设为 0
            const submitData = { ...form.value };
            if (!submitData.storeId || submitData.storeId === '') {
                submitData.storeId = 0;
            }
            formulaAll.addFormula(submitData).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
