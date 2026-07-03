import * as XLSX from 'xlsx'

export function xlsxExport(tablename,name) {
    const table = document.querySelector(tablename)
  
    const wb = XLSX.utils.table_to_book(table, { raw: true })
    // 将工作表添加到工作簿
    // 生成Excel文件并下载
    XLSX.writeFile(wb, name+'.xlsx')
  }