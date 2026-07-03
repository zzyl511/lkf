<template>
    <div>
        <el-dialog title="详情" v-model="open" width="700px" append-to-body>
            <el-form :model="form" label-width="140px">
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="SkuX">{{ form.skuX }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="SkuY">{{ form.skuY }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="Sku字体大小">{{ form.skuFontSize }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="批次时间X">{{ form.timesX }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="批次时间Y">{{ form.timesY }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-col :span="12">
                        <el-form-item label="批次时间字体大小">{{ form.timesFontSize }}</el-form-item>
                    </el-col>
                </el-row>
                <el-row>
                    <el-form-item label="快递类型">{{ form.expressType }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="打印类型">{{ form.dyType }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="货主">{{ form.owner }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="排序">{{ form.sort }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="备注">{{ form.memo }}</el-form-item>
                </el-row>
                <el-row>
                    <el-form-item label="有效无效">{{ form.enable ? "有效" : "无效" }}</el-form-item>
                </el-row>
            </el-form>
            <template #footer>
                <div class="dialog-footer">
                    <el-button @click="open = false">取 消</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="kdlxsizeDetail">
import { watch } from 'vue'
const props = defineProps(['show','editForm'])
const open = ref(false)
const form = ref({})

watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            form.value = { ...props.editForm }
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true },
    { deep: true }
)
</script>
