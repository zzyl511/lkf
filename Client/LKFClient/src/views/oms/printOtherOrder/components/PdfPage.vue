<script setup>
import { computed, nextTick, onMounted, ref } from 'vue'
import { getLodopClient, makeSkuText } from '@/utils/labelUtils'
import printOtherOrderApi from '@/api/oms/printOtherOrder'
import { fa } from 'element-plus/es/locales.mjs'

// 这里用本地 pdf 文件夹模拟后端文件存储。
// 真实项目中，这部分通常由后端返回：PDF 文件访问地址、批次号、SKU、叠加文字坐标等。
// import.meta.glob 是 Vite 的静态资源能力，只用于本 demo 模拟接口数据，不参与真实业务逻辑。
const pdfModules = import.meta.glob('../../../pdf/*.pdf', {
  eager: true,
  query: '?url',
  import: 'default',
})

// 模拟后端固定返回的本次打印数量。
// 真实接口里这个数量应由后端控制，前端不再提供修改数量的表单。
const MOCK_BACKEND_PRINT_COUNT = 100

// 模拟后端生成的批次号。真实项目里建议后端按业务规则生成并持久化。
const MOCK_BATCH_NO = 'BATCH-20260616-001'

/**
 * 模拟后端返回的 PDF 文字坐标。
 *
 * 后端对接时建议每个 PDF 明细都返回自己的 textLayout。
 * 因为不同渠道、不同承运商的 PDF 模板坐标可能不同，前端不要写固定坐标。
 *
 * @param {string} fileName PDF 文件名
 * @param {number} index 当前明细在本次打印中的顺序，从 0 开始
 * @returns {{skuX:number, skuY:number, skuFontSize:number, timesX:number, timesY:number, timesFontSize:number}}
 */
function buildMockTextLayout(fileName, index) {
  const isFedex = fileName.toUpperCase().includes('HZLX')
  return {
    skuX: isFedex ? 130 : 80,
    skuY: isFedex ? 405 + (index % 3) * 4 : 535,
    skuFontSize: 12,
    timesX: 20,
    timesY: 555 + (index % 2) * 4,
    timesFontSize: 10,
  }
}

/**
 * 模拟后端生成的打印流水号。
 *
 * 真实业务里如果要追踪每张面单的打印记录，建议后端直接返回这个字段。
 * 前端只负责把它叠加到 PDF 上，不负责生成业务流水。
 *
 * @param {string} batchNo 本次打印批次号
 * @param {number} index 当前明细在本次打印中的顺序，从 0 开始
 * @returns {string}
 */
function buildMockPrintNo(batchNo, index) {
  return `${batchNo}-${String(index + 1).padStart(3, '0')}`
}

/**
 * 模拟查询后端“批量打印 PDF 列表”接口。
 *
 * 建议真实接口返回结构保持类似：
 * {
 *   totalCount: 207,          // 当前条件下后端查到的总数量
 *   printCount: 100,          // 本次后端实际返回、允许打印的数量
 *   batchNo: 'xxx',           // 后端生成的批次号，只展示不允许前端修改
 *   list: [                   // 已按后端业务规则排好序的 PDF 明细
 *     {
 *       sid: 'xxx',           // 后端业务主键或文件唯一标识
 *       fileName: 'xxx.pdf',  // 原始文件名
 *       url: 'https://...',   // 浏览器可访问的 PDF 地址
 *       sku: 'SKU ...',       // 需要叠加到 PDF 的 SKU 文本
 *       timesText: 'xxx-001', // 需要叠加到 PDF 的打印流水文本
 *       textLayout: { ... }   // 叠加文字坐标和字号
 *     }
 *   ]
 * }
 *
 * 注意：
 * 1. 前端不排序，后端返回什么顺序，页面预览和 LODOP 打印就按什么顺序。
 * 2. 前端不截取数量，当前只是在 mock 接口里模拟“后端固定返回 100 条”。
 * 3. 批次号、打印数量、文字坐标都应该以后端返回为准。
 *
 * @returns {{totalCount:number, printCount:number, batchNo:string, list:Array}}
 */
async function queryPrintPdfListFromMockBackend(data) {
  const res = await printOtherOrderApi.getPrintPDF(data)
  return res.data
}

// 页面状态直接使用接口返回模型，尽量保持和后端 DTO 字段一一对应。
const backendData = ref([])
const allPdfs = ref([])

// loading：控制“正在加载 PDF”的状态提示。
const loading = ref(false)
// loadedCount：记录 iframe 已加载的 PDF 数量，只用于页面提示，不影响打印数量。
const loadedCount = ref(0)
// lodopCallbackMessage：LODOP 预览窗口关闭后的回调提示。
const lodopCallbackMessage = ref('')

