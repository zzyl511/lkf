<template>
    <div>
        <el-dialog title="新增商品" v-model="open" width="800px" append-to-body>
            <el-form :model="form" :rules="rules" ref="productRef" label-width="140px">
                <el-tabs v-model="activeName" class="demo-tabs">
                    <el-tab-pane label="基本信息" name="first">
                        
                        <el-row>
                            <el-form-item label="货主" prop="ownId">
                                <el-select
                                    v-model="form.ownId"
                                    placeholder="请选择货主"
                                    style="width: 400px"
                                    filterable
                                    default-first-option
                                    :reserve-keyword="false"
                                    :disabled="isOwnerRole"
                                >
                                    <el-option
                                    v-for="item in ownerOptions"
                                    :key="item.code"
                                    :label="item.code"
                                    :value="item.id"
                                    />
                                </el-select>
                            </el-form-item>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="SKU" prop="sku">
                                    <el-input v-model="form.sku" placeholder="请输入SKU" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="商品名称" prop="name">
                                    <el-input v-model="form.name" placeholder="请输入商品名称" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="前缀" prop="suffix">
                                    <el-input v-model="form.suffix" placeholder="请输入前缀" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="长度" prop="length">
                                    <el-input-number v-model="form.length" :precision="2" :min="0" :controls="false"
                                    placeholder="请输入长度" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="宽度" prop="width">
                                    <el-input-number v-model="form.width" :precision="2" :min="0" :controls="false"
                                    placeholder="请输入宽度" />
                                </el-form-item>
                            </el-col>
                            
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="高度" prop="height">
                                    <el-input-number v-model="form.height" :precision="2" :min="0" :controls="false"
                                    placeholder="请输入高度" />
                                </el-form-item>
                            </el-col>
                            <el-col :span="12">
                                <el-form-item label="重量" prop="weight">
                                    <el-input-number v-model="form.weight" :precision="2" :min="0" :controls="false"
                                    placeholder="请输入重量" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="每箱数量" prop="quantityPerBox">
                                    <el-input-number v-model="form.quantityPerBox" :precision="0" :min="0" :controls="false"
                                    placeholder="请输入每箱数量" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="12">
                                <el-form-item label="是否PCS发货" prop="isPcs">
                                    <el-switch v-model="form.isPcs" size="large" />
                                </el-form-item>
                            </el-col>
                        </el-row>
                        <el-row>
                            <el-col :span="24">
                                <el-form-item label="PCS发货备注" prop="pcsBz">
                                    <el-input v-model="form.pcsBz" type="textarea" placeholder="请输入PCS发货备注" />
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
                    </el-tab-pane>    
                    
                    <!-- 条码信息标签页 - 支持多个条码 -->
                    <el-tab-pane label="条码信息" name="second">
                        <div style="margin-bottom: 16px;">
                            <el-button 
                                type="primary" 
                                @click="addBarcode" 
                                :icon="Plus"
                                plain
                            >
                                添加条码
                            </el-button>
                            <span style="margin-left: 10px; color: #909399; font-size: 12px;">
                                提示：一个SKU可以添加多个条码
                            </span>
                        </div>
                        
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
                                >
                                    <template #default="{ row, $index }">
                                        <el-input 
                                            v-model="row.barCode" 
                                            placeholder="请输入条形码"
                                            clearable
                                            :class="{ 'is-error': row.barCodeError }"
                                            @blur="validateBarcodeField(row, $index)"
                                        />
                                        <div v-if="row.barCodeError" style="color: #f56c6c; font-size: 12px; margin-top: 4px;">
                                            {{ row.barCodeError }}
                                        </div>
                                    </template>
                                </el-table-column>
                                
                                <el-table-column label="操作" width="100" align="center" fixed="right">
                                    <template #header>
                                        <span>操作</span>
                                    </template>
                                    <template #default="{ $index }">
                                        <el-button
                                            type="danger"
                                            size="small"
                                            link
                                            @click="removeBarcode($index)"
                                        >删除</el-button>
                                    </template>
                                </el-table-column>
                                
                                <template #empty>
                                    <el-empty description="暂无条码，请点击上方添加条码按钮" :image-size="80" />
                                </template>
                            </el-table>
                        </el-row>
                        
                        <!-- 条码统计信息 -->
                        <div v-if="barcodeList.length > 0" style="margin-top: 12px; padding: 8px 12px; background: #f5f7fa; border-radius: 4px;">
                            <div style="display: flex; justify-content: space-between; font-size: 12px; color: #606266;">
                                <span>共 {{ barcodeList.length }} 个条码</span>
                                <span>已填写: {{ filledBarcodeCount }} 个</span>
                            </div>
                        </div>
                    </el-tab-pane>
                </el-tabs>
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

