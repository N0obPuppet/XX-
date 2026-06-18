<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :span="6">
        <el-card class="stat-card" @click="$router.push('/product')">
          <div class="stat-icon" style="background: #409EFF;">
            <el-icon><Goods /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-title">产品总数</div>
            <div class="stat-value">{{ stats.productCount }}</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card" @click="$router.push('/stock')">
          <div class="stat-icon" style="background: #67C23A;">
            <el-icon><Box /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-title">现货库存</div>
            <div class="stat-value">{{ stats.stockCount }}</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card" @click="$router.push('/inquiry')">
          <div class="stat-icon" style="background: #E6A23C;">
            <el-icon><ChatDotRound /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-title">待处理询价</div>
            <div class="stat-value">{{ stats.pendingInquiry }}</div>
          </div>
        </el-card>
      </el-col>
      
      <el-col :span="6">
        <el-card class="stat-card" @click="$router.push('/process')">
          <div class="stat-icon" style="background: #F56C6C;">
            <el-icon><Tools /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-title">待处理加工单</div>
            <div class="stat-value">{{ stats.pendingProcess }}</div>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 快捷操作 -->
    <el-row :gutter="20" class="quick-actions">
      <el-col :span="24">
        <el-card>
          <template #header>
            <span>快捷操作</span>
          </template>
          <div class="action-list">
            <el-button type="primary" @click="$router.push('/product/add')">
              <el-icon><Plus /></el-icon>添加产品
            </el-button>
            <el-button type="success" @click="$router.push('/stock')">
              <el-icon><Edit /></el-icon>更新库存
            </el-button>
            <el-button type="warning" @click="$router.push('/inquiry')">
              <el-icon><View /></el-icon>查看询价
            </el-button>
            <el-button type="danger" @click="$router.push('/process')">
              <el-icon><List /></el-icon>查看加工单
            </el-button>
          </div>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 最近询价单 -->
    <el-row :gutter="20" class="recent-orders">
      <el-col :span="12">
        <el-card v-loading="loadingInquiry">
          <template #header>
            <div class="card-header">
              <span>最近询价单</span>
              <el-button text @click="$router.push('/inquiry')">查看更多</el-button>
            </div>
          </template>
          <el-table :data="recentInquiries" style="width: 100%" v-if="recentInquiries.length > 0">
            <el-table-column prop="inquiry_no" label="单号" width="140" />
            <el-table-column prop="material" label="材质" min-width="100" show-overflow-tooltip />
            <el-table-column prop="contact_name" label="联系人" width="90" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="getInquiryStatusType(row.status)" size="small">{{ getInquiryStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="create_time" label="时间" width="130">
              <template #default="{ row }">
                {{ formatDateTime(row.create_time) }}
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无询价单" />
        </el-card>
      </el-col>
      
      <el-col :span="12">
        <el-card v-loading="loadingProcess">
          <template #header>
            <div class="card-header">
              <span>最近加工单</span>
              <el-button text @click="$router.push('/process')">查看更多</el-button>
            </div>
          </template>
          <el-table :data="recentProcesses" style="width: 100%" v-if="recentProcesses.length > 0">
            <el-table-column prop="order_no" label="单号" width="140" />
            <el-table-column prop="process_types" label="加工类型" min-width="120">
              <template #default="{ row }">
                <el-tag v-for="type in parseProcessTypes(row.process_types)" :key="type" size="small" style="margin-right: 3px;">
                  {{ type }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="contact_name" label="联系人" width="90" />
            <el-table-column prop="status" label="状态" width="80">
              <template #default="{ row }">
                <el-tag :type="getProcessStatusType(row.status)" size="small">{{ getProcessStatusText(row.status) }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="create_time" label="时间" width="130">
              <template #default="{ row }">
                {{ formatDateTime(row.create_time) }}
              </template>
            </el-table-column>
          </el-table>
          <el-empty v-else description="暂无加工单" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Goods, Box, ChatDotRound, Tools, Plus, Edit, View, List } from '@element-plus/icons-vue'
import { getProductList } from '@/api/product'
import { getStockList } from '@/api/stock'
import { getInquiryList } from '@/api/inquiry'
import { getProcessList } from '@/api/process'

const loadingInquiry = ref(false)
const loadingProcess = ref(false)

const stats = ref({
  productCount: 0,
  stockCount: 0,
  pendingInquiry: 0,
  pendingProcess: 0
})

const recentInquiries = ref<any[]>([])
const recentProcesses = ref<any[]>([])

// 询价单状态映射
const getInquiryStatusType = (status: number) => {
  const map: Record<number, string> = { 0: 'warning', 1: 'success', 2: 'info' }
  return map[status] || ''
}

const getInquiryStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '待报价', 1: '已报价', 2: '已关闭' }
  return map[status] || '未知'
}

// 加工单状态映射
const getProcessStatusType = (status: number) => {
  const map: Record<number, string> = { 0: 'warning', 1: 'primary', 2: 'success', 3: 'info', 4: 'danger' }
  return map[status] || ''
}

const getProcessStatusText = (status: number) => {
  const map: Record<number, string> = { 0: '待受理', 1: '已报价', 2: '生产中', 3: '已完成', 4: '已发货' }
  return map[status] || '未知'
}

// 解析加工类型
const parseProcessTypes = (types: any) => {
  if (!types) return []
  if (Array.isArray(types)) return types
  try {
    return JSON.parse(types)
  } catch {
    return []
  }
}

// 格式化日期时间
const formatDateTime = (datetime: string | undefined) => {
  if (!datetime) return '-'
  const date = new Date(datetime)
  return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
}

// 获取统计数据
const fetchStats = async () => {
  try {
    // 获取产品总数
    const productRes = await getProductList({ page: 1, page_size: 1 })
    stats.value.productCount = productRes.total || 0
    
    // 获取库存总数
    const stockRes = await getStockList({ page: 1, page_size: 1 })
    stats.value.stockCount = stockRes.total || 0
    
    // 获取待处理询价单数
    const inquiryRes = await getInquiryList({ page: 1, page_size: 1, status: 0 })
    stats.value.pendingInquiry = inquiryRes.total || 0
    
    // 获取待处理加工单数
    const processRes = await getProcessList({ page: 1, page_size: 1, status: 0 })
    stats.value.pendingProcess = processRes.total || 0
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

// 获取最近询价单
const fetchRecentInquiries = async () => {
  loadingInquiry.value = true
  try {
    const res = await getInquiryList({ page: 1, page_size: 5 })
    recentInquiries.value = res.list || []
  } catch (error) {
    console.error('获取最近询价单失败:', error)
  } finally {
    loadingInquiry.value = false
  }
}

// 获取最近加工单
const fetchRecentProcesses = async () => {
  loadingProcess.value = true
  try {
    const res = await getProcessList({ page: 1, page_size: 5 })
    recentProcesses.value = res.list || []
  } catch (error) {
    console.error('获取最近加工单失败:', error)
  } finally {
    loadingProcess.value = false
  }
}

onMounted(() => {
  fetchStats()
  fetchRecentInquiries()
  fetchRecentProcesses()
})
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  display: flex;
  align-items: center;
  padding: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 15px;
}

.stat-icon .el-icon {
  font-size: 30px;
  color: #fff;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 24px;
  font-weight: bold;
  color: #303133;
}

.quick-actions {
  margin-bottom: 20px;
}

.action-list {
  display: flex;
  gap: 15px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