// PDF 本体打印区域。
// 这里只控制整张 PDF 放到纸张上的区域；叠加文字坐标不在这里统一配置。
const pdfPrintArea = {
  // top/left/width/height 是 LODOP 坐标单位，和页面预览像素不是同一套概念。
  top: 20,
  left: 0,
  width: 1000,
  height: 1600,
}

const open = ref(false)
const props = defineProps(['show', 'ids'])
const { proxy } = getCurrentInstance()
const emits = defineEmits(['getList'])

// 当前真正参与预览和打印的 PDF 列表。
// 不在 computed 里做过滤、排序、分页，避免破坏后端已经排好的打印顺序。
const printablePdfs = ref([])

watch(
  () => props.show,
  async (newVal) => {
    console.log('show 变化:', newVal)
    if (newVal) {
      open.value = true
      var obj = {
        ids: props.ids,
      }
      backendData.value = await queryPrintPdfListFromMockBackend(obj)
      allPdfs.value = backendData.value.list
      printablePdfs.value = allPdfs.value

      printablePdfs.value.forEach((element) => {
        element.url = import.meta.env.VITE_APP_FILE_URL + element.url
      })
      reloadPdfs()
    } else {
      open.value = false
      backendData.value = []
    }
  },
  { immediate: true }
)

// statusText：页面顶部的加载提示，只反馈 iframe 预览加载进度。
// 注意：它不代表 LODOP 是否打印成功，真正打印动作由 LODOP 插件处理。
const statusText = computed(() => {
  if (!loading.value) {
    return `PDF加载完成，可以打印 ${loadedCount.value}/${printablePdfs.value.length}`
  }
  return `PDF加载中 ${loadedCount.value}/${printablePdfs.value.length}`
})

/**
 * 重新加载页面上的 PDF 预览。
 *
 * 这个方法只处理浏览器页面里的 iframe 预览，不重新查询后端数据。
 * 如果真实项目需要重新拉取后端数据，可以在这里先调用接口，再刷新 list。
 */
async function reloadPdfs() {
  loading.value = true
  loadedCount.value = 0
  // 等 Vue 把 v-for 渲染出来后，再去页面里找 iframe。
  await nextTick()

  const frames = Array.from(document.querySelectorAll('[data-print-frame]'))
  if (frames.length === 0) {
    loading.value = false
    return
  }

  await loadFrameSequentially(frames, 0)
  loading.value = false
}

// 逐个加载 iframe，避免一次性塞太多 PDF 让浏览器卡住。
// 每个 iframe 初始是 about:blank，轮到它时才把真实 PDF 地址写到 src。
// 这只是页面预览优化，LODOP 打印时仍然使用后端返回的完整 list。
function loadFrameSequentially(frames, index) {
  if (index >= frames.length) {
    return Promise.resolve()
  }

  const frame = frames[index]
  const realSrc = frame.dataset.src

  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      loadedCount.value += 1
      setTimeout(() => resolve(loadFrameSequentially(frames, index + 1)), 50)
    }

    // 有些浏览器或内置 PDF 插件不会稳定触发 load，这里加超时兜底，避免加载状态一直卡住。
    const timer = setTimeout(finish, 5000)
    frame.addEventListener(
      'load',
      () => {
        clearTimeout(timer)
        finish()
      },
      { once: true }
    )
    frame.src = realSrc
  })
}

/**
 * 根据后端返回的 PDF 明细组装 LODOP 打印任务。
 *
 * 这里不再做业务计算，只把接口字段翻译成 LODOP 指令：
 * - item.url        -> ADD_PRINT_PDF，用来加载 PDF 文件
 * - item.sku        -> ADD_PRINT_TEXT，用来叠加 SKU 文本
 * - item.timesText  -> ADD_PRINT_TEXT，用来叠加批次/流水文本
 * - item.textLayout -> 控制每段文本的坐标和字号
 *
 * 每条 PDF 明细对应一页。第一条使用 LODOP 默认第一页，后面的明细都调用 NewPageA 新增页面。
 *
 * @param {'preview' | 'print'} mode 只用于区分 LODOP 任务名称
 * @returns {object | null} LODOP 客户端实例；插件不可用时返回 null
 */
