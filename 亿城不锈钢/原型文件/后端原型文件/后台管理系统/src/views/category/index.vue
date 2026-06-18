<template>
  <div class="category-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>分类管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>添加分类
          </el-button>
        </div>
      </template>
      
      <el-table
        :data="categoryList"
        v-loading="loading"
        row-key="id"
        border
        :expand-row-keys="expandedRows"
        @expand-change="handleExpandChange"
      >
        <el-table-column type="expand" width="40">
          <template #default="{ row }">
            <div v-if="row.children && row.children.length > 0" class="sub-category-list">
              <el-table :data="row.children" border size="small">
                <el-table-column label="图标" width="60" align="center">
                  <template #default="{ row: child }">
                    <span>-</span>
                  </template>
                </el-table-column>
                <el-table-column prop="name" label="材质名称" min-width="120" />
                <el-table-column label="类型" width="80" align="center">
                  <template #default>
                    <el-tag type="success">材质</el-tag>
                  </template>
                </el-table-column>
                <el-table-column prop="sort_order" label="排序" width="60" align="center" />
                <el-table-column prop="status" label="状态" width="60" align="center">
                  <template #default="{ row: child }">
                    <el-tag :type="child.status === 1 ? 'success' : 'info'" size="small">
                      {{ child.status === 1 ? '启用' : '禁用' }}
                    </el-tag>
                  </template>
                </el-table-column>
                <el-table-column label="操作" width="120" align="center">
                  <template #default="{ row: child }">
                    <el-button type="primary" link size="small" @click="handleEdit(child)">编辑</el-button>
                    <el-button type="danger" link size="small" @click="handleDelete(child)">删除</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </div>
            <div v-else class="no-sub-category">
              <el-empty description="暂无子分类" :image-size="60" />
            </div>
          </template>
        </el-table-column>
        <el-table-column label="图标" width="80" align="center">
          <template #default="{ row }">
            <img
              v-if="row.icon"
              :src="row.icon"
              style="width: 40px; height: 40px; border-radius: 4px; object-fit: cover;"
            />
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="分类名称" min-width="150">
          <template #default="{ row }">
            <span>{{ row.name }}</span>
            <el-tag v-if="row.children && row.children.length > 0" type="info" size="small" class="child-count">
              {{ row.children.length }}个子分类
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.parent_id === 0 ? 'primary' : 'success'">
              {{ row.parent_id === 0 ? '产品类型' : '材质' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="上级分类" min-width="120">
          <template #default="{ row }">
            <span v-if="row.parent_id === 0">-</span>
            <span v-else>{{ getParentName(row.parent_id) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="80" align="center" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="200" align="center" fixed="right">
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
      :title="isEdit ? '编辑分类' : '添加分类'"
      width="500px"
    >
      <el-form :model="form" :rules="rules" ref="formRef" label-width="100px">
        <el-form-item label="分类类型" prop="parent_id">
          <el-radio-group v-model="form.parent_id" @change="handleTypeChange">
            <el-radio :label="0">产品类型（一级）</el-radio>
            <el-radio :label="1">材质（二级）</el-radio>
          </el-radio-group>
        </el-form-item>
        
        <!-- 选择上级产品类型（当是材质时） -->
        <el-form-item label="所属类型" prop="parent_id_value" v-if="form.parent_id !== 0">
          <el-select 
            v-model="form.parent_id_value" 
            placeholder="请选择所属产品类型" 
            style="width: 100%"
          >
            <el-option
              v-for="item in parentCategoryList"
              :key="item.id"
              :label="item.name"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item :label="form.parent_id === 0 ? '类型名称' : '材质名称'" prop="name">
          <el-input 
            v-model="form.name" 
            :placeholder="form.parent_id === 0 ? '如：板材、管材、棒材' : '如：304、316L、2205'" 
          />
        </el-form-item>
        
        <el-form-item label="排序号" prop="sort_order">
          <el-select 
            v-model="form.sort_order" 
            placeholder="请选择排序号"
            style="width: 100%"
          >
            <el-option
              v-for="num in availableSortNumbers"
              :key="num"
              :label="num"
              :value="num"
            />
          </el-select>
          <div class="form-tip">
            <el-text type="info">已被占用的排序号：{{ usedSortOrders.join(', ') || '无' }}</el-text>
          </div>
        </el-form-item>
        
        <!-- 图标上传（仅一级分类） -->
        <el-form-item label="分类图标" v-if="form.parent_id === 0">
          <el-upload
            class="icon-uploader"
            action="http://localhost:3000/api/upload"
            :show-file-list="false"
            :on-success="handleIconSuccess"
            :before-upload="beforeIconUpload"
            accept="image/*"
          >
            <img v-if="form.icon" :src="form.icon" class="icon-preview" />
            <el-icon v-else class="icon-uploader-icon"><Plus /></el-icon>
          </el-upload>
          <div class="form-tip">
            <el-text type="info">建议上传 100x100 像素的图片</el-text>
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
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { getCategoryList, createCategory, updateCategory, deleteCategory } from '@/api/category'
import type { Category } from '@/api/category'

const loading = ref(false)
const categoryList = ref<Category[]>([])
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref('')
const formRef = ref()
const expandedRows = ref<string[]>([])

const form = reactive({
  name: '',
  parent_id: 0,  // 0=产品类型，1=材质（临时标记）
  parent_id_value: 0,  // 实际的上级分类ID
  sort_order: 1,
  status: 1,
  icon: ''  // 分类图标
})

const rules = {
  name: [{ required: true, message: '请输入名称', trigger: 'blur' }],
  parent_id_value: [{ 
    required: true, 
    message: '请选择所属产品类型', 
    trigger: 'change',
    validator: (rule: any, value: any, callback: any) => {
      if (form.parent_id !== 0 && !value) {
        callback(new Error('请选择所属产品类型'))
      } else {
        callback()
      }
    }
  }],
  sort_order: [{ required: true, message: '请选择排序号', trigger: 'change' }]
}

// 一级分类列表（产品类型）
const parentCategoryList = computed(() => {
  return categoryList.value.filter(item => item.parent_id === 0)
})

// 获取上级分类名称
const getParentName = (parentId: number) => {
  const parent = categoryList.value.find(item => item.id === parentId)
  return parent?.name || '-'
}

// 获取当前实际parent_id
const getActualParentId = () => {
  if (form.parent_id === 0) {
    return 0  // 产品类型
  } else {
    return form.parent_id_value  // 材质的上级产品类型
  }
}

// 获取已被占用的排序号（排除当前编辑的分类）
const usedSortOrders = computed(() => {
  const actualParentId = getActualParentId()
  return categoryList.value
    .filter(item => {
      if (isEdit.value && String(item.id) === currentId.value) return false
      // 只统计同级分类的排序号
      return item.parent_id === actualParentId
    })
    .map(item => item.sort_order)
    .sort((a, b) => a - b)
})

// 可用的排序号（1-20）
const availableSortNumbers = computed(() => {
  const used = usedSortOrders.value
  const all = Array.from({ length: 20 }, (_, i) => i + 1)
  // 编辑时，当前的排序号也是可用的
  if (isEdit.value) {
    const current = categoryList.value.find(item => String(item.id) === currentId.value)
    if (current && current.sort_order) {
      return all.filter(num => !used.includes(num) || num === current.sort_order)
    }
  }
  return all.filter(num => !used.includes(num))
})

// 监听分类类型变化
const handleTypeChange = (val: number) => {
  form.parent_id_value = 0
  // 自动分配最小的可用排序号
  setTimeout(() => {
    const available = availableSortNumbers.value
    if (available.length > 0) {
      form.sort_order = available[0]
    }
  }, 0)
}

// 监听上级分类变化
watch(() => form.parent_id_value, () => {
  const available = availableSortNumbers.value
  if (available.length > 0 && !isEdit.value) {
    form.sort_order = available[0]
  }
})

const fetchCategoryList = async () => {
  loading.value = true
  try {
    const res = await getCategoryList()
    categoryList.value = res
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  currentId.value = ''
  form.name = ''
  form.parent_id = 0
  form.parent_id_value = 0
  form.sort_order = 1
  form.status = 1
  form.icon = ''
  dialogVisible.value = true
}

const handleEdit = (row: Category) => {
  isEdit.value = true
  currentId.value = String(row.id!)
  form.name = row.name
  form.sort_order = row.sort_order
  form.status = row.status
  form.icon = row.icon || ''

  if (row.parent_id === 0) {
    // 产品类型
    form.parent_id = 0
    form.parent_id_value = 0
  } else {
    // 材质
    form.parent_id = 1
    form.parent_id_value = row.parent_id
  }

  dialogVisible.value = true
}

const handleDelete = async (row: Category) => {
  try {
    await ElMessageBox.confirm('确定要删除该分类吗？', '提示', {
      type: 'warning'
    })
    await deleteCategory(row.id!)
    ElMessage.success('删除成功')
    fetchCategoryList()
  } catch (error) {
    // 取消删除
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  const actualParentId = getActualParentId()
  
  // 检查排序号是否被占用
  const isSortOrderUsed = categoryList.value.some(item => {
    if (isEdit.value && String(item.id) === currentId.value) return false
    return item.parent_id === actualParentId && item.sort_order === form.sort_order
  })
  
  if (isSortOrderUsed) {
    ElMessage.error('该排序号已被占用，请选择其他排序号')
    return
  }
  
  try {
    const submitData: any = {
      name: form.name,
      parent_id: actualParentId,
      sort_order: form.sort_order,
      status: form.status
    }

    // 一级分类才提交图标
    if (form.parent_id === 0 && form.icon) {
      submitData.icon = form.icon
    }
    
    if (isEdit.value) {
      await updateCategory(Number(currentId.value), submitData)
      ElMessage.success('更新成功')
    } else {
      await createCategory(submitData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchCategoryList()
  } catch (error) {
    console.error(error)
  }
}

// 图标上传成功
const handleIconSuccess = (response: any) => {
  if (response.code === 200) {
    form.icon = response.data.url
    ElMessage.success('图标上传成功')
  } else {
    ElMessage.error(response.message || '上传失败')
  }
}

// 图标上传前检查
const beforeIconUpload = (file: File) => {
  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    ElMessage.error('只能上传图片文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过 2MB!')
    return false
  }
  return true
}

// 处理展开变化
const handleExpandChange = (row: Category, expandedRowsList: Category[]) => {
  const rowId = String(row.id)
  if (expandedRowsList.some(item => String(item.id) === rowId)) {
    // 展开
    if (!expandedRows.value.includes(rowId)) {
      expandedRows.value.push(rowId)
    }
  } else {
    // 收起
    expandedRows.value = expandedRows.value.filter(id => id !== rowId)
  }
}

onMounted(() => {
  fetchCategoryList()
})
</script>

<style scoped>
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.form-tip {
  margin-top: 5px;
}

/* 图标上传样式 */
.icon-uploader {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 100px;
  height: 100px;
}

.icon-uploader:hover {
  border-color: var(--el-color-primary);
}

.icon-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 100px;
  height: 100px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.icon-preview {
  width: 100px;
  height: 100px;
  object-fit: cover;
  display: block;
}

.child-count {
  margin-left: 8px;
}

/* 子分类列表样式 */
.sub-category-list {
  padding: 10px 20px;
  background-color: var(--el-fill-color-light);
}

.no-sub-category {
  padding: 20px;
  text-align: center;
}
</style>
