/**
 * el-table DOM 结构提取器
 * 用于获取 Element Plus el-table 组件完整的 DOM 结构数据
 */

/**
 * 提取 el-table 的完整 DOM 结构
 * @param {Object} tableRef - el-table 的 ref 引用
 * @param {Object} options - 配置选项
 * @param {boolean} options.includeStyles - 是否包含内联样式（默认 true）
 * @param {boolean} options.includeClasses - 是否保留 class 属性（默认 true）
 * @param {boolean} options.onlyVisible - 是否只获取可见列（默认 true）
 * @param {boolean} options.asJSON - 是否以 JSON 对象形式返回（默认 false，返回 HTML 字符串）
 * @returns {string|Object} 完整的表格 DOM 结构
 */
export function extractTableDOM(tableRef, options = {}) {
  const {
    includeStyles = false,
    includeClasses = false,
    onlyVisible = true,
    asJSON = false,
    tableAttributes
  } = options

  if (!tableRef) return asJSON ? { header: [], body: [] } : ''

  const tableElement = tableRef.value.$el || tableRef

  // 获取表格结构数据
  const tableData = {
    header: [],
    body: [],
    fixedLeft: null,
    fixedRight: null,
    summary: null
  }

  // 1. 获取表头数据
  extractHeaderData(tableElement, tableData, includeStyles, includeClasses, onlyVisible)

  // 2. 获取表体数据
  extractBodyData(tableElement, tableData, includeStyles, includeClasses, onlyVisible)

  // 3. 获取固定列数据（左侧）
  extractFixedColumnData(tableElement, tableData, 'left', includeStyles, includeClasses, onlyVisible)

  // 4. 获取固定列数据（右侧）
  extractFixedColumnData(tableElement, tableData, 'right', includeStyles, includeClasses, onlyVisible)

  // 5. 获取汇总行数据
  extractSummaryData(tableElement, tableData, includeStyles, includeClasses, onlyVisible)

  // 6. 获取表格元信息
  tableData.meta = extractTableMeta(tableElement)

  // 根据 asJSON 参数决定返回格式
  if (asJSON) {
    return tableData
  }

  // 转换为 HTML 字符串
  return convertTableDataToHTML(tableData, includeStyles, includeClasses, tableAttributes)
}

/**
 * 获取表格数据的 JSON 格式（快捷方式）
 */
export function getTableDataAsJSON(tableRef) {
  return extractTableDOM(tableRef, { asJSON: true })
}

/**
 * 获取表格的纯文本数据（二维数组）
 */
export function getTableAsArray(tableRef) {
  if (!tableRef) return []

  const tableElement = tableRef.$el || tableRef
  const result = []

  // 获取表头
  const headerWrapper = tableElement.querySelector('.el-table__header-wrapper')
  if (headerWrapper) {
    const headerRow = headerWrapper.querySelector('table thead tr')
    if (headerRow) {
      const headers = []
      headerRow.querySelectorAll('th').forEach(th => {
        headers.push(th.textContent.trim())
      })
      result.push(headers)
    }
  }

  // 获取表体
  const bodyWrapper = tableElement.querySelector('.el-table__body-wrapper')
  if (bodyWrapper) {
    bodyWrapper.querySelectorAll('table tbody tr').forEach(row => {
      const rowData = []
      row.querySelectorAll('td').forEach(td => {
        rowData.push(td.textContent.trim())
      })
      result.push(rowData)
    })
  }

  return result
}

// ==================== 内部辅助函数 ====================

/**
 * 提取表头数据
 */
function extractHeaderData(tableElement, tableData, includeStyles, includeClasses, onlyVisible) {
  const headerWrapper = tableElement.querySelector('.el-table__header-wrapper')
  if (!headerWrapper) return

  const headerRows = headerWrapper.querySelectorAll('table thead tr')
  headerRows.forEach(row => {
    const cells = row.querySelectorAll('th')
    const rowData = []
    cells.forEach(cell => {
      if (onlyVisible && cell.style.display === 'none') return
      
      rowData.push({
        text: cell.textContent.trim(),
        colspan: parseInt(cell.getAttribute('colspan')) || 1,
        rowspan: parseInt(cell.getAttribute('rowspan')) || 1,
        className: includeClasses ? cell.className : '',
        style: includeStyles ? cell.getAttribute('style') : '',
//        width: cell.style.width || cell.offsetWidth + 'px',
        align: cell.getAttribute('align') || 'left',
        columnKey: cell.getAttribute('column-key') || '',
        sortable: cell.classList.contains('sortable'),
        sortOrder: cell.querySelector('.caret-wrapper')?.classList.contains('ascending') ? 'asc' : 
                   cell.querySelector('.caret-wrapper')?.classList.contains('descending') ? 'desc' : null
      })
    })
    tableData.header.push(rowData)
  })
}


/**
 * 提取表体数据
 */
