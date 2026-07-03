<template>
    <div>
        <el-dialog title="修改" v-model="open" width="700px" append-to-body>
            <el-form :model="form" :rules="rules" ref="pltsskRef" label-width="120px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="起始重量" prop="beginWeight">
                            <el-input-number v-model="form.beginWeight" :precision="2" :min="0" :controls="false"
                            placeholder="请输入起始重量" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="截止重量" prop="endWeight">
                            <el-input-number v-model="form.endWeight" :precision="2" :min="0" :controls="false"
                            placeholder="请输入截止重量" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="出库费" prop="price">
                            <el-input-number v-model="form.price" :precision="2" :min="0" :controls="false"
                            placeholder="请输入出库费" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="打托费" prop="dtf">
                            <el-input-number v-model="form.dtf" :precision="2" :min="0" :controls="false"
                            placeholder="请输入打托费" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="托贴费" prop="ttf">
                            <el-input-number v-model="form.ttf" :precision="2" :min="0" :controls="false"
                            placeholder="请输入托贴费" />
                        </el-form-item>
                    </el-col>
                    <el-col :span="12">
                        <el-form-item label="箱贴费" prop="xtf">
                            <el-input-number v-model="form.xtf" :precision="2" :min="0" :controls="false"
                            placeholder="请输入箱贴费" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="产品贴标费" prop="cptbf">
                            <el-input-number v-model="form.cptbf" :precision="2" :min="0" :controls="false"
                            placeholder="请输入产品贴标费" />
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
<script setup name="pltsskEdit">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import pltsskAll from "@/api/finance/pltssk"
const props = defineProps(['show','id', 'warehouseList'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const rules = ref({
    beginWeight: [{ required: true, message: "起始重量不能为空", trigger: "blur" }],
    endWeight: [{ required: true, message: "截止重量不能为空", trigger: "blur" }],
    price: [{ required: true, message: "出库费不能为空", trigger: "blur" }],
    dtf: [{ required: true, message: "打托费不能为空", trigger: "blur" }],
    ttf: [{ required: true, message: "托贴费不能为空", trigger: "blur" }],
    xtf: [{ required: true, message: "箱贴费不能为空", trigger: "blur" }],
    cptbf: [{ required: true, message: "产品贴标费不能为空", trigger: "blur" }],
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
})
const form = ref({})
const ownerOptions = ref([])
const warehouseList = ref([])

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.pltsskRef?.clearValidate();
            getOwnList();
            warehouseList.value = props.warehouseList;
            initForm();
            open.value = true
        } else {
            open.value = false
            proxy.$refs.pltsskRef?.resetFields();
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

function initForm() {
    pltsskAll.getPltsSk(props.id).then(rep => {
        form.value = rep.data;
        // 如果 storeId 为 0，将其置为 null 或 undefined，这样下拉框就不会选中任何值
        if (form.value.storeId === 0) {
            form.value.storeId = null;
        }
    })
}
function submitForm() {
    proxy.$refs["pltsskRef"].validate((valid) => {
        if (valid) {
            // 处理仓库ID：如果没选或为空，则设为 0
            const submitData = { ...form.value };
            if (!submitData.storeId || submitData.storeId === '') {
                submitData.storeId = 0;
            }
            pltsskAll.editPltsSk(submitData).then((response) => {
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
