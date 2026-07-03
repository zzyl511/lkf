<template>
    <div>
        <el-dialog title="新增" v-model="open" width="700px" append-to-body>
            <el-form :model="form" :rules="rules" ref="stockrentRef" label-width="120px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="仓储周期" prop="name">
                            <el-select
                                v-model="form.name"
                                placeholder="请选择仓储周期"
                                style="width: 230px"
                                filterable
                                default-first-option
                                :reserve-keyword="false"
                            >
                                <el-option
                                v-for="item in nameOptions"
                                :key="item.name"
                                :label="item.name"
                                :value="item.name"
                                />
                            </el-select>
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="开始天数" prop="startDay">
                            <el-input-number v-model="form.startDay" :precision="0" :min="0" :controls="false"
                            placeholder="请输入开始天数" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="截止天数" prop="endDay">
                            <el-input-number v-model="form.endDay" :precision="0" :min="0" :controls="false"
                            placeholder="请输入截止天数" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="金额" prop="amount">
                            <el-input-number v-model="form.amount" :precision="2" :min="0" :controls="false"
                            placeholder="请输入金额" />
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
<script setup name="stockrentAdd">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import stockrentAll from "@/api/wms/stockrent"
const props = defineProps(['show', 'warehouseList'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)

const rules = ref({
    name: [{ required: true, message: "仓储周期不能为空", trigger: "blur" }],
    startDay: [{ required: true, message: "开始天数不能为空", trigger: "blur" }],
    endDay: [{ required: true, message: "截止天数不能为空", trigger: "blur" }],
    amount: [{ required: true, message: "金额不能为空", trigger: "blur" }],
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
})
const form = ref({})
const ownerOptions = ref([])
const nameOptions = ref([])
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.stockrentRef?.clearValidate();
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
function getChNameList(type) {
        codeAll.getDicListByType(type).then(res => {
        nameOptions.value = res.data
    })
}
function initForm() {
    form.value = {
        name:'',
        startDay: '',
        endDay: '',
        amount: '',
        storeId: '',
        owner: '',
        sort: '',
        memo: '',
        enable: true,
    }
    getOwnList();
    getChNameList(14);
}
function submitForm() {
    proxy.$refs["stockrentRef"].validate((valid) => {
        if (valid) {
            // 处理仓库ID：如果没选或为空，则设为 0
            const submitData = { ...form.value };
            if (!submitData.storeId || submitData.storeId === '') {
                submitData.storeId = 0;
            }
            stockrentAll.addStockRent(submitData).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
