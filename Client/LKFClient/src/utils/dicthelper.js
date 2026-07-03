/**
 * 通用字典数据加载器
 * @param {Function} apiFunction - API函数
 * @param {Function} formatCallback - 格式化回调函数
 * @returns {Promise<Array>} 格式化后的字典数据
 */
export const loadDictData = async (apiFunction, formatCallback = null) => {
  try {
    const response = await apiFunction()
    const data = response.data || []
    
    // 如果提供了自定义格式回调函数，使用它
    if (formatCallback && typeof formatCallback === 'function') {
      return formatCallback(data)
    }
    
    // 默认格式：{value: id, label: name}
    return data.map(item => ({
      value: item.id,
      label: item.name || item.text || item.label || String(item.id)
    }))
  } catch (error) {
    console.error('字典数据加载失败:', {
      api: apiFunction.name || '未知API',
      error: error.message
    })
    return []
  }
}

/**
 * 批量加载字典数据
 * @param {Array} dictConfigs - 字典配置数组 [{ref, apiFunc, formatFunc}, ...]
 * @returns {Promise<void>}
 */
export const loadDictsBatch = async (dictConfigs) => {
  try {
    const promises = dictConfigs.map(config => 
      loadDictData(config.apiFunc, config.formatFunc)
    )
    
    const results = await Promise.all(promises)
    
    // 将结果赋值给对应的ref
    dictConfigs.forEach((config, index) => {
      if (config.ref) {
        config.ref.value = results[index]
      }
    })
    
    console.log('批量字典数据加载完成')
  } catch (error) {
    console.error('批量加载字典失败:', error)
  }
}

/**
 * 字典数据映射器 - 常用格式转换
 */
export const dictMappers = {
  // 基础映射：id -> value, name -> label
  basic: (data) => data.map(item => ({
    value: item.id,
    label: item.name
  })),
  
  // 带状态的映射
  withStatus: (data) => data.map(item => ({
    value: item.id,
    label: item.name,
    disabled: item.status === 0 || item.enabled === false
  })),
  
  // 带code的映射
  withCode: (data) => data.map(item => ({
    value: item.id,
    label: `${item.code} - ${item.name}`,
    code: item.code
  })),
  
  // 树形结构映射
  tree: (data) => data.map(item => ({
    value: item.id,
    label: item.name,
    children: item.children ? dictMappers.tree(item.children) : []
  })),
  // 辅助函数：将树形数据扁平化
flattenTree: (treeData) => {
  const result = [];
  const flatten = (nodes) => {
    nodes.forEach(node => {
      result.push({ value: node.value, label: node.label });
      if (node.children) flatten(node.children);
    });
  };
  if (treeData) flatten(treeData);
  return result;
}
}