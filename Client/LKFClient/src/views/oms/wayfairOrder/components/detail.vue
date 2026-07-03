<template>
  <div>
    <el-dialog title="上传订单PDF" v-model="open" width="1000px" append-to-body>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="open = false">取 消</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup   >
import { watch } from 'vue'
import wayfairOrderApi from '@/api/oms/wayfairOrder'

const props = defineProps(['show'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])
const open = ref(false)
const form = ref()
const loading = ref(false)
const uploadRef = ref()
</script>