function buildPdfLodopJob(mode) {
  const lodop = getLodopClient()
  if (!lodop || typeof lodop.ADD_PRINT_PDF !== 'function') return null

  lodop.PRINT_INIT(mode === 'print' ? '快递单PDF直接打印' : '快递单PDF打印预览')

  printablePdfs.value.forEach((item, index) => {
    // 第一条明细使用默认页，后面的每条明细都新建一页。
    if (index > 0) {
      lodop.NewPageA()
    }

    // ADD_PRINT_PDF 需要浏览器能访问到 PDF 地址。
    // 后端正式返回时，url 可以是完整文件地址，也可以是通过网关代理后的预览地址。
    lodop.ADD_PRINT_PDF(
      pdfPrintArea.top,
      pdfPrintArea.left,
      pdfPrintArea.width,
      pdfPrintArea.height,
      new URL(item.url, window.location.href).href
    )
    // Stretch=2 表示把 PDF 按 pdfPrintArea 指定区域缩放显示。
    lodop.SET_PRINT_STYLEA(0, 'Stretch', 2)

    // SKU 是叠加层文本，不会修改原始 PDF 文件。
    // 坐标来自 item.textLayout，保证不同 PDF 模板可以使用不同坐标。
    lodop.ADD_PRINT_TEXT(
      item.textLayout.skuY,
      item.textLayout.skuX,
      '800mm',
      '20mm',
      item.sku
    )
    lodop.SET_PRINT_STYLEA(0, 'FontSize', Number(item.textLayout.skuFontSize))

    // 打印流水/批次文本同样来自后端返回，前端只负责按坐标打印。
    lodop.ADD_PRINT_TEXT(
      item.textLayout.timesY,
      item.textLayout.timesX,
      '800mm',
      '20mm',
      item.timesText
    )
    lodop.SET_PRINT_STYLEA(0, 'FontSize', Number(item.textLayout.timesFontSize))
  })

  return lodop
}

/**
 * 绑定 C-Lodop 预览窗口关闭回调。
 *
 * 说明：
 * - 只有 C-Lodop 支持 On_Return 回调，传统本地 LODOP 不一定支持。
 * - 用户关闭预览窗口后，页面会收到 taskId 和返回值。
 * - 这里先做页面提示，真实业务可以在这里通知后端更新“已预览/已打印”状态。
 *
 * @param {object} lodop LODOP 客户端实例
 */
function bindPreviewCloseCallback(lodop) {
  if (!lodop?.CVERSION || !window.CLODOP) return
  loading.value = false
  window.CLODOP.On_Return = (taskId, value) => {
    proxy.$modal
      .confirm('是否确定保存已打印订单信息？')
      .then(function () {
        console.log('确认保存打印信息，调用后端接口，参数：', {
          taskId,
          value,
        })
        console.log(
          '确认保存打印信息，调用后端接口，参数：',
          printablePdfs.value.map((item) => item.sid)
        )
        var data = {
          ids: printablePdfs.value.map((item) => item.sid),
          batchNo: backendData.value.batchNo,
        }
        console.log('确认保存打印信息，调用后端接口，参数：', data)
        return printOtherOrderApi.primary(data)
      })
      .then(async () => {
        proxy.$modal.msgSuccess('打印成功！')
        loading.value = true
        if (backendData.value.printCount < backendData.value.totalCount) {
          var obj = {
            ids: props.ids,
          }
          backendData.value = await queryPrintPdfListFromMockBackend(obj)
          allPdfs.value = backendData.value.list
          printablePdfs.value = allPdfs.value

          printablePdfs.value.forEach((element) => {
            element.url = import.meta.env.VITE_APP_FILE_URL + element.url
          })
          reloadPdfs()
          emits('getList')
        } else {
          emits('getList')
          open.value = false
        }
      })
      .catch(() => {})
  }
}

function printPreview() {
  const lodop = buildPdfLodopJob('preview')
  if (lodop) {
    bindPreviewCloseCallback(lodop)
    lodop.PREVIEW()
  }
}

function directPrint() {
  const lodop = buildPdfLodopJob('print')
  if (lodop) lodop.PRINTA()
}

onMounted(() => {})
</script>

