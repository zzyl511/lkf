<template>
    <div>
        <el-dialog title="新增" v-model="open" width="700px" append-to-body>
            <el-form :model="form" :rules="rules" ref="locationRef" label-width="120px">
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="库位类型" prop="locType">
                            <el-select
                                v-model="form.locType"
                                placeholder="请选择库位类型"
                                style="width: 230px"
                                filterable
                                default-first-option
                                :reserve-keyword="false"
                            >
                                <el-option
                                v-for="item in locTypeOptions"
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
                        <el-form-item label="库位" prop="location">
                            <el-input v-model="form.location" placeholder="请输入库位" />
                        </el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="24">
                        <el-form-item label="仓库" prop="warehouseId">
                            <el-select
                                v-model="form.warehouseId"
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
<script setup name="locationAdd">
import { watch } from 'vue'
import codeAll from '@/api/code/code'
import locationAll from "@/api/wms/location"
const props = defineProps(['show', 'warehouseList'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const open = ref(false)

const rules = ref({
    locType: [{ required: true, message: "库位类型不能为空", trigger: "blur" }],
    location: [{ required: true, message: "库位不能为空", trigger: "blur" }],
    warehouseId: [{ required: true, message: "仓库不能为空", trigger: "blur" }],
})
const form = ref({})
const locTypeOptions = ref([])

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.locationRef?.clearValidate();
            initForm();
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)

function getLocTypesList(type) {
    codeAll.getDicListByType(type).then(res => {
        locTypeOptions.value = res.data
    })
}

function initForm() {
    form.value = {
        locType: '',
        location: '',
        warehouseId: '',
        sort: '',
        memo: '',
        enable: true,
    }
    getLocTypesList(16);
}
function submitForm() {
    proxy.$refs["locationRef"].validate((valid) => {
        if (valid) {
            locationAll.addLocation(form.value).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            });
        }
    });
}
</script>
