<template>
  <el-dialog
    v-model="dialogVisible"
    title="图片预览"
    width="720px"
    center
    append-to-body
  >
    <div class="preview-wrapper">
      <el-icon v-if="loading" class="is-loading">
        <Loading />
      </el-icon>

      <img
        v-else-if="imageUrl"
        :src="imageUrl"
        class="preview-image"
      />

      <span v-else class="no-image">暂无图片</span>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, onUnmounted } from 'vue'
import { Loading } from '@element-plus/icons-vue'

/* ==================== props ==================== */
const props = defineProps({
  image: {
    type: [Object, String, File],
    default: null
  },
  cacheKey: {
    type: String,
    default: ''
  }
})

/* ==================== state ==================== */
const loading = ref(false)
const imageUrl = ref('')
const dialogVisible = ref(false)

/* ==================== cache ==================== */
const cache = new Map()

/* ==================== utils ==================== */
const isBlob = v => v instanceof Blob || v?.data instanceof Blob
const isFile = v => v instanceof File
const isBase64 = v => typeof v === 'string' && v.startsWith('data:image')
const isUrl = v => typeof v === 'string' && /^https?:\/\//.test(v)

/* ==================== core ==================== */
const resolveImage = async input => {
  if (!input) return ''

  const key = props.cacheKey || input
  if (cache.has(key)) return cache.get(key)

  let url = ''
  if (isBlob(input)) url = URL.createObjectURL(input.data || input)
  if (isFile(input)) url = URL.createObjectURL(input)
  if (isBase64(input)) url = input
  if (isUrl(input)) url = input

  if (url) cache.set(key, url)
  return url
}

/* ==================== exposed ==================== */
const open = async () => {
  if (!props.image) return

  if (!imageUrl.value) {
    loading.value = true
    imageUrl.value = await resolveImage(props.image)
    loading.value = false
  }

  dialogVisible.value = true
}

/* ✅ 必须暴露 */
defineExpose({
  open
})

/* ==================== cleanup ==================== */
onUnmounted(() => {
  cache.forEach(url => {
    if (url.startsWith('blob:')) {
      URL.revokeObjectURL(url)
    }
  })
  cache.clear()
})
</script>

<style scoped>
.preview-wrapper {
  text-align: center;
  min-height: 200px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-image {
  max-width: 100%;
  max-height: 70vh;
}

.no-image {
  color: #999;
  font-size: 12px;
}
</style>