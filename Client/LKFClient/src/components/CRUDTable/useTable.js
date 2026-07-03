// composables/useTable.js
import { ref, reactive, computed, onUnmounted } from 'vue'
import { ErrorHandler, CacheManager, debounce } from './table-utils.js'

export function useTable(config) {
  const loading = ref(false)
  const showSearch = ref(config?.showSearch??false)
  const tableData = ref([])
  const total = ref(0)
  const selectedRows = ref([])
  const currentRow = ref(null)
  const multiple = ref(true)
  const single = ref(true)
  const ids = ref([])
  
  const queryParams = ref({
    page: config?.pagination?.defaultPage || 1,
    rows: config?.pagination?.defaultRows || 10,
    filterRuleList: config?.defaultQueryParams || [],
    sort: config?.defaultSort?.sort || '',
    order: config?.defaultSort?.order || ''
  })
  
  const errorHandler = ErrorHandler.getInstance()
  const cacheManager = new CacheManager()
  
  // 计算是否显示分页
  const showPagination = computed(() => {
    if (config.treeProps) {
      return config.pagination?.enabled === true
    }
    return config.pagination?.enabled !== false
  })
  
  // 表格列
  const columns = computed(() => {
    return config.tableColumns || []
  })
  
  // 获取数据
  const getList = async () => {
    try {
      loading.value = true
      
      const params = buildQueryParams()
      const cacheKey = generateCacheKey(params)
      
      // 尝试从缓存获取
      if (config.cacheEnabled) {
        const cachedData = cacheManager.getRequestCache(cacheKey)
        if (cachedData) {
          tableData.value = cachedData.rows
          total.value = cachedData.total
          return
        }
      }
      
      if (config.api.getList) {
        const response = await config.api.getList(params)
        const data = response.data || {}
        
    // 确保最终结果是数组
        const rowsData = data.rows || data
        tableData.value = Array.isArray(rowsData) ? rowsData : []
        total.value = data.total || 0
        
        // 生成树形序号
        if (config.treeProps?.treeIndex && tableData.value.length > 0) {
          generateTreeIndices(tableData.value)
        }
        
        // 缓存数据
        if (config.cacheEnabled) {
          cacheManager.setRequestCache(cacheKey, {
            rows: tableData.value,
            total: total.value
          })
        }
      }
    } catch (error) {
      errorHandler.handleError(error, { action: 'getList' })
      tableData.value = []
      total.value = 0
    } finally {
      loading.value = false
    }
  }
  
  // 防抖搜索
  const handleSearch = debounce((filterRules) => {
    queryParams.value.page = 1
    queryParams.value.filterRuleList = filterRules
    getList()
  }, 300)
  
  // 重置搜索
  const resetQuery = () => {
    queryParams.value = {
      page: config?.pagination?.defaultPage || 1,
      rows: config?.pagination?.defaultRows || 10,
      filterRuleList: config?.defaultQueryParams || [],
      sort: config?.defaultSort?.sort || '',
      order: config?.defaultSort?.order || ''
    }
    getList()
  }
  
  // 表格行选中
  const handleCurrentChange = (selection) => {
  
    currentRow.value = selection
    ids.value = selection ? [selection.id] : []
    single.value = !selection
  }
  
  // 多选
  const handleSelectionChange = (selection) => {
    selectedRows.value = selection
    ids.value = selection.map(item => item.id)
    multiple.value = !selection.length
    if (selection.length > 0) {
    currentRow.value = selection[selection.length - 1]
  } else {
    currentRow.value = null
  }
  }
  
  // 排序
  const sortMethod = (e) => {
    if (e.order === 'descending') {
      queryParams.value.order = 'desc'
    } else if (e.order === 'ascending') {
      queryParams.value.order = 'asc'
    } else {
      queryParams.value.order = ''
      queryParams.value.sort = ''
      getList()
      return
    }
    queryParams.value.sort = e.prop
    getList()
  }
  
  // 生成查询参数
  const buildQueryParams = () => {
    const filterRuleList = [
      ...(config.defaultQueryParams || []),
      ...(queryParams.value.filterRuleList || [])
    ]
    
    const params = {
      filterRuleList: filterRuleList
    }
    
    if (!config.treeProps || showPagination.value) {
      params.page = queryParams.value.page || 1
      params.rows = queryParams.value.rows || 10
    }
    
    if (queryParams.value.sort) {
      params.sort = queryParams.value.sort
    }
    if (queryParams.value.order) {
      params.order = queryParams.value.order
    }
    
    // 过滤空值
    Object.keys(params).forEach(key => {
      if (params[key] === '' || params[key] === null || params[key] === undefined) {
        delete params[key]
      }
    })
    
    return params
  }
  
  // 生成缓存键
  const generateCacheKey = (params) => {
    return JSON.stringify(params)
  }
  
  // 生成树形序号
  const generateTreeIndices = (treeData) => {
    if (!treeData || treeData.length === 0) return
    
    function traverse(nodes, parentPath = '') {
      nodes.forEach((node, index) => {
        const currentIndex = parentPath ? `${parentPath}.${index + 1}` : `${index + 1}`
        node.treeIndex = currentIndex
        
        if (node.children && node.children.length > 0) {
          traverse(node.children, currentIndex)
        }
      })
    }
    
    traverse(treeData)
  }
  
  // 树形节点懒加载
  const loadTreeNode = async (row, treeNode, resolve) => {
    const nodeId = row[config.rowKey || 'id']
    
    try {
      if (config.api?.loadChildren) {
        const childData = await config.api.loadChildren({ 
          parentId: nodeId, 
          level: treeNode.level 
        })
        resolve(childData || [])
      } else {
        console.warn('树形表格启用了懒加载，但未配置 `api.loadChildren` 方法')
        resolve([])
      }
    } catch (error) {
      errorHandler.handleError(error, { action: 'load-tree-node', silent: true })
      resolve([])
    }
  }
  
  // 清理函数
  const cleanup = () => {
    cacheManager.clearCache()
  }
  
  onUnmounted(() => {
    cleanup()
  })
  
  return {
    loading,
    showSearch,
    tableData,
    total,
    selectedRows,
    currentRow,
    ids,
    queryParams,
    showPagination,
    columns,
    getList,
    handleSearch,
    resetQuery,
    handleCurrentChange,
    handleSelectionChange,
    sortMethod,
    loadTreeNode,
    cleanup
  }
}