<script setup name="productAdd">
import { ref, watch, getCurrentInstance, computed, reactive } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import codeAll from '@/api/code/code'
import productAll from "@/api/wms/product"
import { getUserProfile } from "@/api/system/user"
import useUserStore from '@/store/modules/user'

const userStore = useUserStore()
const state = reactive({
  user: {},
  roleGroup: {},
  postGroup: {}
})
const props = defineProps(['show'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])

const open = ref(false)
const activeName = ref('first')
const ownerOptions = ref([])

// 判断是否为货主角色
const isOwnerRole = computed(() => {
    // 检查角色名称是否为"货主"
    // 根据实际情况可能需要调整角色名称的判断逻辑
        console.log('当前用户 roleName:', state.user.roleName)
    if (state.user.roleName=== '货主') {
        return true
    }
    return false
})

// 条码列表数据 - 支持多个条码
const barcodeList = ref([
    {
        id: Date.now(),
        barCode: '',
        barCodeError: ''
    }
])

// 计算属性
const filledBarcodeCount = computed(() => {
    return barcodeList.value.filter(item => item.barCode && item.barCode.trim() !== '').length
})

// 表单数据
const form = ref({})

// 自定义验证函数：每箱数量不能为0
const validateQuantityPerBox = (rule, value, callback) => {
    if (value === null || value === undefined || value === '') {
        callback(new Error('每箱数量不能为空'));
    } else if (value === 0) {
        callback(new Error('每箱数量不能为0'));
    } else {
        callback();
    }
};

const rules = ref({
    ownId: [{ required: true, message: "货主不能为空", trigger: "blur" }],
    sku: [{ required: true, message: "SKU不能为空", trigger: "blur" }],
    name: [{ required: true, message: "商品名称不能为空", trigger: "blur" }],
    length: [{ required: true, message: "长不能为空", trigger: "blur" }],
    width: [{ required: true, message: "宽不能为空", trigger: "blur" }],
    height: [{ required: true, message: "高不能为空", trigger: "blur" }],
    weight: [{ required: true, message: "重量不能为空", trigger: "blur" }],
    quantityPerBox: [
        { required: true, message: "每箱数量不能为空", trigger: "blur" },
        { validator: validateQuantityPerBox, trigger: "blur" }
    ],
})

function getUser() {
    return getUserProfile(userStore.id).then(response => {
        state.user = response.data
        state.roleGroup = response.roleGroup
        state.postGroup = response.postGroup
        console.log('用户角色信息:', state.user.roles)
    })
}

// 验证单个条码字段
const validateBarcodeField = (row, index) => {
    if (!row.barCode || row.barCode.trim() === '') {
        row.barCodeError = '条形码不能为空'
        return false
    }
    
    // 检查条码是否重复
    const duplicateIndex = barcodeList.value.findIndex((item, idx) => 
        idx !== index && item.barCode && item.barCode.trim() === row.barCode.trim()
    )
    
    if (duplicateIndex !== -1) {
        row.barCodeError = '条形码已存在，请勿重复'
        return false
    }
    
    row.barCodeError = ''
    return true
}