<template>
  <el-dialog
    title="打印信息"
    v-model="open"
    width="1500px"
    append-to-body
    :close-on-click-modal="false"
    fullscreen
  >
    <div class="app-container pdf-print-page">
      <div class="pdf-toolbar">
        <div class="pdf-toolbar-left">
          <el-button
            type="primary"
            @click="printPreview"
            :disabled="loading || printablePdfs.length === 0"
          >
            打印预览
          </el-button>
          <el-button
            @click="directPrint"
            :disabled="loading || printablePdfs.length === 0"
          >
            直接打印
          </el-button>
          <el-button @click="reloadPdfs">重新加载 PDF</el-button>
          <el-button link type="primary" tag="a" @click="open = false"
            >返回首页</el-button
          >
        </div>

        <div class="pdf-toolbar-right">
          <el-tag type="success"
            >打印数量：{{ backendData.printCount }}/{{
              backendData.totalCount
            }}</el-tag
          >
          <el-tag>批次号：{{ backendData.batchNo }}</el-tag>
        </div>
      </div>

      <el-alert
        class="pdf-status"
        :type="loading ? 'warning' : 'success'"
        :title="statusText"
        :closable="false"
        show-icon
      />
      <el-alert
        v-if="lodopCallbackMessage"
        class="pdf-status"
        type="info"
        :title="lodopCallbackMessage"
        :closable="false"
        show-icon
      />

      <div class="pdf-content">
        <div class="label-list pdf-label-list">
          <article
            v-for="(item, index) in printablePdfs"
            :key="item.fileName"
            class="label-card"
          >
            <iframe
              data-print-frame
              :data-src="item.url"
              title="PDF预览"
              :src="item.url"
            ></iframe>
            <div
              class="overlay sku"
              :style="{
                left: item.textLayout.skuX / 2 + 'px',
                top: item.textLayout.skuY / 2 + 'px',
                fontSize: item.textLayout.skuFontSize + 'px',
              }"
            >
              {{ item.sku }}
            </div>
            <div
              class="overlay times"
              :style="{
                left: item.textLayout.timesX / 2 + 'px',
                top: item.textLayout.timesY / 2 + 'px',
                fontSize: item.textLayout.timesFontSize + 'px',
              }"
            >
              {{ item.timesText }}
            </div>
            <footer>
              <strong>{{ index + 1 }}</strong>
              <span>{{ item.fileName }}</span>
            </footer>
          </article>
        </div>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
/* 页面容器：参考 Rrx 后台页面的 app-container 风格，保留浅灰背景和内边距。 */
.app-container {
  background: #f5f7fb;
  color: #24324b;
  min-height: 100vh;
  padding: 16px;
}

/* 顶部工具条：左侧放操作按钮，右侧放本次打印数量和批次号。 */
.pdf-toolbar,
.pdf-content {
  background: #ffffff;
  border: 1px solid #e6ebf2;
  border-radius: 4px;
}

.pdf-toolbar {
  align-items: center;
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
  padding: 14px 16px;
}

.pdf-toolbar-left,
.pdf-toolbar-right {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

/* Element Plus 按钮在这个页面里统一压成后台系统常见的紧凑按钮。 */
.pdf-toolbar-left :deep(.el-button) {
  border-radius: 4px;
  font-weight: 700;
  min-height: 32px;
}

/* 数量和批次号只是后端返回信息展示，不提供编辑入口。 */
.pdf-toolbar-right :deep(.el-tag) {
  border-radius: 4px;
  font-size: 13px;
  height: 28px;
}

/* PDF 预览加载状态和 LODOP 预览关闭回调都显示在工具条下方。 */
.pdf-status {
  border-radius: 4px;
  margin-bottom: 10px;
}

.pdf-content {
  padding: 16px;
}

/* PDF 卡片列表：一张 PDF 一个卡片，浏览器宽度足够时自动多列展示。 */
.pdf-label-list {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
}

/* 单张 PDF 预览卡片，比例按面单 PDF 常见纵向尺寸处理。 */
.label-card {
  aspect-ratio: 3 / 4.24;
  background: #ffffff;
  border: 1px solid #ccd3dc;
  border-radius: 8px;
  overflow: hidden;
  position: relative;
}

/* iframe 负责加载浏览器内置 PDF 预览，src 会在 reloadPdfs 里逐个写入。 */
.label-card iframe {
  border: 0;
  height: 100%;
  left: 0;
  position: absolute;
  top: 0;
  width: 100%;
}

/* overlay 是页面预览用的叠加文字，打印时真正使用的是 LODOP 的 ADD_PRINT_TEXT。 */
.overlay {
  background: rgba(255, 255, 255, 0.82);
  border: 1px solid rgba(26, 34, 44, 0.18);
  max-width: 72%;
  padding: 2px 6px;
  position: absolute;
  z-index: 2;
}

.overlay.sku {
  font-weight: 700;
}

/* 卡片底部展示序号和文件名，方便人工核对当前打印顺序。 */
.label-card footer {
  align-items: center;
  background: rgba(24, 32, 42, 0.8);
  bottom: 0;
  color: #ffffff;
  display: flex;
  gap: 8px;
  left: 0;
  min-height: 34px;
  padding: 6px 8px;
  position: absolute;
  right: 0;
  z-index: 3;
}

.label-card footer span {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

@media (max-width: 820px) {
  .pdf-toolbar {
    align-items: stretch;
    flex-direction: column;
    gap: 12px;
  }
}
</style>
