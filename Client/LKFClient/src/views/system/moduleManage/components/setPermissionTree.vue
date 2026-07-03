<template>
     <div>
        <el-dialog title="修改结构" v-model="open" width="600px" append-to-body>
            <!-- <el-tree :data="data" :props="defaultProps" draggable default-expand-all :indent="treeProps['indent']"
                @node-drop="nodeDrop" @node-drag-end="nodeDragEnd">
                <template v-slot:default="{ node, data }">
                    <element-tree-line :node="node" :showLabelLine="treeProps['showLabelLine']"
                        :indent="treeProps['indent']">
                        <template v-slot:node-label>
                            <span style="font-size: 15px" class="text-secondary"
                                :class="data.isLast ? 'el-icon-document' : 'el-icon-s-cooperation'">
                                {{ node.label + "--" + data.id + "--" + data.parentId + "--" + data.level }}
                            </span>
                        </template>
                    </element-tree-line>
                </template>
            </el-tree> -->
             <el-tree
                :data="data"
                :props="defaultProps"
                draggable
                default-expand-all
                :indent="treeProps.indent"
                @node-drop="nodeDrop"
                @node-drag-end="nodeDragEnd"
            >
                <template #default="{ node, data }">
                    <div class="custom-tree-node">
                        <span 
                            class="tree-node-label"
                            :class="data.isLast ? 'el-icon-document' : 'el-icon-s-cooperation'"
                        >
                            {{ node.label + "--" + data.id + "--" + data.parentId + "--" + data.level }}
                        </span>
                    </div>
                </template>
            </el-tree>
            <template #footer>
                <div class="dialog-footer">
                    <el-button type="primary" @click="submitForm">确 定</el-button>
                  <el-button @click="open = false">取 消</el-button> 
                </div>
            </template>
        </el-dialog>
    </div>
</template>
<script setup name="setPermissionTree">
import ElementTreeLine from 'element-tree-line';
import 'element-tree-line/dist/style.css';
import {Dnd} from '@/api/system/permissionApi'; 
import { watch } from 'vue'
const props = defineProps(['show','tableData'])
const { proxy } = getCurrentInstance();
const emits = defineEmits(['getList'])
const defaultProps = ref({
    children: 'children',
    label: 'name',
})
const loading = ref(false)
const treeProps = ref({
    indent: 16,
    showLabelLine: true,
})
const open = ref(false)
const data = ref()
const permObj = ref()
watch(
  () => props.show,
  (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
        open.value = true
        data.value = props.tableData
    } else {
        open.value = false
    }
  }
)
 //拖拽
function nodeDrop(...options) {
  
    console.log('options',options[0].data)
    permObj.vaue=options[0].data;
    // let arr=[];
    // arr[0]=JSON.parse(JSON.stringify(options[0].data));
    // let dataParam={};
    // dataParam.id=JSON.parse(JSON.stringify(options[0].data)).id;
    // dataParam.parentId=JSON.parse(JSON.stringify(options[0].data)).parentId;
    // dataParam.DndData=data.value;
    // loading.value = true;
    // Dnd(dataParam ).then(res => {
    //     let result = res.data.status
    //     if (result === "ok") {
    //         loading.value = false;
    //         proxy.$modal.msgSuccess("设置成功");
    //     }
    // }).catch(err => {
    //     loading.value = false;
    // })
 
}
    //拖拽结束改变父节点的值
function nodeDragEnd(...options) {
    //被拖拽的数据
     let item = options[0].data
    //结束进入节点的数据
    let obj = options[1].data
    if (obj) {
        //拖动到前面后面
        if (options[2] === 'before' || options[2] === 'after') {
            item.parentId = obj.parentId
        }
        if (options[2] === 'inner') {
            item.parentId = obj.id
        }//拖动到里面
    }
    // let postArr=[];
    // postArr[0]=options[1].parent.data;
    // permList.value=postArr ;

}
function submitForm() {
     let dataParam={};
    dataParam.id=JSON.parse(JSON.stringify( permObj.vaue)).id;
    dataParam.parentId=JSON.parse(JSON.stringify(permObj.vaue)).parentId;
    dataParam.DndData=data.value ;
    loading.value = true;
    Dnd(dataParam ).then(res => {
 //       debugger;
        let result = res.status
        if (result === "ok") {
            loading.value = false;
            proxy.$modal.msgSuccess("设置成功");
            open.value = false
            emits('getList')
        }
    }).catch(err => {
        loading.value = false;
    })
  
}
</script>
<style lang="scss" scoped>

</style>