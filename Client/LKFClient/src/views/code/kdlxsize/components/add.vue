<template>
    <div>
        <el-dialog title="新增" v-model="open" width="700px" append-to-body>
            <el-form :model="form" :rules="rules" ref="kdlxsizeRef" label-width="140px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="SkuX" prop="skuX">
                            <el-input-number v-model="form.skuX" :precision="2" :min="0" :controls="false"
                            placeholder="请输入SkuX" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="SkuY" prop="skuY">
                            <el-input-number v-model="form.skuY" :precision="2" :min="0" :controls="false"
                            placeholder="请输入SkuY" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Sku字体大小" prop="skuFontSize">
                            <el-input-number v-model="form.skuFontSize" :precision="2" :min="0" :controls="false"
                            placeholder="请输入Sku字体大小" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="批次时间X" prop="timesX">
                            <el-input-number v-model="form.timesX" :precision="2" :min="0" :controls="false"
                            placeholder="请输入批次时间X" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="批次时间Y" prop="timesY">
                            <el-input-number v-model="form.timesY" :precision="2" :min="0" :controls="false"
                            placeholder="请输入批次时间Y" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="批次时间字体大小" prop="timesFontSize">
                            <el-input-number v-model="form.timesFontSize" :precision="2" :min="0" :controls="false"
                            placeholder="请输入批次时间字体大小" />
                        </el-form-item>
                    </el-col>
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
                    <el-form-item label="打印类型" prop="dyType">
                        <el-select
                            v-model="form.dyType"
                            placeholder="请选择打印类型"
                            style="width: 400px"
                            filterable
                            default-first-option
                            :reserve-keyword="false"
                        >
                            <el-option
                            v-for="item in dyTypeOptions"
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
<script setup name="kdlxsizeAdd">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import kdlxsizeAll from "@/api/wms/kdlxsize"
const props = defineProps(['show'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)

const rules = ref({
    skuX: [{ required: true, message: "SkuX不能为空", trigger: "blur" }],
    skuY: [{ required: true, message: "SkuY不能为空", trigger: "blur" }],
    skuFontSize: [{ required: true, message: "SkuFontSize不能为空", trigger: "blur" }],
    timesX: [{ required: true, message: "TimesX不能为空", trigger: "blur" }],
    timesY: [{ required: true, message: "TimesY不能为空", trigger: "blur" }],
    timesFontSize: [{ required: true, message: "TimesFontSize不能为空", trigger: "blur" }],
    expressType: [{ required: true, message: "快递类型不能为空", trigger: "blur" }],
    dyType: [{ required: true, message: "打印类型不能为空", trigger: "blur" }],
    owner: [{ required: true, message: "货主不能为空", trigger: "blur" }],
})
const form = ref({})
const ownerOptions = ref([])
const expressTypeOptions = ref([])
const dyTypeOptions = ref([])
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.kdlxsizeRef?.clearValidate();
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
function getExpressTypeList(type) {
        codeAll.getDicListByType(type).then(res => {
        expressTypeOptions.value = res.data
    })
}
function getDyTypeList(type) {
        codeAll.getDicListByType(type).then(res => {
        dyTypeOptions.value = res.data
    })
}
function initForm() {
    form.value = {
        skuX: '',
        skuY: '',
        skuFontSize: '',
        timesX: '',
        timesY: '',
        timesFontSize: '',
        expressType: '',
        dyType: '',
        owner: '',
        sort: '',
        memo: '',
        enable: true,
    }
    getOwnList();
    getExpressTypeList(11);
    getDyTypeList(20);
}
function submitForm() {
    proxy.$refs["kdlxsizeRef"].validate((valid) => {
        if (valid) {
            kdlxsizeAll.addKdlxSize(form.value).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
