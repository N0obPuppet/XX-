<template>
  <div class="banner-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>轮播图管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>添加轮播图
          </el-button>
        </div>
      </template>
      
      <el-table :data="bannerList" v-loading="loading" border>
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column label="图片" width="200">
          <template #default="{ row }">
            <el-image
              :src="row.image"
              style="width: 150px; height: 80px"
              fit="cover"
              :preview-src-list="[row.image]"
            />
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="200" />
        <el-table-column prop="link_value" label="链接" min-width="200">
          <template #default="{ row }">
            {{ row.link_value || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="(val: number) => handleStatusChange(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" link @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑轮播图' : '添加轮播图'"
      width="600px"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="图片" prop="image">
          <el-upload
            class="avatar-uploader"
            action="/api/upload"
            :show-file-list="false"
            :http-request="handleCustomUpload"
            :before-upload="beforeUpload"
          >
            <img v-if="form.image" :src="form.image" class="avatar" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="upload-tip">建议尺寸：750×350像素</div>
        </el-form-item>
        <el-form-item label="链接">
          <el-input v-model="form.link_value" placeholder="请输入跳转链接（可选）" />
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input-number 
            v-model="form.sort_order" 
            :min="0" 
            style="width: 100%" 
            @change="checkSortOrder"
          />
          <div v-if="sortOrderWarning" class="sort-warning">
            <el-icon><Warning /></el-icon>
            <span>该排序值已被占用，请更换</span>
          </div>
          <div class="sort-hint">
            已占用排序：{{ usedSortOrders.join(', ') || '无' }}
          </div>
        </el-form-item>
        <el-form-item label="状态">
          <el-radio-group v-model="form.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Warning } from '@element-plus/icons-vue'
import { getBannerList, createBanner, updateBanner, deleteBanner, updateBannerStatus } from '@/api/banner'
import type { Banner } from '@/api/banner'
import axios from 'axios'

const loading = ref(false)
const bannerList = ref<Banner[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref('')
const formRef = ref()
const sortOrderWarning = ref(false)

// 计算已占用的排序值（排除当前编辑的轮播图）
const usedSortOrders = computed(() => {
  return bannerList.value
    .filter(item => item.id !== Number(currentId.value))
    .map(item => item.sort_order)
    .sort((a, b) => a - b)
})

const form = reactive({
  title: '',
  image: '',
  link_type: 0,
  link_value: '',
  sort_order: 0,
  status: 1
})

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  image: [{ required: true, message: '请上传图片', trigger: 'change' }],
  sort_order: [{ required: true, message: '请输入排序', trigger: 'blur' }]
}

const fetchBannerList = async () => {
  loading.value = true
  try {
    const res = await getBannerList()
    bannerList.value = res
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  currentId.value = ''
  sortOrderWarning.value = false
  form.title = ''
  form.image = ''
  form.link_type = 0
  form.link_value = ''
  // 自动计算下一个可用排序值
  form.sort_order = calculateNextSortOrder()
  form.status = 1
  dialogVisible.value = true
}

// 计算下一个可用的排序值
const calculateNextSortOrder = () => {
  if (usedSortOrders.value.length === 0) return 0
  // 找到最大排序值 + 1
  return Math.max(...usedSortOrders.value) + 1
}

// 检查排序值是否被占用
const checkSortOrder = (value: number) => {
  if (value === undefined || value === null) return
  
  // 检查是否被其他轮播图占用（排除当前编辑的）
  const isUsed = bannerList.value.some(item => 
    item.sort_order === value && item.id !== Number(currentId.value)
  )
  
  sortOrderWarning.value = isUsed
}

const handleEdit = (row: any) => {
  isEdit.value = true
  currentId.value = row.id!
  sortOrderWarning.value = false
  form.title = row.title
  form.image = row.image
  form.link_type = row.link_type || 0
  form.link_value = row.link_value || ''
  form.sort_order = row.sort_order || 0
  form.status = row.status
  dialogVisible.value = true
}

const handleDelete = async (row: Banner) => {
  try {
    await ElMessageBox.confirm('确定要删除该轮播图吗？', '提示', {
      type: 'warning'
    })
    await deleteBanner(row.id!)
    ElMessage.success('删除成功')
    fetchBannerList()
  } catch (error) {
    // 取消删除
  }
}

const handleStatusChange = async (row: Banner, status: number) => {
  try {
    await updateBannerStatus(row.id!, status)
    ElMessage.success('状态更新成功')
  } catch (error) {
    row.status = status === 1 ? 0 : 1
  }
}

const handleUploadSuccess = (response: any) => {
  if (response && response.data && response.data.url) {
    form.image = response.data.url
    ElMessage.success('上传成功')
  } else {
    ElMessage.success('上传成功（本地预览）')
  }
}

// 使用真实上传方法
const handleCustomUpload = async (options: any) => {
  const { file, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('file', file)
  
  try {
    const res = await axios.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    if (res.data.code === 200) {
      onSuccess(res.data, file)
      handleUploadSuccess(res.data)
    } else {
      ElMessage.error(res.data.message || '上传失败')
      onError(new Error(res.data.message))
    }
  } catch (error) {
    console.error('上传出错:', error)
    ElMessage.error('网络连接失败，请确保后端服务已启动')
    onError(error)
  }
}

const beforeUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPG) {
    ElMessage.error('上传图片只能是 JPG/PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  return isJPG && isLt2M
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  // 检查排序值是否被占用
  if (sortOrderWarning.value) {
    ElMessage.error('该排序值已被占用，请选择其他排序值')
    return
  }
  
  try {
    // 构建提交数据
    const submitData = {
      title: form.title,
      image: form.image,
      link_type: form.link_type || 0,
      link_value: form.link_value || '',
      sort_order: form.sort_order || 0,
      status: form.status
    }
    
    if (isEdit.value) {
      await updateBanner(Number(currentId.value), submitData)
      ElMessage.success('更新成功')
    } else {
      await createBanner(submitData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchBannerList()
  } catch (error) {
    console.error(error)
  }
}

onMounted(() => {
  fetchBannerList()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.avatar-uploader {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 300px;
  height: 140px;
}

.avatar-uploader:hover {
  border-color: var(--el-color-primary);
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 300px;
  height: 140px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar {
  width: 300px;
  height: 140px;
  display: block;
  object-fit: cover;
}

.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

.sort-warning {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 8px;
  display: flex;
  align-items: center;
  gap: 4px;
}

.sort-hint {
  color: #909399;
  font-size: 12px;
  margin-top: 8px;
}
</style>
