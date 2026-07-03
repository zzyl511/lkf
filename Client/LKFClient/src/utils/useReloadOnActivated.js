import { onActivated, ref } from 'vue'

/**
 * 缓存页面重新激活时执行一次查询。
 * 用在顶部标签切回已打开页面的场景，避免用户手动再点一次查询或刷新按钮。
 *
 * @param {Function} reload 页面自己的查询方法，普通表单优先传 handleQuery，SearchForm 页面可传 reloadCurrentPage。
 * @returns {{ markLoaded: Function, loadedOnce: import('vue').Ref<boolean> }}
 */
export function useReloadOnActivated(reload) {
  // 首次进入页面时 onMounted 已经加载数据，这个标记用于避免首次激活时重复请求。
  const loadedOnce = ref(false)

  /**
   * 标记页面首轮加载已经完成。
   * 一般放在 onMounted 的 finally 里，确保字典接口失败或成功后都能进入后续激活刷新流程。
   */
  const markLoaded = () => {
    loadedOnce.value = true
  }

  onActivated(() => {
    if (!loadedOnce.value || typeof reload !== 'function') return

    // keep-alive 页面被顶部标签再次点开时，统一复用页面自己的查询逻辑。
    reload()
  })

  return {
    markLoaded,
    loadedOnce
  }
}
