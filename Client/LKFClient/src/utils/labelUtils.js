// 公共小工具：PDF 页面和图片页面都会用到，统一放这里方便以后维护。
export function makePrefixes(items) {
  // 按文件名前缀做筛选项，例如 HZLX-xxx.pdf 会归到 HZLX。
  const values = new Set(items.map((item) => item.fileName.split(/[-_]/)[0]));
  return [
    { label: '全部', value: 'ALL' },
    ...Array.from(values)
      .sort()
      .map((value) => ({ label: value, value }))
  ];
}

export function makeSkuText(fileName, index) {
  // 这里先用文件名前缀生成演示 SKU，后续如果有真实业务字段可以替换这里。
  const prefix = fileName.split(/[-_]/)[0];
  return `${prefix} SKU-${String(index + 1).padStart(3, '0')} * 1`;
}

export function makeBatchNo() {
  // 默认批次号用当天日期，页面上仍然可以手动修改。
  return new Date().toISOString().slice(0, 10).replaceAll('-', '');
}

export function getLodopClient() {
  // LodopFuncs.js 会往 window 上挂 getLodop，拿不到就说明控件脚本没有正常加载。
  if (typeof window.getLodop !== 'function') {
    alert('未加载 LodopFuncs.js，无法调用 LODOP');
    return null;
  }

  // getLodop 返回的是 LODOP 客户端对象，后面所有打印 API 都从它上面调用。
  const lodop = window.getLodop();
  if (!lodop) {
    alert('未检测到可用的 LODOP 打印控件');
    return null;
  }

  return lodop;
}