function extractBodyData(tableElement, tableData, includeStyles, includeClasses, onlyVisible) {
  const bodyWrapper = tableElement.querySelector('.el-table__body-wrapper')
  if (!bodyWrapper) return

  const bodyRows = bodyWrapper.querySelectorAll('table tbody tr')
  bodyRows.forEach((row, rowIndex) => {
    const cells = row.querySelectorAll('td')
    const rowInfo = {
      index: rowIndex,
      dataRowKey: row.getAttribute('data-row-key') || '',
      className: includeClasses ? row.className : '',
      style: includeStyles ? row.getAttribute('style') : '',
      cells: []
    }
/*cells.forEach(cell => {
      if (onlyVisible && cell.style.display === 'none') return

      // 只输出 text 内容
      rowInfo.cells.push(cell.textContent.trim())
    })*/
    cells.forEach(cell => {
      if (onlyVisible && cell.style.display === 'none') return

      rowInfo.cells.push({
        text: cell.textContent.trim(),
        html: cell.innerHTML,
        colspan: parseInt(cell.getAttribute('colspan')) || 1,
        rowspan: parseInt(cell.getAttribute('rowspan')) || 1,
        className: includeClasses ? cell.className : '',
        style: includeStyles ? cell.getAttribute('style') : '',
 //       width: cell.style.width || cell.offsetWidth + 'px',
        align: cell.getAttribute('align') || 'left',
        hasInput: !!cell.querySelector('input, select, textarea'),
        hasButton: !!cell.querySelector('button, .el-button'),
        hasTag: !!cell.querySelector('.el-tag'),
        hasImage: !!cell.querySelector('img'),
        hasLink: !!cell.querySelector('a'),
        dataAttributes: getDataAttributes(cell)
      })
    })

    tableData.body.push(rowInfo)
  })
}

/**
 * 提取固定列数据
 */
function extractFixedColumnData(tableElement, tableData, position, includeStyles, includeClasses, onlyVisible) {
  const selector = position === 'left' ? '.el-table__fixed' : '.el-table__fixed-right'
  const wrapper = tableElement.querySelector(selector)
  if (!wrapper) return

  const data = { header: [], body: [] }
  
  // 固定表头
  const headerWrapper = wrapper.querySelector('.el-table__fixed-header-wrapper')
  if (headerWrapper) {
    headerWrapper.querySelectorAll('table thead tr').forEach(row => {
      const rowData = []
      row.querySelectorAll('th').forEach(th => {
        if (onlyVisible && th.style.display === 'none') return
        rowData.push({
          text: th.textContent.trim(),
          colspan: parseInt(th.getAttribute('colspan')) || 1,
          rowspan: parseInt(th.getAttribute('rowspan')) || 1,
          className: includeClasses ? th.className : '',
          style: includeStyles ? th.getAttribute('style') : ''
        })
      })
      data.header.push(rowData)
    })
  }

  // 固定表体
  const bodyWrapper = wrapper.querySelector('.el-table__fixed-body-wrapper')
  if (bodyWrapper) {
    bodyWrapper.querySelectorAll('table tbody tr').forEach(row => {
      const rowData = []
      row.querySelectorAll('td').forEach(td => {
        if (onlyVisible && td.style.display === 'none') return
        rowData.push({
          text: td.textContent.trim(),
          html: td.innerHTML,
          colspan: parseInt(td.getAttribute('colspan')) || 1,
          rowspan: parseInt(td.getAttribute('rowspan')) || 1,
          className: includeClasses ? td.className : '',
          style: includeStyles ? td.getAttribute('style') : ''
        })
      })
      data.body.push(rowData)
    })
  }

  if (position === 'left') {
    tableData.fixedLeft = data
  } else {
    tableData.fixedRight = data
  }
}

/**
 * 提取汇总行数据
 */
function extractSummaryData(tableElement, tableData, includeStyles, includeClasses, onlyVisible) {
  const footerWrapper = tableElement.querySelector('.el-table__footer-wrapper')
  if (!footerWrapper) return

  const data = []
  footerWrapper.querySelectorAll('table tfoot tr').forEach(row => {
    const rowData = []
    row.querySelectorAll('td').forEach(td => {
      if (onlyVisible && td.style.display === 'none') return
      rowData.push({
        text: td.textContent.trim(),
        colspan: parseInt(td.getAttribute('colspan')) || 1,
        className: includeClasses ? td.className : '',
        style: includeStyles ? td.getAttribute('style') : ''
      })
    })
    data.push(rowData)
  })

  tableData.summary = data
}

/**
 * 提取表格元信息
 */
function extractTableMeta(tableElement) {
  return {
    totalRows: tableElement.querySelectorAll('.el-table__body-wrapper tbody tr').length,
    totalColumns: tableElement.querySelectorAll('.el-table__header-wrapper thead tr:first-child th').length,
    hasFixedLeft: !!tableElement.querySelector('.el-table__fixed'),
    hasFixedRight: !!tableElement.querySelector('.el-table__fixed-right'),
    hasSummary: !!tableElement.querySelector('.el-table__footer-wrapper'),
    hasSelection: !!tableElement.querySelector('.el-table-column--selection'),
    hasExpand: !!tableElement.querySelector('.el-table__expand-column'),
    hasIndex: !!tableElement.querySelector('.el-table-column--index'),
    tableWidth: tableElement.offsetWidth,
    tableHeight: tableElement.offsetHeight
  }
}

