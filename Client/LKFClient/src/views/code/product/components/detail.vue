<template>
    <div>
        <el-dialog title="详情" v-model="open" width="800px" append-to-body>
            <el-tabs v-model="activeName" class="demo-tabs">
                <!-- 基本信息标签页 -->
                <el-tab-pane label="基本信息" name="first">
                    <el-form :model="form" label-width="140px">
                        <el-row>
                            <el-form-item label="货主">{{ form.owner }}</el-form-item>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="SKU">{{ form.sku }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="商品名称">{{ form.name }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="前缀">{{ form.suffix }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="长度">{{ form.length }}</el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="宽度">{{ form.width }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="高度">{{ form.height }}</el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="重量">{{ form.weight }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="每箱数量">{{ form.quantityPerBox }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="是否PCS">{{ form.isPcs ? "是" : "否" }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="PCS发货备注">{{ form.pcsBz || '-' }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="备注">{{ form.memo || '-' }}</el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="状态">
                                    <el-tag :type="form.enable ? 'success' : 'danger'">
                                        {{ form.enable ? "有效" : "无效" }}
                                    </el-tag>
                                </el-form-item>
                            </el-col>
                        </el-row>
                    </el-form>
                </el-tab-pane>

                <!-- 条码信息标签页 -->
                <el-tab-pane label="条码信息" name="second">
                    <el-row>
                        <el-table 
                            :data="barcodeList" 
                            border 
                            style="width: 100%"
                            max-height="400"
                        >
                            <el-table-column
                                prop="barCode"
                                label="条形码"
                                min-width="300"
                                show-overflow-tooltip
                            >
                                <template #default="{ row }">
                                    <span>{{ row.barCode }}</span>
                                </template>
                            </el-table-column>

                            <template #empty>
                                <el-empty description="暂无条码信息" :image-size="80" />
                            </template>
                        </el-table>
                    </el-row>
                    
                    <!-- 条码统计信息 -->
                    <div v-if="barcodeList.length > 0" style="margin-top: 12px; padding: 8px 12px; background: #f5f7fa; border-radius: 4px;">
                        <div style="font-size: 12px; color: #606266;">
                            共 {{ barcodeList.length }} 个条码
                        </div>
                    </div>
                </el-tab-pane>
            </el-tabs>
            
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="open = false">关 闭</el-button>
                </div>
            </template>
        </el-dialog>
    </div>
</template>

<script setup name="productDetail">
import { ref, watch } from 'vue'

const props = defineProps(['show', 'editForm'])
const open = ref(false)
const activeName = ref('first')
const form = ref({})
const barcodeList = ref([])

// 监听弹窗显示
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            // 复制表单数据
            form.value = { ...props.editForm }
            
            // 处理条码列表
            if (props.editForm && props.editForm.barcodeList) {
                if (Array.isArray(props.editForm.barcodeList)) {
                    barcodeList.value = props.editForm.barcodeList.map(item => ({
                        barCode: item.barCode || item.BarCode || ''
                    }))
                } else {
                    barcodeList.value = []
                }
            } else {
                barcodeList.value = []
            }
            
            open.value = true
        } else {
            open.value = false
            // 重置数据
            form.value = {}
            barcodeList.value = []
            activeName.value = 'first'
        }
    },
    { immediate: true, deep: true }
)
</script>

<style scoped>
.dialog-footer {
    text-align: right;
}

:deep(.el-tabs__header) {
    margin-bottom: 20px;
}

:deep(.el-form-item) {
    margin-bottom: 18px;
}

:deep(.el-form-item__label) {
    font-weight: 500;
    color: #606266;
}
</style>