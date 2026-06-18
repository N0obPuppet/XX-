<template>
  <div class="product-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>产品管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>添加产品
          </el-button>
        </div>
      </template>
      
      <!-- 搜索栏 -->
      <el-form :model="queryParams" inline class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="queryParams.keyword" placeholder="产品名称/材质" clearable />
        </el-form-item>
        <el-form-item label="分类">
          <el-cascader
            v-model="categoryPath"
            :options="categoryTree"
            :props="{ value: 'id', label: 'name', children: 'children', checkStrictly: true }"
            placeholder="请选择"
            clearable
            filterable
            style="width: 180px"
            @change="handleCategoryChange"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option label="上架" :value="1" />
            <el-option label="下架" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 产品表格 -->
      <el-table :data="productList" v-loading="loading" border>
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column prop="name" label="产品名称" min-width="150" />
        <el-table-column prop="material" label="材质" width="100" />
        <el-table-column prop="specification" label="规格" min-width="150" />
        <el-table-column prop="stock_status" label="库存状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.stock_status === 1" type="success">现货</el-tag>
            <el-tag v-else type="warning">订货</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="price" label="参考价" width="120">
          <template #default="{ row }">
            {{ row.price ? `¥${row.price}` : '面议' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="(val: number) => handleStatusChange(row, val)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">编辑</el-button>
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { getProductList, deleteProduct, updateProductStatus } from '@/api/product'
import { getCategoryList } from '@/api/category'
import type { Product, ProductQuery } from '@/api/product'

const router = useRouter()
const loading = ref(false)
const productList = ref<Product[]>([])
const categoryList = ref<any[]>([])
const categoryTree = ref<any[]>([])
const categoryPath = ref<(string | number)[]>([])
const total = ref(0)

const queryParams = reactive<ProductQuery>({
  page: 1,
  page_size: 10,
  keyword: '',
  category_id: undefined,
  status: undefined
})

const fetchProductList = async () => {
  loading.value = true
  try {
    const res = await getProductList(queryParams)
    productList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const fetchCategoryList = async () => {
  try {
    const res = await getCategoryList()
    // 后端返回的已经是树形结构，直接使用
    categoryTree.value = res
  } catch (error) {
    console.error(error)
  }
}

// 处理分类筛选变化
const handleCategoryChange = (value: (string | number)[]) => {
  categoryPath.value = value
  if (value && value.length > 0) {
    queryParams.category_id = Number(value[value.length - 1])
  } else {
    queryParams.category_id = undefined
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchProductList()
}

const handleReset = () => {
  queryParams.keyword = ''
  queryParams.category_id = undefined
  queryParams.status = undefined
  handleSearch()
}

const handleAdd = () => {
  router.push('/product/add')
}

const handleEdit = (row: Product) => {
  router.push(`/product/edit/${row.id}`)
}

const handleDelete = async (row: Product) => {
  try {
    await ElMessageBox.confirm('确定要删除该产品吗？', '提示', {
      type: 'warning'
    })
    await deleteProduct(row.id!)
    ElMessage.success('删除成功')
    fetchProductList()
  } catch (error) {
    // 取消删除
  }
}

const handleStatusChange = async (row: Product, status: number) => {
  try {
    await updateProductStatus(row.id!, status)
    ElMessage.success('状态更新成功')
  } catch (error) {
    row.status = status === 1 ? 0 : 1
  }
}

const handleSizeChange = (val: number) => {
  queryParams.page_size = val
  fetchProductList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  fetchProductList()
}

onMounted(() => {
  fetchProductList()
  fetchCategoryList()
})
</script>

<style scoped>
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
