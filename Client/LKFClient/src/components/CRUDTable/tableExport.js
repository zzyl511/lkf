/**
 * 表格导出功能模块
 * 提供 PDF 和 Excel 导出功能
 */

import jsPDF from 'jspdf'
import { autoTable } from 'jspdf-autotable'

/**
 * 导出 PDF
 * @param {Object} options - 配置选项
 * @param {string} options.fileName - 文件名
 * @param {string} options.orientation - 方向 portrait/landscape
 * @param {string} options.unit - 单位 mm/pt
 * @param {string} options.format - 纸张格式 a4/a3
 * @param {string} options.title - 标题
 * @param {boolean} options.showHeader - 是否显示标题
 * @param {boolean} options.showFooter - 是否显示页脚
 * @param {number} options.fontSize - 正文字号
 * @param {number} options.headerFontSize - 标题字号
 * @param {Object} options.margin - 页边距
 * @param {Array} options.headerRow - 表头数据
 * @param {Array} options.bodyRows - 表体数据
 */
export async function exportToPdf(options = {}) {
  const {
    fileName = '数据表.pdf',
  } = options
    const doc = await generatePdfDoc(options)

  // 保存 PDF
  doc.save(fileName)
}
export async function previewPdf(options = {}) {
   const pdfBlob = await exportToPdfBlob(options)

  // 创建临时 URL 并在新标签页打开
  const url = URL.createObjectURL(pdfBlob)
  window.open(url, '_blank')
}
export async function exportToPdfBlob(options = {}) {
  const doc = await generatePdfDoc(options)
  return doc.output('blob')
}
/**
 * 生成 PDF 文档对象（内部共用方法）
 * @param {Object} options
 * @returns {Promise<jsPDF>}
 */
async function generatePdfDoc(options= {}) {
   const {
    orientation = 'landscape',
    unit = 'mm',
    format = 'a4',
    title = '数据报表',
    showHeader = true,
    showFooter = true,
    fontSize = 10,
    headerFontSize = 16,
    margin = { top: 15, bottom: 15, left: 10, right: 10 },
    headerRow = [],
    bodyRows = []
  } = options

  const doc = new jsPDF({ orientation, unit, format })

  // 注册 NotoSansSC 字体
  try {
    const regularFontRes = await fetch('/fonts/NotoSansSC.ttf')
    const regularFontBuf = await regularFontRes.arrayBuffer()
    const regularFontBase64 = btoa(
      new Uint8Array(regularFontBuf).reduce((s, b) => s + String.fromCharCode(b), '')
    )
    doc.addFileToVFS('NotoSansSC-Regular.ttf', regularFontBase64)
    doc.addFont('NotoSansSC-Regular.ttf', 'NotoSansSC', 'normal')
    doc.setFont('NotoSansSC', 'normal')
  } catch (fontError) {
    console.warn('加载 NotoSansSC 字体失败，使用默认字体（中文可能乱码）:', fontError)
  }
  
  // 标题
  if (title && showHeader) {
    doc.setFontSize(headerFontSize)
    doc.setTextColor('#333333')
    doc.text(title, margin.left, margin.top)
    
    // 打印时间
    doc.setFontSize(9)
    doc.setTextColor('#999999')
    doc.text(`打印时间：${new Date().toLocaleString()}`, margin.left, margin.top + 6)
  }

  // 计算表格起始 Y 坐标
  const startY = title && showHeader ? margin.top + 12 : margin.top

  // 生成表格
  doc.autoTable({
    head: [headerRow],
    body: bodyRows,
    startY: startY,
    margin: margin,
    styles: {
      font: 'NotoSansSC',
      fontSize: fontSize,
      cellPadding: 3,
      lineColor: '#000000',
      lineWidth: 0.3,
      textColor: '#000000',
      fillColor: false
    },
    headStyles: {
      fontStyle: 'bold',
      halign: 'center'
    },
    bodyStyles: {
      fillColor: false,
      textColor: '#000000',
      lineColor: '#000000',
      lineWidth: 0.3
    },
    alternateRowStyles: {
      fillColor: false
    },
    tableLineColor: '#000000',
    tableLineWidth: 0.3,
    didDrawPage: (data) => {
      if (showFooter) {
        doc.setFontSize(8)
        doc.setTextColor('#999999')
        doc.text(
          `第 ${data.pageNumber} 页 / 共 ${data.pageCount} 页`,
          data.settings.margin.left,
          doc.internal.pageSize.height - 5
        )
      }
    }
  })

 return doc
}

/**
 * 导出 Excel
 * @param {Object} options - 配置选项
 * @param {string} options.fileName - 文件名
 * @param {Array} options.headerRow - 表头数据
 * @param {Array} options.bodyRows - 表体数据
 */
export async function exportToExcel(options = {}) {
  const {
    fileName = '数据表.xlsx',
    headerRow = [],
    bodyRows = []
  } = options

  const XLSX = await import('xlsx')
  
  const ws = XLSX.utils.aoa_to_sheet([headerRow, ...bodyRows])
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Sheet1')
  XLSX.writeFile(wb, fileName)
}

/**
 * 从表格列配置和数据中提取导出数据
 * @param {Object} options - 配置选项
 * @param {Array} options.columns - 列配置
 * @param {Array} options.tableData - 表格数据
 * @param {Object} options.dicts - 字典映射
 * @param {Function} options.getDictLabel - 获取字典标签的函数
 * @param {Function} options.getTagText - 获取标签文本的函数
 * @param {Function} options.formatFieldValue - 格式化字段值的函数
 * @returns {{ headerRow: Array, bodyRows: Array }}
 */
export function extractExportData(options = {}) {
  const {
    columns = [],
    tableData = [],
    dicts = {},
    getDictLabel = () => {},
    getTagText = () => {},
    formatFieldValue = () => {},
      showIndex = true,
    indexLabel = '序号',
    indexStart = 1
  } = options

  let headerRow = columns.map(col => col.label)
  if (showIndex) {
    headerRow = [indexLabel, ...headerRow]
  }
  const bodyRows = tableData.map((row, index) =>{
    const dataRow = columns.map(col => {
      if (col.formatter) {
        return col.formatter(row[col.prop], row)
      } else if (col.dict) {
        return getDictLabel(col.dict, row[col.prop])
      } else if (col.tag) {
        return getTagText(row[col.prop], col.tag)
      }
      return formatFieldValue(row[col.prop], col) || ''
    })

    if (showIndex) {
      return [index + indexStart, ...dataRow]
    }
    return dataRow
  }  )

  return { headerRow, bodyRows }
}

export default {
  exportToPdf,
  exportToPdfBlob,
  exportToExcel,
  extractExportData
}