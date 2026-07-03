<template>
  <div class="export-container">
    <el-card>
      <div class="header">
        <h2>数据导出示例</h2>
      </div>
      <div class="export-options">
        <el-input
          v-model="fileName"
          placeholder="请输入导出文件名"
          style="width: 200px"
        />
        <el-select v-model="exportType" placeholder="选择导出方式">
          <el-option label="前端导出" value="frontend" />
          <!-- <el-option label="后端导出" value="backend" /> -->
        </el-select>
        <el-button type="primary" @click="handleExport" :loading="loading">
          导出Excel
        </el-button>
      </div>
      <div class="table-container" style="position: relative">
        <el-table
          :data="processedTableData"
          border
          style="width: 100%"
          :span-method="arraySpanMethod"
        >
          <el-table-column prop="index" label="序号" width="80" />
          <el-table-column prop="date" label="日期" width="120" />
          <el-table-column prop="banjia" label="板架" width="80" />
          <el-table-column prop="car" label="车辆" width="120" />
          <el-table-column prop="driver" label="司机" width="150" />
          <el-table-column prop="type" label="类型" width="120" />
          <el-table-column prop="address" label="地点" width="120" />
          <el-table-column prop="detailType" label="明细类型" width="120" />
          <el-table-column prop="name" label="名称" width="120" />
          <el-table-column prop="count" label="数量" width="120" />
          <el-table-column prop="unitprice" label="单价" width="120" />
          <el-table-column prop="price" label="金额" width="120" />
          <el-table-column
            prop="total"
            label="总金额"
            width="120"
            :formatter="cellRenderer"
          />
          <el-table-column prop="notes" label="备注" width="120" />
          <el-table-column prop="status" label="审核" width="120" />
          <el-table-column prop="shenheTime" label="审核时间" width="120" />
          <el-table-column prop="baoxiaoren" label="报销人" width="120" />
          <el-table-column prop="baoxiao" label="报销" width="120" />
          <el-table-column prop="baoxiaoTime" label="报销时间" width="120" />
          <el-table-column prop="files" label="附件" width="120" />
        </el-table>

        <div v-if="loading" class="loading-overlay">
          <el-loading text="导出中，请稍候..." />
        </div>
      </div>
    </el-card>
  </div>
</template>
<script setup lang="ts">
import { createApp, ref, reactive, onMounted, computed } from "vue";
import * as XLSX from "xlsx";
import { saveAs } from 'file-saver';
import {
  ElMessage,
  ElMessageBox,
  ElButton,
  ElTable,
  ElTableColumn,
  ElSelect,
  ElOption,
  ElInput,
  ElCard,
  ElLoading,
} from "element-plus";

// 响应式数据
const tableData = ref([]);
const loading = ref(false);
const exportType = ref("frontend"); // 'frontend' 或 'backend'
const fileName = ref("导出数据");

