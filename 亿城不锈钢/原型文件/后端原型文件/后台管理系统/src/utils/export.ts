/**
 * 将数据导出为 CSV 文件
 * @param data 要导出的对象数组
 * @param columns 列配置，格式为 { key: '数据字段名', title: 'CSV列名' }
 * @param filename 文件名（不含扩展名）
 */
export const exportToCsv = (data: any[], columns: { key: string; title: string }[], filename: string) => {
  if (!data || data.length === 0) {
    return
  }

  // 1. 生成 CSV 表头
  const headers = columns.map(col => col.title).join(',')

  // 2. 生成 CSV 行内容
  const rows = data.map(item => {
    return columns.map(col => {
      let val = item[col.key]
      
      // 处理 null 或 undefined
      if (val === null || val === undefined) {
        val = ''
      }
      
      // 处理包含逗号、换行符或引号的内容
      const strVal = String(val).replace(/"/g, '""')
      if (strVal.includes(',') || strVal.includes('\n') || strVal.includes('"')) {
        return `"${strVal}"`
      }
      return strVal
    }).join(',')
  })

  // 3. 组合 CSV 内容（添加 BOM 以支持 Excel 中文显示）
  const csvContent = '\uFEFF' + [headers, ...rows].join('\n')

  // 4. 创建 Blob 并触发下载
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}_${new Date().getTime()}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
