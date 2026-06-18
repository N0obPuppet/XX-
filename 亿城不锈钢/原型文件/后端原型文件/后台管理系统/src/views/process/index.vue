<template>
  <div class="process-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>加工单管理</span>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>导出数据
          </el-button>
        </div>
      </template>

      <!-- 搜索栏 -->
      <el-form :model="queryParams" inline class="search-form">
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="待受理" :value="0" />
            <el-option label="已报价" :value="1" />
            <el-option label="生产中" :value="2" />
            <el-option label="已完成" :value="3" />
            <el-option label="已发货" :value="4" />
          </el-select>
        </el-form-item>
        <el-form-item label="关键词">
          <el-input v-model="queryParams.keyword" placeholder="单号/联系人/电话" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 加工单表格 -->
      <el-table :data="processList" v-loading="loading" border>
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column prop="order_no" label="加工单号" width="150" />
        <el-table-column prop="process_types" label="加工类型" min-width="150">
          <template #default="{ row }">
            <el-tag v-for="type in row.process_types" :key="type" size="small" style="margin-right: 5px">
              {{ type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="material" label="材质" width="120" />
        <el-table-column prop="quantity" label="数量" width="80" align="right" />
        <el-table-column prop="contact_name" label="联系人" width="100" />
        <el-table-column prop="contact_phone" label="联系电话" width="130" />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{ getStatusText(row.status) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="提交时间" width="150">
          <template #default="{ row }">
            {{ formatDateTime(row.create_time) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleDetail(row)">详情</el-button>
            <el-button v-if="row.status === 0" type="success" link @click="handleQuote(row)">
              报价
            </el-button>
            <el-button v-if="row.status === 1" type="warning" link @click="handleUpdateStatus(row, 2)">
              开始生产
            </el-button>
            <el-button v-if="row.status === 2" type="success" link @click="handleUpdateStatus(row, 3)">
              完成
            </el-button>
            <el-button v-if="row.status === 3" type="primary" link @click="handleUpdateStatus(row, 4)">
              发货
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination">
        <el-pagination v-model:current-page="queryParams.page" v-model:page-size="queryParams.page_size" :total="total"
          :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange" @current-change="handleCurrentChange" />
      </div>
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="加工单详情" width="700px">
      <el-descriptions :column="2" border>
        <el-descriptions-item label="加工单号">{{ currentRow?.order_no }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatDateTime(currentRow?.create_time) }}</el-descriptions-item>
        <el-descriptions-item label="加工类型" :span="2">
          <el-tag v-for="type in currentRow?.process_types" :key="type" style="margin-right: 5px">
            {{ type }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="材质">{{ currentRow?.material }}</el-descriptions-item>
        <el-descriptions-item label="规格">{{ currentRow?.specification || '-' }}</el-descriptions-item>
        <el-descriptions-item label="数量">{{ currentRow?.quantity }}</el-descriptions-item>
        <el-descriptions-item label="公差要求">{{ currentRow?.tolerance || '-' }}</el-descriptions-item>
        <el-descriptions-item label="表面要求">{{ currentRow?.surface_req || '-' }}</el-descriptions-item>
        <el-descriptions-item label="交货日期">{{ currentRow?.delivery_date || '-' }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentRow?.contact_name }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentRow?.contact_phone }}</el-descriptions-item>
        <el-descriptions-item label="公司名称" :span="2">{{ currentRow?.company_name || '-' }}</el-descriptions-item>
        <el-descriptions-item label="用途说明" :span="2">{{ currentRow?.usage || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注需求" :span="2">{{ currentRow?.remark || '-' }}</el-descriptions-item>
        <el-descriptions-item label="当前状态" :span="2">
          <el-tag :type="getStatusType(currentRow?.status)">{{ getStatusText(currentRow?.status) }}</el-tag>
        </el-descriptions-item>
        <template v-if="currentRow?.status >= 1">
          <el-descriptions-item label="报价金额" :span="2">
            <span style="color: #f56c6c; font-weight: bold;">¥{{ currentRow?.quoted_price?.toFixed(2) }}</span>
          </el-descriptions-item>
          <el-descriptions-item label="报价备注" :span="2">{{ currentRow?.quoted_remark || '-' }}</el-descriptions-item>
          <el-descriptions-item label="报价时间" :span="2">{{ formatDateTime(currentRow?.quoted_time) }}</el-descriptions-item>
        </template>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 报价对话框 -->
    <el-dialog v-model="quoteVisible" title="加工单报价" width="500px">
      <el-form ref="quoteFormRef" :model="quoteForm" :rules="quoteRules" label-width="100px">
        <el-form-item label="加工单号">
          <span>{{ currentRow?.order_no }}</span>
        </el-form-item>
        <el-form-item label="加工类型">
          <el-tag v-for="type in currentRow?.process_types" :key="type" style="margin-right: 5px">
            {{ type }}
          </el-tag>
        </el-form-item>
        <el-form-item label="材质">{{ currentRow?.material }}</el-form-item>
        <el-form-item label="报价金额" prop="quoted_price">
          <el-input-number v-model="quoteForm.quoted_price" :min="0" :precision="2" style="width: 100%" />
        </el-form-item>
        <el-form-item label="报价备注" prop="quoted_remark">
          <el-input v-model="quoteForm.quoted_remark" type="textarea" :rows="3" placeholder="请输入报价备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="quoteVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitQuote">确认报价</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Download, Search } from '@element-plus/icons-vue'
import { getProcessList, updateProcessStatus } from '@/api/process'
import type { ProcessOrder, ProcessQuery } from '@/api/process'
import { exportToCsv } from '@/utils/export'

const loading = ref(false)
const processList = ref<ProcessOrder[]>([])
const total = ref(0)
const detailVisible = ref(false)
const quoteVisible = ref(false)
const currentRow = ref<ProcessOrder | null>(null)
const quoteFormRef = ref()

const queryParams = reactive<ProcessQuery>({
  page: 1,
  page_size: 10,
  status: undefined,
  keyword: ''
})

const quoteForm = reactive({
  quoted_price: 0,
  quoted_remark: ''
})

const quoteRules = {
  quoted_price: [{ required: true, message: '请输入报价金额', trigger: 'blur' }]
}

// 状态映射
const getStatusType = (status: number | undefined) => {
  const map: Record<number, string> = {
    0: 'warning',
    1: 'success',
    2: 'primary',
    3: 'success',
    4: 'info'
  }
  return map[status || 0] || ''
}

const getStatusText = (status: number | undefined) => {
  const map: Record<number, string> = {
    0: '待受理',
    1: '已报价',
    2: '生产中',
    3: '已完成',
    4: '已发货'
  }
  return map[status || 0] || '未知'
}

// 格式化日期时间
const formatDateTime = (datetime: string | undefined) => {
  if (!datetime) return '-'
  return new Date(datetime).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const fetchProcessList = async () => {
  loading.value = true
  try {
    const res = await getProcessList(queryParams)
    processList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取加工单列表失败:', error)
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchProcessList()
}

const handleReset = () => {
  queryParams.status = undefined
  queryParams.keyword = ''
  queryParams.page = 1
  handleSearch()
}

const handleSizeChange = (val: number) => {
  queryParams.page_size = val
  fetchProcessList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  fetchProcessList()
}

const handleDetail = (row: ProcessOrder) => {
  currentRow.value = row
  detailVisible.value = true
}

const handleQuote = (row: ProcessOrder) => {
  currentRow.value = row
  quoteForm.quoted_price = 0
  quoteForm.quoted_remark = ''
  quoteVisible.value = true
}

const handleSubmitQuote = async () => {
  if (!quoteFormRef.value) return

  await quoteFormRef.value.validate(async (valid: boolean) => {
    if (!valid) return

    if (!quoteForm.quoted_price || quoteForm.quoted_price <= 0) {
      ElMessage.warning('请输入有效的报价金额')
      return
    }

    try {
      await updateProcessStatus(
        currentRow.value!.id!,
        1,
        quoteForm.quoted_price,
        quoteForm.quoted_remark
      )
      ElMessage.success('报价成功')
      quoteVisible.value = false
      fetchProcessList()
    } catch (error) {
      console.error('报价失败:', error)
      ElMessage.error('报价失败')
    }
  })
}

const handleUpdateStatus = async (row: ProcessOrder, status: number) => {
  const statusText = getStatusText(status)
  try {
    await ElMessageBox.confirm(
      `确定要将该加工单状态更新为"${statusText}"吗？`,
      '确认更新',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await updateProcessStatus(row.id!, status)
    ElMessage.success('状态更新成功')
    fetchProcessList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('状态更新失败:', error)
      ElMessage.error('状态更新失败')
    }
  }
}

const handleExport = async () => {
  try {
    // 导出当前过滤条件下的前 1000 条数据
    const res = await getProcessList({ ...queryParams, page: 1, page_size: 1000 })
    const data = res.list || []
    
    if (data.length === 0) {
      ElMessage.warning('没有可导出的数据')
      return
    }

    const columns = [
      { key: 'order_no', title: '加工单号' },
      { key: 'process_types_text', title: '加工类型' },
      { key: 'material', title: '材质' },
      { key: 'specification', title: '规格' },
      { key: 'quantity', title: '数量' },
      { key: 'tolerance', title: '公差要求' },
      { key: 'surface_req', title: '表面要求' },
      { key: 'contact_name', title: '联系人' },
      { key: 'contact_phone', title: '联系电话' },
      { key: 'company_name', title: '公司名称' },
      { key: 'delivery_date', title: '交货日期' },
      { key: 'status_text', title: '状态' },
      { key: 'quoted_price', title: '报价金额' },
      { key: 'create_time_text', title: '提交时间' }
    ]

    // 格式化导出的数据内容
    const exportData = data.map((item: any) => ({
      ...item,
      process_types_text: Array.isArray(item.process_types) ? item.process_types.join('、') : (item.process_type || '-'),
      status_text: getStatusText(item.status),
      create_time_text: formatDateTime(item.create_time),
      quoted_price: (item.quoted_price !== null && item.quoted_price !== undefined) ? `¥${Number(item.quoted_price).toFixed(2)}` : '-'
    }))

    exportToCsv(exportData, columns, '加工单列表')
    ElMessage.success('导出成功')
  } catch (error) {
    console.error('导出失败:', error)
    ElMessage.error('导出失败')
  }
}

onMounted(() => {
  fetchProcessList()
})
</script>

<style scoped>
.process-page {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}

.pagination {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
