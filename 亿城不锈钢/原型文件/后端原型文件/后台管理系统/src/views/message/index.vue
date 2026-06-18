<template>
  <div class="message-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>留言管理</span>
        </div>
      </template>
      
      <!-- 搜索栏 -->
      <el-form :model="queryParams" inline class="search-form">
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="待回复" :value="0" />
            <el-option label="已回复" :value="1" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 留言表格 -->
      <el-table :data="messageList" v-loading="loading" border>
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column prop="name" label="留言人" width="100" />
        <el-table-column prop="phone" label="联系电话" width="130" />
        <el-table-column prop="wechat" label="微信号" width="120">
          <template #default="{ row }">
            {{ row.wechat || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="content" label="留言内容" min-width="200" show-overflow-tooltip />
        <el-table-column prop="status" label="状态" width="90">
          <template #default="{ row }">
            <el-tag :type="row.status === 0 ? 'warning' : 'success'">
              {{ row.status === 0 ? '待回复' : '已回复' }}
            </el-tag>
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
            <el-button 
              v-if="row.status === 0" 
              type="success" 
              link 
              @click="handleReply(row)"
            >
              回复
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <!-- 分页 -->
      <div class="pagination">
        <el-pagination
          v-model:current-page="queryParams.page"
          v-model:page-size="queryParams.page_size"
          :total="total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="留言详情" width="600px">
      <el-descriptions :column="1" border>
        <el-descriptions-item label="留言人">{{ currentRow?.name }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentRow?.phone }}</el-descriptions-item>
        <el-descriptions-item label="微信号">{{ currentRow?.wechat || '-' }}</el-descriptions-item>
        <el-descriptions-item label="留言内容">{{ currentRow?.content }}</el-descriptions-item>
        <el-descriptions-item label="提交时间">{{ formatDateTime(currentRow?.create_time) }}</el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="currentRow?.status === 0 ? 'warning' : 'success'">
            {{ currentRow?.status === 0 ? '待回复' : '已回复' }}
          </el-tag>
        </el-descriptions-item>
        <template v-if="currentRow?.status === 1">
          <el-descriptions-item label="回复内容">{{ currentRow?.reply }}</el-descriptions-item>
          <el-descriptions-item label="回复时间">{{ formatDateTime(currentRow?.reply_time) }}</el-descriptions-item>
        </template>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
    
    <!-- 回复对话框 -->
    <el-dialog v-model="replyVisible" title="回复留言" width="500px">
      <el-form :model="replyForm" label-width="80px">
        <el-form-item label="留言人">
          <span>{{ currentRow?.name }}</span>
        </el-form-item>
        <el-form-item label="留言内容">
          <span>{{ currentRow?.content }}</span>
        </el-form-item>
        <el-form-item label="回复内容" prop="reply">
          <el-input 
            v-model="replyForm.reply" 
            type="textarea" 
            :rows="4" 
            placeholder="请输入回复内容" 
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="replyVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitReply">确认回复</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search } from '@element-plus/icons-vue'
import { getMessageList, replyMessage, deleteMessage } from '@/api/message'
import type { Message, MessageQuery } from '@/api/message'

const loading = ref(false)
const messageList = ref<Message[]>([])
const total = ref(0)
const detailVisible = ref(false)
const replyVisible = ref(false)
const currentRow = ref<Message | null>(null)

const queryParams = reactive<MessageQuery>({
  page: 1,
  page_size: 10,
  status: undefined
})

const replyForm = reactive({
  reply: ''
})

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

// 获取留言列表
const fetchMessageList = async () => {
  loading.value = true
  try {
    const res = await getMessageList(queryParams)
    messageList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取留言列表失败:', error)
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  queryParams.page = 1
  fetchMessageList()
}

// 重置
const handleReset = () => {
  queryParams.status = undefined
  queryParams.page = 1
  fetchMessageList()
}

// 分页
const handleSizeChange = (val: number) => {
  queryParams.page_size = val
  fetchMessageList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  fetchMessageList()
}

// 查看详情
const handleDetail = (row: Message) => {
  currentRow.value = row
  detailVisible.value = true
}

// 回复
const handleReply = (row: Message) => {
  currentRow.value = row
  replyForm.reply = ''
  replyVisible.value = true
}

// 提交回复
const handleSubmitReply = async () => {
  if (!replyForm.reply.trim()) {
    ElMessage.warning('请输入回复内容')
    return
  }
  
  try {
    await replyMessage(currentRow.value!.id!, replyForm.reply)
    ElMessage.success('回复成功')
    replyVisible.value = false
    fetchMessageList()
  } catch (error) {
    console.error('回复失败:', error)
    ElMessage.error('回复失败')
  }
}

// 删除
const handleDelete = async (row: Message) => {
  try {
    await ElMessageBox.confirm('确定要删除这条留言吗？', '提示', {
      type: 'warning'
    })
    await deleteMessage(row.id!)
    ElMessage.success('删除成功')
    fetchMessageList()
  } catch (error) {
    if (error !== 'cancel') {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchMessageList()
})
</script>

<style scoped>
.message-page {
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
