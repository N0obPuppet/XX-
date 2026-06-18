<template>
  <div class="stock-page">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>现货库存管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>添加库存
          </el-button>
        </div>
      </template>
      
      <!-- 搜索栏 -->
      <el-form :model="queryParams" inline class="search-form">
        <el-form-item label="材质">
          <el-input v-model="queryParams.material" placeholder="请输入材质" clearable style="width: 120px" />
        </el-form-item>
        <el-form-item label="仓库">
          <el-select v-model="queryParams.warehouse" placeholder="请选择仓库" clearable style="width: 120px">
            <el-option label="一号仓库" value="一号仓库" />
            <el-option label="二号仓库" value="二号仓库" />
            <el-option label="三号仓库" value="三号仓库" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="在售" :value="1" />
            <el-option label="售罄" :value="0" />
          </el-select>
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>搜索
          </el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
      
      <!-- 库存表格 -->
      <el-table :data="stockList" v-loading="loading" border>
        <el-table-column type="index" width="50" label="序号" />
        <el-table-column prop="material" label="材质" width="100" />
        <el-table-column prop="specification" label="规格" min-width="150" />
        <el-table-column prop="quantity" label="库存数量" width="120" align="right">
          <template #default="{ row }">
            {{ row.quantity }} {{ row.unit || '吨' }}
          </template>
        </el-table-column>
        <el-table-column prop="price" label="参考单价" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.price ? parseFloat(row.price).toFixed(2) : '0.00' }}
          </template>
        </el-table-column>
        <el-table-column prop="min_order" label="最小起订" width="100" align="right">
          <template #default="{ row }">
            {{ row.min_order || 1 }} {{ row.unit || '吨' }}
          </template>
        </el-table-column>
        <el-table-column prop="can_retail" label="可零切" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.can_retail === 1 ? 'success' : 'danger'">
              {{ row.can_retail === 1 ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库位置" width="100" />
        <el-table-column prop="status" label="状态" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 1 ? 'success' : 'info'">
              {{ row.status === 1 ? '在售' : '售罄' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" fixed="right">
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
    
    <!-- 添加/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑库存' : '添加库存'"
      width="700px"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="关联产品" prop="product_id">
              <el-select v-model="form.product_id" placeholder="请选择产品" style="width: 100%" filterable>
                <el-option
                  v-for="item in productList"
                  :key="item.id"
                  :label="item.name"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="材质" prop="material">
              <el-input v-model="form.material" placeholder="如：304、316L" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="规格" prop="specification">
              <el-input v-model="form.specification" placeholder="如：2.0×1219×2438" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="仓库位置" prop="warehouse">
              <el-select v-model="form.warehouse" placeholder="请选择仓库" style="width: 100%">
                <el-option label="一号仓库" value="一号仓库" />
                <el-option label="二号仓库" value="二号仓库" />
                <el-option label="三号仓库" value="三号仓库" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8">
            <el-form-item label="库存数量" prop="quantity">
              <el-input-number v-model="form.quantity" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="单位" prop="unit">
              <el-select v-model="form.unit" placeholder="请选择单位" style="width: 100%">
                <el-option label="吨" value="吨" />
                <el-option label="千克" value="千克" />
                <el-option label="米" value="米" />
                <el-option label="支" value="支" />
                <el-option label="张" value="张" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="参考单价" prop="price">
              <el-input-number v-model="form.price" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="最小起订量" prop="min_order">
              <el-input-number v-model="form.min_order" :min="0" :precision="2" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="可零切" prop="can_retail">
              <el-radio-group v-model="form.can_retail">
                <el-radio :label="1">是</el-radio>
                <el-radio :label="0">否</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :label="1">在售</el-radio>
                <el-radio :label="0">售罄</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search } from '@element-plus/icons-vue'
import { getStockList, createStock, updateStock, deleteStock } from '@/api/stock'
import { getProductList } from '@/api/product'
import type { Stock, StockQuery } from '@/api/stock'

const loading = ref(false)
const stockList = ref<Stock[]>([])
const productList = ref<any[]>([])
const total = ref(0)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentId = ref<number | null>(null)
const formRef = ref()

const queryParams = reactive<StockQuery>({
  page: 1,
  page_size: 10,
  material: '',
  warehouse: '',
  status: undefined
})

const form = reactive({
  product_id: undefined as number | undefined,
  material: '',
  specification: '',
  warehouse: '',
  quantity: 0,
  unit: '吨',
  price: 0,
  min_order: 1,
  can_retail: 1,
  status: 1
})

const rules = {
  product_id: [{ required: true, message: '请选择关联产品', trigger: 'change' }],
  material: [{ required: true, message: '请输入材质', trigger: 'blur' }],
  specification: [{ required: true, message: '请输入规格', trigger: 'blur' }],
  warehouse: [{ required: true, message: '请选择仓库', trigger: 'change' }],
  quantity: [{ required: true, message: '请输入库存数量', trigger: 'blur' }],
  unit: [{ required: true, message: '请选择单位', trigger: 'change' }]
}

const fetchStockList = async () => {
  loading.value = true
  try {
    const res = await getStockList(queryParams)
    console.log('库存列表返回:', res)
    console.log('列表数据:', res.list)
    console.log('列表长度:', res.list?.length)
    stockList.value = res.list || []
    total.value = res.total || 0
    console.log('赋值后 stockList:', stockList.value)
  } catch (error) {
    console.error('获取库存列表失败:', error)
    stockList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const fetchProductList = async () => {
  try {
    const res = await getProductList({ page: 1, page_size: 1000, status: 1 })
    productList.value = res.list || []
  } catch (error) {
    console.error(error)
  }
}

const handleSearch = () => {
  queryParams.page = 1
  fetchStockList()
}

const handleReset = () => {
  queryParams.material = ''
  queryParams.warehouse = ''
  queryParams.status = undefined
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  currentId.value = null
  Object.assign(form, {
    product_id: undefined,
    material: '',
    specification: '',
    warehouse: '',
    quantity: 0,
    unit: '吨',
    price: 0,
    min_order: 1,
    can_retail: 1,
    status: 1
  })
  fetchProductList()
  dialogVisible.value = true
}

const handleEdit = (row: Stock) => {
  isEdit.value = true
  currentId.value = row.id || null
  Object.assign(form, {
    product_id: row.product_id,
    material: row.material,
    specification: row.specification,
    warehouse: row.warehouse,
    quantity: row.quantity,
    unit: row.unit || '吨',
    price: row.price || 0,
    min_order: row.min_order || 1,
    can_retail: row.can_retail || 1,
    status: row.status
  })
  fetchProductList()
  dialogVisible.value = true
}

const handleDelete = async (row: Stock) => {
  try {
    await ElMessageBox.confirm('确定要删除该库存记录吗？', '提示', {
      type: 'warning'
    })
    await deleteStock(row.id!)
    ElMessage.success('删除成功')
    fetchStockList()
  } catch (error) {
    // 取消删除
  }
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  try {
    if (isEdit.value && currentId.value) {
      await updateStock(currentId.value, form as Stock)
      ElMessage.success('更新成功')
    } else {
      await createStock(form as Stock)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchStockList()
  } catch (error) {
    console.error(error)
  }
}

const handleSizeChange = (val: number) => {
  queryParams.page_size = val
  fetchStockList()
}

const handleCurrentChange = (val: number) => {
  queryParams.page = val
  fetchStockList()
}

onMounted(() => {
  fetchStockList()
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
