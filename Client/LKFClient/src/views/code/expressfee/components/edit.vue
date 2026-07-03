<template>
    <div>
        <el-dialog title="修改" v-model="open" width="600px" append-to-body>
            <el-form :model="form" :rules="rules" ref="expressfeeRef" label-width="100px">
                <el-row>
                        <el-form-item label="附加费" prop="chargeId">
                        <el-select
                            v-model="form.chargeId"
                            placeholder="请选择附加费"
                            style="width: 400px"
                            filterable
                            default-first-option
                            :reserve-keyword="false"
                        >
                            <el-option
                            v-for="item in chargeOptions"
                            :key="item.id"
                            :label="item.name"
                            :value="item.id"
                            />
                        </el-select>
                    </el-form-item>
                </el-row>
                <el-row v-if="false">
                    <el-form-item label="名称1" prop="chargeName">
                        <el-input v-model="form.chargeName" placeholder="请输入名称" style="width: 400px" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="名称" prop="name">
                        <el-input v-model="form.name" placeholder="请输入名称" style="width: 400px" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="费用" prop="fee">
                        <el-input-number v-model="form.fee" :precision="2"  :min="0" :controls="false"
                        placeholder="请输入数字" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="起始区" prop="startZone">
                        <el-input-number v-model="form.startZone" :min="0" :controls="false"
                        placeholder="请输入数字" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="结束区" prop="endZone">
                        <el-input-number v-model="form.endZone" :min="0" :controls="false"
                        placeholder="请输入数字" />
                    </el-form-item>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="是否折扣">
                            <el-switch v-model="form.isDiscount" size="large" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row v-if="form.isDiscount">
                    <el-form-item label="折扣" prop="discount">
                        <el-input-number v-model="form.discount" :precision="4"  :min="0" :controls="false"
                        placeholder="请输入折扣" />
                    </el-form-item>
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
<script setup name="expressfeeEdit">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import expressfeeAll from "@/api/finance/expressfee"
const props = defineProps(['show','id'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)
const rules = ref({
    chargeId: [{ required: true, message: "附加费不能为空", trigger: "blur" }],
    name: [{ required: true, message: "名称不能为空", trigger: "blur" }],
    fee: [{ required: true, message: "费用不能为空", trigger: "blur" }],
    startZone: [{ required: true, message: "起始区不能为空", trigger: "blur" }],
    endZone: [{ required: true, message: "结束区不能为空", trigger: "blur" }],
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
const chargeOptions= ref([])

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.expressfeeRef?.clearValidate();//清空表单rules
            getOwnList();
            getExpressTypeList(11);
            getTagList(12);
            getChargeList() ;
            initForm();
            open.value = true
        } else {
            open.value = false
               proxy.$refs.expressfeeRef?.resetFields();//清空表单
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
function getChargeList() {
        codeAll.getChargesList().then(res => {
        chargeOptions.value = res.data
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
    expressfeeAll.getExpressFee(props.id).then(rep=>{
        form.value=rep.data;
    })
}
/** 提交按钮 */
function submitForm() {
    proxy.$refs["expressfeeRef"].validate((valid) => {
        if (valid) {
            if (form.value.isDiscount == false) {
                form.value.discount = 1;
            }
            expressfeeAll.editExpressFee(form.value).then((response) => {
                proxy.$modal.msgSuccess("修改成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