/**
 * 获取元素的 data-* 属性
 */
function getDataAttributes(element) {
  const attrs = {}
  Array.from(element.attributes).forEach(attr => {
    if (attr.name.startsWith('data-')) {
      attrs[attr.name] = attr.value
    }
  })
  return attrs
}

/**
 * 将表格数据对象转换为 HTML 字符串
 */
function convertTableDataToHTML(tableData, includeStyles, includeClasses, tableAttributes) {
  let html = `<table class="el-table__body" ${tableAttributes }>\n`

  // 表头
  if (tableData.header.length > 0) {
    html += '  <thead>\n'
    tableData.header.forEach(row => {
      html += '    <tr>\n'
      row.forEach(cell => {
        const attrs = buildCellAttributes(cell, includeStyles, includeClasses)
        html += `      <th${attrs}>${escapeHTML(cell.text)}</th>\n`
      })
      html += '    </tr>\n'
    })
    html += '  </thead>\n'
  }

  // 表体
  if (tableData.body.length > 0) {
    html += '  <tbody>\n'
    tableData.body.forEach(row => {
      const rowAttrs = buildRowAttributes(row, includeStyles, includeClasses)
      html += `    <tr${rowAttrs}>\n`
      row.cells.forEach(cell => {
        html+=`      <td>${ escapeHTML(cell.text)}</td>\n`
//        const attrs = buildCellAttributes(cell, includeStyles, includeClasses)
//        html += `      <td${attrs}>${cell.html || escapeHTML(cell.text)}</td>\n`
      })
      html += '    </tr>\n'
    })
    html += '  </tbody>\n'
  }

  // 固定列
  if (tableData.fixedLeft) {
    html += convertFixedColumnToHTML(tableData.fixedLeft, 'left', includeStyles, includeClasses)
  }
  if (tableData.fixedRight) {
    html += convertFixedColumnToHTML(tableData.fixedRight, 'right', includeStyles, includeClasses)
  }

  // 汇总行
  if (tableData.summary && tableData.summary.length > 0) {
    html += '  <tfoot>\n'
    tableData.summary.forEach(row => {
      html += '    <tr>\n'
      row.forEach(cell => {
        const attrs = buildCellAttributes(cell, includeStyles, includeClasses)
        html += `      <td${attrs}>${escapeHTML(cell.text)}</td>\n`
      })
      html += '    </tr>\n'
    })
    html += '  </tfoot>\n'
  }

  html += '</table>'
  return html
}

/**
 * 构建单元格属性字符串
 */
function buildCellAttributes(cell, includeStyles, includeClasses) {
  let attrs = ''
  
  if (cell.colspan > 1) attrs += ` colspan="${cell.colspan}"`
  if (cell.rowspan > 1) attrs += ` rowspan="${cell.rowspan}"`
  if (cell.width) attrs += ` width="${cell.width}"`
  if (cell.align && cell.align !== 'left') attrs += ` align="${cell.align}"`
  if (includeClasses && cell.className) attrs += ` class="${escapeHTML(cell.className)}"`
  if (includeStyles && cell.style) attrs += ` style="${escapeHTML(cell.style)}"`
  if (cell.columnKey) attrs += ` data-column-key="${cell.columnKey}"`

  return attrs
}

/**
 * 构建行属性字符串
 */
function buildRowAttributes(row, includeStyles, includeClasses) {
  let attrs = ''
  
  if (row.dataRowKey) attrs += ` data-row-key="${row.dataRowKey}"`
  if (row.index !== undefined) attrs += ` data-row-index="${row.index}"`
  if (includeClasses && row.className) attrs += ` class="${escapeHTML(row.className)}"`
  if (includeStyles && row.style) attrs += ` style="${escapeHTML(row.style)}"`

  return attrs
}

/**
 * 转换固定列为 HTML
 */
function convertFixedColumnToHTML(fixedData, position, includeStyles, includeClasses) {
  let html = `<!-- Fixed ${position} Columns -->\n`
  
  if (fixedData.header.length > 0) {
    fixedData.header.forEach(row => {
      html += '    <tr>\n'
      row.forEach(cell => {
        const attrs = buildCellAttributes(cell, includeStyles, includeClasses)
        html += `      <th${attrs}>${escapeHTML(cell.text)}</th>\n`
      })
      html += '    </tr>\n'
    })
  }

  if (fixedData.body.length > 0) {
    fixedData.body.forEach(row => {
      html += '    <tr>\n'
      row.forEach(cell => {
        const attrs = buildCellAttributes(cell, includeStyles, includeClasses)
        html += `      <td${attrs}>${cell.html || escapeHTML(cell.text)}</td>\n`
      })
      html += '    </tr>\n'
    })
  }

  return html
}

/**
 * HTML 转义
 */
function escapeHTML(str) {
  if (typeof str !== 'string') return str
  const div = document.createElement('div')
  div.textContent = str
  return div.innerHTML
}

export default {
  extractTableDOM,
  getTableDataAsJSON,
  getTableAsArray
}