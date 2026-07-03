<template>
    <div>
        <el-dialog title="详情" v-model="open" width="700px" append-to-body>
            <el-form :model="form" label-width="120px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="起始量">{{ form.qs }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="截止量">{{ form.jz }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="折扣率">{{ form.zkl }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="出库费">{{ form.ck }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="货主">{{ form.owner }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="仓库">{{ getWarehouseName(form.storeId) }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="快递服务类型">{{ getExpressServiceTypeName(form.expressServiceType) }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-form-item label="排序">{{ form.sort }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="备注">{{ form.memo }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="是否启用">
                        <el-tag type="success" v-if="form.enable === true">有效</el-tag>
                        <el-tag type="danger" v-else>无效</el-tag>
                    </el-form-item>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="open = false">关 闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="formulaDetail">
import { watch } from 'vue'
import dayjs from 'dayjs'
const props = defineProps(['show', 'editForm', 'warehouseList', 'expressServiceTypeList'])
const open = ref(false)
const form = ref({})
const warehouseList = ref([])
const expressServiceTypeList = ref([])

function formatTime(dateTimeStr) {
    return dayjs(dateTimeStr).format('YYYY-MM-DD HH:mm:ss')
}
function getWarehouseName(storeId) {
    const warehouse = props.warehouseList.find(item => item.id === storeId)
    return warehouse ? warehouse.code : ''
}

function getExpressServiceTypeName(expressServiceType){
    const ExpressService = expressServiceTypeList.value.find(item => item.value === expressServiceType)
    return ExpressService ? ExpressService.name : ''
}

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            form.value = props.editForm
            warehouseList.value = props.warehouseList;
            expressServiceTypeList.value = props.expressServiceTypeList;
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)
</script>