// 添加条码
function addBarcode() {
    barcodeList.value.push({
        id: Date.now() + Math.random(),
        barCode: '',
        barCodeError: ''
    })
}

// 删除条码
function removeBarcode(index) {
    if (barcodeList.value.length === 1) {
        proxy.$modal.msgWarning("至少保留一条条码信息")
        return
    }
    barcodeList.value.splice(index, 1)
}

// 验证所有条码数据
function validateAllBarcodes() {
    // 清空所有错误
    barcodeList.value.forEach(item => {
        item.barCodeError = ''
    })
    
    // 检查是否至少有一条条码
    if (barcodeList.value.length === 0) {
        proxy.$modal.msgError("请至少添加一条条码信息")
        return false
    }
    
    // 验证每个条码
    let hasError = false
    barcodeList.value.forEach((item, index) => {
        if (!validateBarcodeField(item, index)) {
            hasError = true
        }
    })
    
    if (hasError) {
        proxy.$modal.msgError("请正确填写所有条形码")
        return false
    }
    
    // 检查是否至少有一条有效条码
    const hasValidBarcode = barcodeList.value.some(item => item.barCode && item.barCode.trim() !== '')
    if (!hasValidBarcode) {
        proxy.$modal.msgError("请至少填写一条完整的条码信息")
        return false
    }
    
    return true
}

// 获取货主列表
function getOwnList() {
    codeAll.getEnableOwnerList().then(res => {
        ownerOptions.value = res.data
    })
}

// 初始化表单
async function initForm() {
    activeName.value = 'first'

    await Promise.all([getUser(), getOwnList()])  // 同时等待两个异步完成
    console.log('当前用户 ownId:', state.user.ownId)
    
    form.value = {
        ownId: state.user.ownId || '',  // 从用户信息中获取
        owner: '',
        sku: '',
        name: '',
        suffix: '',
        length: null,
        width: null,
        height: null,
        weight: null,
        isPcs: false,
        pcsBz: '',
        quantityPerBox: 1,
        sort: '',
        memo: '',
        enable: true,
    }
    
    // 重置条码列表
    barcodeList.value = [
        {
            id: Date.now(),
            barCode: '',
            barCodeError: ''
        }
    ]
}

// 提交表单
function submitForm() {
    proxy.$refs["productRef"].validate((valid) => {
        if (valid) {
            // 验证条码数据
            if (!validateAllBarcodes()) {
                // 切换到条码信息标签页
                activeName.value = 'second'
                return
            }
        
            // 过滤并准备有效的条码数据
            const validBarcodes = barcodeList.value
                .filter(item => item.barCode && item.barCode.trim() !== '')
                .map(item => ({ barCode: item.barCode.trim() }))
            
            if (form.value.ownId != null && form.value.ownId != '') {
                const selectedOwner = ownerOptions.value.filter(
                    (e) => e.id == form.value.ownId
                )[0]
                if (selectedOwner) {
                    form.value.owner = selectedOwner.code
                }
            }

            // 准备提交的数据
            const submitData = {
                ...form.value,
                barcodeList: validBarcodes
            }
            
            productAll.addProduct(submitData).then((response) => {
                proxy.$modal.msgSuccess("新增成功");
                open.value = false;
                emits('getList');
            }).catch(error => {
                console.error('提交失败:', error)
                proxy.$modal.msgError(error.message || "提交失败，请重试")
            })
        }
    })
}

// 监听弹窗显示
watch(
    () => props.show,
    (newVal) => {
        if (newVal) {
            proxy.$refs.productRef?.clearValidate();
            initForm();
            open.value = true
        } else {
            open.value = false
        }
    },
    { immediate: true }
)
</script>

<style scoped>
.dialog-footer {
    text-align: right;
}

:deep(.el-table .cell) {
    padding: 8px 0;
}

:deep(.is-error .el-input__wrapper) {
    box-shadow: 0 0 0 1px #f56c6c inset;
}
</style>