// 模拟数据
const mockData = [
  {
    id: 1,
    index: 1,
    date: "2025/9/4",
    banjia: "",
    car: "87 - C242EN",
    driver: "崔志金 - 87",
    type: "公司费用",
    address: "SAV",
    detailType: "LFT费用",
    name: "拖车费",
    count: 1,
    unitprice: "1060",
    price: "1060",
    total: "1060",
    notes: "DFC 7号车拖车厂到GA7的拖车费 1060",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "DFC",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 2,
    index: 2,
    date: "2025/9/4",
    banjia: "",
    car: "31 - GGQ390",
    driver: "王威 - 31",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车保养",
    name: "车辆保养",
    count: 1,
    unitprice: "443.52",
    price: "443.52",
    total: "443.52",
    notes: "31号车 车辆保养（迈数：675530），更换四个电池 743.48",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "王威",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 3,
    index: 3,
    date: "2025/9/4",
    banjia: "",
    car: "31 - GGQ390",
    driver: "王威 - 31",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "电池",
    count: 4,
    unitprice: "74.99",
    price: "299.96",
    total: "374.95",
    notes: "31号车 车辆保养（迈数：675530），更换四个电池 743.48",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "王威",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 4,
    index: 4,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "刘治 - 66",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "接头1",
    count: 1,
    unitprice: "18.39",
    price: "18.39",
    total: "18.39",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 5,
    index: 5,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "刘治 - 66",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "轧带",
    count: 1,
    unitprice: "8.11",
    price: "8.11",
    total: "8.11",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 6,
    index: 6,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "刘治 - 66",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "黄油",
    count: 2,
    unitprice: "5.1",
    price: "10.2",
    total: "10.2",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 7,
    index: 7,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "刘治 - 66",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "接头2",
    count: 2,
    unitprice: "15.58",
    price: "31.16",
    total: "31.16",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 8,
    index: 8,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "刘治 - 66",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "接头3",
    count: 2,
    unitprice: "14.85",
    price: "29.7",
    total: "29.7",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 9,
    index: 9,
    date: "2025/9/4",
    banjia: "",
    car: "87 - C242EN",
    driver: "张三",
    type: "公司费用",
    address: "SAV",
    detailType: "LFT费用",
    name: "拖车费",
    count: 1,
    unitprice: "1060",
    price: "1060",
    total: "1060",
    notes: "DFC 7号车拖车厂到GA7的拖车费 1060",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "DFC",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 10,
    index: 10,
    date: "2025/9/4",
    banjia: "",
    car: "31 - GGQ390",
    driver: "李四",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车保养",
    name: "车辆保养",
    count: 1,
    unitprice: "443.52",
    price: "443.52",
    total: "443.52",
    notes: "31号车 车辆保养（迈数：675530），更换四个电池 743.48",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "王威",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 11,
    index: 11,
    date: "2025/9/4",
    banjia: "",
    car: "31 - GGQ390",
    driver: "李四",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "电池",
    count: 4,
    unitprice: "74.99",
    price: "299.96",
    total: "374.95",
    notes: "31号车 车辆保养（迈数：675530），更换四个电池 743.48",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "王威",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 12,
    index: 12,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "王武",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "接头1",
    count: 1,
    unitprice: "18.39",
    price: "18.39",
    total: "18.39",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 13,
    index: 13,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "王武",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "轧带",
    count: 1,
    unitprice: "8.11",
    price: "8.11",
    total: "8.11",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 14,
    index: 14,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "王武",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "黄油",
    count: 2,
    unitprice: "5.1",
    price: "10.2",
    total: "10.2",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 15,
    index: 15,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "王武",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "接头2",
    count: 2,
    unitprice: "15.58",
    price: "31.16",
    total: "31.16",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
  {
    id: 16,
    index: 16,
    date: "2025/9/4",
    banjia: "",
    car: "66 - C691EU",
    driver: "王武",
    type: "卡车费用",
    address: "SAV",
    detailType: "卡车配件",
    name: "接头3",
    count: 2,
    unitprice: "14.85",
    price: "29.7",
    total: "29.7",
    notes: "66号车刘治 购买气线接头，黄油，扎带 97.56",
    status: "已审核",
    shenheTime: "2025/9/3  19:46:32",
    baoxiaoren: "刘治",
    baoxiao: "已报销",
    baoxiaoTime: "2025/9/14  23:39:55",
    files: "无",
  },
];
// 初始化数据
onMounted(() => {
  tableData.value = mockData;
});

//显示连续序号
const processedTableData = computed(() => {
  const data = tableData.value;
  const result: any[] = [];
  const driverGroups: { [key: string]: any[] } = {};
  
  // 按司机分组
  data.forEach((item: any) => {
    if (!driverGroups[item.driver]) {
      driverGroups[item.driver] = [];
    }
    driverGroups[item.driver].push({ ...item });
  });
  
  let groupIndex = 1; // 组序号计数器
  
  // 处理每个司机的数据
  Object.values(driverGroups).forEach((group: any[]) => {
    const totalAmount = group.reduce((sum, item) => {
      return sum + (parseFloat(item.price) || 0);
    }, 0);
    
    // 为组内的每一行数据重新计算序号
    group.forEach((item, index) => {
      result.push({
        ...item,
        index: index === 0 ? groupIndex : '', // 只在第一行显示组序号
        total: index === 0 ? totalAmount.toFixed(2) : '' // 只在第一行显示总金额
      });
    });
    
    groupIndex++; // 每组序号递增
  });
  
  return result;
});
// 合并单元格方法
const arraySpanMethod = ({ row, column, rowIndex, columnIndex }: any) => {
  // 合并前几列（序号、日期、板架、车辆、司机、类型、地点）
  if (columnIndex >= 0 && columnIndex <= 6 || columnIndex > 12) {
    const sameDriverRows = tableData.value.filter(
      (item: any) => item.driver === row.driver
    );
    const firstRowIndex = tableData.value.findIndex(
      (item: any) => item.driver === row.driver
    );
    if (rowIndex === firstRowIndex) {
      return {
        rowspan: sameDriverRows.length,
        colspan: 1,
      };
    } else {
      return {
        rowspan: 0,
        colspan: 0,
      };
    }
  }
  // 合并总金额列（第13列）
  if (columnIndex === 12) {
    const sameDriverRows = tableData.value.filter(
      (item: any) => item.driver === row.driver
    );
    const firstRowIndex = tableData.value.findIndex(
      (item: any) => item.driver === row.driver
    );

    if (rowIndex === firstRowIndex) {
      return {
        rowspan: sameDriverRows.length,
        colspan: 1,
      };
    } else {
      return {
        rowspan: 0,
        colspan: 0,
      };
    }
  }
};

// 计算总金额的格式化方法
const cellRenderer = (row: any, column: any, cellValue: any, index: number) => {
  // 如果是总金额列（第13列，索引为12）
  if (column.property === "total") {
    // 查找当前司机对应的所有行
    const sameDriverRows = tableData.value.filter(
      (item: any) => item.driver === row.driver
    );
    // 计算该司机的总金额
    const totalAmount = sameDriverRows.reduce((sum: number, item: any) => {
      return sum + (parseFloat(item.price) || 0);
    }, 0);
    // 只在司机对应的第一行显示总金额
    const firstRowIndex = tableData.value.findIndex(
      (item: any) => item.driver === row.driver
    );
    if (index === firstRowIndex) {
      return totalAmount.toFixed(2);
    } else {
      return ""; // 其他行返回空字符串，因为会被合并
    }
  }
  return cellValue;
};

// 前端导出Excel
const exportFrontend = () => {
  // 创建工作簿
  const wb = XLSX.utils.book_new()
  // 准备表格数据
  const excelData = []
  const merges = [] // 存储合并单元格信息
  // 表头数据
  const headers = [
    '序号',
    '日期',
    '板架',
    '车辆',
    '司机',
    '类型',
    '地点',
    '明细类型',
    '名称',
    '数量',
    '单价',
    '金额',
    '总金额',
    '备注',
    '审核',
    '审核时间',
    '报销人',
    '报销',
    '报销时间',
    '附件',
  ]
  excelData.push(headers)
  // 使用处理后的数据
  const data = processedTableData.value
  // 添加表格数据
  data.forEach((row: any) => {
    const rowData = [
      row.index, // 这里使用重新计算后的序号
      row.date,
      row.banjia,
      row.car,
      row.driver,
      row.type,
      row.address,
      row.detailType,
      row.name,
      row.count,
      row.unitprice,
      row.price,
      row.total,
      row.notes,
      row.status,
      row.shenheTime,
      row.baoxiaoren,
      row.baoxiao,
      row.baoxiaoTime,
      row.files,
    ]
    excelData.push(rowData)
  })
  const ws = XLSX.utils.aoa_to_sheet(excelData)
  // 计算合并单元格的范围（基于处理后的数据）
  const driverGroups: { [key: string]: number[] } = {}
  // 按司机分组，记录行索引
  tableData.value.forEach((row: any, index: number) => {
    if (!driverGroups[row.driver]) {
      driverGroups[row.driver] = []
    }
    // +1 是因为第一行是表头
    driverGroups[row.driver].push(index + 1)
  })
  processedTableData.value.forEach((row: any, index: number) => {
    if (row.index !== '') {
      // 只在有序号的行（每组第一行）记录
      if (!driverGroups[row.driver]) {
        driverGroups[row.driver] = []
      }
      // +1 是因为第一行是表头
      driverGroups[row.driver].push(index + 1)
      // 为同一组的其他行也记录索引
      let nextIndex = index + 1
      while (
        nextIndex < processedTableData.value.length &&
        processedTableData.value[nextIndex].driver === row.driver &&
        processedTableData.value[nextIndex].index === ''
      ) {
        driverGroups[row.driver].push(nextIndex + 1)
        nextIndex++
      }
    }
  })
  // 为每个司机的相关列添加合并信息
  Object.values(driverGroups).forEach((rowIndices: number[]) => {
    if (rowIndices.length > 1) {
      const startRow = rowIndices[0]
      const endRow = rowIndices[rowIndices.length - 1]

      // 合并前7列（索引0-6）：序号、日期、板架、车辆、司机、类型、地点
      for (let col = 0; col <= 6; col++) {
        merges.push({
          s: { r: startRow, c: col },
          e: { r: endRow, c: col },
        })
      }
      // 合并前7列（索引>12）
      for (let col = 13; col <= 20; col++) {
        merges.push({
          s: { r: startRow, c: col }, // 起始位置
          e: { r: endRow, c: col }, // 结束位置
        })
      }
      // 合并总金额列（索引12）
      merges.push({
        s: { r: startRow, c: 12 },
        e: { r: endRow, c: 12 },
      })
    }
  })

  if (!ws['!merges']) {
    ws['!merges'] = []
  }
  ws['!merges'] = merges

  // 设置列宽
  const colWidths = [
    { wch: 8 }, // 序号
    { wch: 12 }, // 日期
    { wch: 8 }, // 板架
    { wch: 12 }, // 车辆
    { wch: 15 }, // 司机
    { wch: 12 }, // 类型
    { wch: 12 }, // 地点
    { wch: 12 }, // 明细类型
    { wch: 12 }, // 名称
    { wch: 8 }, // 数量
    { wch: 10 }, // 单价
    { wch: 10 }, // 金额
    { wch: 12 }, // 总金额
    { wch: 20 }, // 备注
    { wch: 10 }, // 审核
    { wch: 15 }, // 审核时间
    { wch: 12 }, // 报销人
    { wch: 10 }, // 报销
    { wch: 15 }, // 报销时间
    { wch: 10 }, // 附件
  ]
  ws['!cols'] = colWidths

  XLSX.utils.book_append_sheet(wb, ws, '费用明细')
  const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
  const blob = new Blob([wbout], { type: 'application/octet-stream' })
  saveAs(blob, `${fileName.value}.xlsx`)
}

const exportBackend = async () => {
  loading.value = true;
  try {
    // 模拟API请求延迟
    await new Promise((resolve) => setTimeout(resolve, 2000));
    // 在实际项目中，这里应该是调用后端API
    // const response = await axios.get('/api/export-excel', {
    //   params: {  },
    //   responseType: 'blob'
    // });

    // 模拟后端返回的Blob数据
    const wb = XLSX.utils.book_new();
    const exportData = [
      [
        "序号",
        "日期",
        "板架",
        "车辆",
        "司机",
        "类型",
        "地点",
        "明细类型",
        "名称",
        "数量",
        "单价",
        "金额",
        "总金额",
        "备注",
        "审核",
        "审核时间",
        "报销人",
        "报销",
        "报销时间",
        "附件",
      ], // 表头,
      ...tableData.value.map((item) => [
        item.index,
        item.date,
        item.banjia,
        item.car,
        item.driver,
        item.type,
        item.address,
        item.detailType,
        item.name,
        item.count,
        item.unitprice,
        item.price,
        item.total,
        item.notes,
        item.status,
        item.shenheTime,
        item.baoxiaoren,
        item.baoxiao,
        item.baoxiaoTime,
        item.files,
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(exportData);
    XLSX.utils.book_append_sheet(wb, ws, "Sheet1");

    // 将工作簿转换为Blob
    const wbout = XLSX.write(wb, { bookType: "xlsx", type: "array" });
    const blob = new Blob([wbout], { type: "application/octet-stream" });

    // 创建下载链接
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${fileName.value}.xlsx`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    ElMessage.success("后端导出成功！");
  } catch (error) {
    console.error("后端导出失败:", error);
    ElMessage.error("后端导出失败，请重试");
  } finally {
    loading.value = false;
  }
};

// 处理导出
const handleExport = () => {
  if (!fileName.value.trim()) {
    ElMessage.warning("请输入文件名");
    return;
  }

  if (exportType.value === "frontend") {
    exportFrontend();
  } else {
    exportBackend();
  }
};

// 调用后端API导出Excel方式
const exportExcel = async () => {
  // 构建请求参数
  const params = {
    /* 导出配置 */
  };

  // 调用后端API（实际项目中的代码）
  const response = await api.get("/api/export/excel", {
    params,
    responseType: "blob", // 重要：指定响应类型为blob
  });
  // 处理文件下载
  handleFileDownload(response.data, fileName);
};
// 处理文件下载
const handleFileDownload = (blob: any, fileName: any) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = fileName;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};
</script>
<style lang="scss" scoped>
.export-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}
.export-options {
  display: flex;
  gap: 10px;
  margin-bottom: 20px;
}
.table-container {
  margin-top: 20px;
}
.loading-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(255, 255, 255, 0.7);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
}
</style>
