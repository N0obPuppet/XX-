<template>
  <div class="product-edit">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>{{ isEdit ? '编辑产品' : '添加产品' }}</span>
        </div>
      </template>
      
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="100px"
        class="product-form"
      >
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="产品名称" prop="name">
              <el-input v-model="form.name" placeholder="请输入产品名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="产品分类" prop="category_id">
              <el-cascader
                v-model="categoryPath"
                :options="categoryTree"
                :props="{ value: 'id', label: 'name', children: 'children' }"
                placeholder="请选择产品类型 / 材质"
                style="width: 100%"
                @change="handleCategoryChange"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="材质" prop="material">
              <el-select
                v-model="form.material"
                :placeholder="form.category_id ? '请选择或输入材质' : '请先选择产品分类'"
                :disabled="!form.category_id"
                filterable
                allow-create
                default-first-option
                style="width: 100%"
              >
                <el-option
                  v-for="item in materialOptions"
                  :key="item"
                  :label="item"
                  :value="item"
                />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="规格" prop="specification">
              <el-input v-model="form.specification" placeholder="如：2.0×1219×2438（选填）" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="执行标准" prop="standard">
              <el-input v-model="form.standard" placeholder="如：GB/T 3280" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="表面处理" prop="surface">
              <el-select v-model="form.surface" placeholder="请选择" style="width: 100%">
                <el-option label="2B" value="2B" />
                <el-option label="BA" value="BA" />
                <el-option label="NO.1" value="NO.1" />
                <el-option label="拉丝" value="拉丝" />
                <el-option label="镜面" value="镜面" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="价格类型" prop="price_type">
              <el-radio-group v-model="form.price_type">
                <el-radio :label="0">面议</el-radio>
                <el-radio :label="1">参考价</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="参考价格" prop="price">
              <el-input-number
                v-model="form.price"
                :disabled="form.price_type === 0"
                :precision="2"
                :min="0"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="库存状态" prop="stock_status">
              <el-radio-group v-model="form.stock_status">
                <el-radio :label="1">现货</el-radio>
                <el-radio :label="0">订货</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="上架状态" prop="status">
              <el-radio-group v-model="form.status">
                <el-radio :label="1">上架</el-radio>
                <el-radio :label="0">下架</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="产品图片">
          <el-upload
            action="/api/upload"
            list-type="picture-card"
            v-model:file-list="fileList"
            :http-request="handleCustomUpload"
            :before-upload="beforeUpload"
            :on-remove="handleRemove"
            :on-success="handleUploadSuccess"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        
        <el-form-item label="产品描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入产品描述"
          />
        </el-form-item>

        <!-- 资料文档上传 -->
        <el-form-item label="资料文档">
          <div class="document-section">
            <!-- 质保书 -->
            <div class="document-item">
              <span class="doc-label">质保书：</span>
              <el-upload
                action="/api/upload"
                :show-file-list="false"
                :http-request="(options) => handleDocUpload(options, 'quality_cert')"
                accept=".pdf,.doc,.docx"
              >
                <el-button type="primary" link>
                  <el-icon><Upload /></el-icon>
                  {{ form.quality_cert ? '重新上传' : '点击上传' }}
                </el-button>
              </el-upload>
              <el-link v-if="form.quality_cert" type="success" :href="form.quality_cert" target="_blank" class="doc-link">
                <el-icon><Document /></el-icon> 查看
              </el-link>
              <el-button v-if="form.quality_cert" type="danger" link @click="removeDoc('quality_cert')">
                <el-icon><Delete /></el-icon> 删除
              </el-button>
            </div>

            <!-- 产品说明书 -->
            <div class="document-item">
              <span class="doc-label">产品说明书：</span>
              <el-upload
                action="/api/upload"
                :show-file-list="false"
                :http-request="(options) => handleDocUpload(options, 'manual_doc')"
                accept=".pdf,.doc,.docx"
              >
                <el-button type="primary" link>
                  <el-icon><Upload /></el-icon>
                  {{ form.manual_doc ? '重新上传' : '点击上传' }}
                </el-button>
              </el-upload>
              <el-link v-if="form.manual_doc" type="success" :href="form.manual_doc" target="_blank" class="doc-link">
                <el-icon><Document /></el-icon> 查看
              </el-link>
              <el-button v-if="form.manual_doc" type="danger" link @click="removeDoc('manual_doc')">
                <el-icon><Delete /></el-icon> 删除
              </el-button>
            </div>

            <!-- 检测报告 -->
            <div class="document-item">
              <span class="doc-label">检测报告：</span>
              <el-upload
                action="/api/upload"
                :show-file-list="false"
                :http-request="(options) => handleDocUpload(options, 'test_report')"
                accept=".pdf,.doc,.docx"
              >
                <el-button type="primary" link>
                  <el-icon><Upload /></el-icon>
                  {{ form.test_report ? '重新上传' : '点击上传' }}
                </el-button>
              </el-upload>
              <el-link v-if="form.test_report" type="success" :href="form.test_report" target="_blank" class="doc-link">
                <el-icon><Document /></el-icon> 查看
              </el-link>
              <el-button v-if="form.test_report" type="danger" link @click="removeDoc('test_report')">
                <el-icon><Delete /></el-icon> 删除
              </el-button>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="技术参数">
          <div class="params-list">
            <div v-for="(param, index) in paramList" :key="index" class="param-item">
              <el-input v-model="param.key" placeholder="参数名" style="width: 150px" />
              <el-input v-model="param.value" placeholder="参数值" style="width: 200px; margin: 0 10px" />
              <el-button type="danger" link @click="removeParam(index)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
            <el-button type="primary" link @click="addParam">
              <el-icon><Plus /></el-icon>添加参数
            </el-button>
          </div>
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">保存</el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Plus, Delete, Upload, Document } from '@element-plus/icons-vue'
import { createProduct, updateProduct, getProductDetail } from '@/api/product'
import { getCategoryList } from '@/api/category'
import type { Product } from '@/api/product'
import type { UploadFile } from 'element-plus'
import axios from 'axios'

const route = useRoute()
const router = useRouter()
const formRef = ref()
const API_BASE = 'http://localhost:3000'

const isEdit = computed(() => !!route.params.id)
const productId = computed(() => route.params.id as string)

const form = reactive<Product & { quality_cert?: string; manual_doc?: string; test_report?: string }>({
  name: '',
  category_id: 0,
  material: '',
  specification: '',
  standard: '',
  surface: '',
  price_type: 0,
  price: undefined,
  stock_status: 1,
  images: [],
  description: '',
  params: {},
  status: 1,
  quality_cert: '',
  manual_doc: '',
  test_report: ''
})

const categoryList = ref<any[]>([])
const categoryTree = ref<any[]>([])
const categoryPath = ref<(string | number)[]>([])
const fileList = ref<any[]>([])
const paramList = ref<{ key: string; value: string }[]>([])
const materialOptions = ref<string[]>([])

// 构建分类树
const buildCategoryTree = (list: any[]) => {
  const tree: any[] = []
  const map: Record<string, any> = {}
  
  // 先创建所有节点的映射
  list.forEach(item => {
    map[item.id] = { ...item, children: [] }
  })
  
  // 构建树形结构
  list.forEach(item => {
    if (item.parent_id === 0) {
      // 一级分类
      tree.push(map[item.id])
    } else {
      // 二级分类，添加到父分类的children中
      if (map[item.parent_id]) {
        map[item.parent_id].children.push(map[item.id])
      }
    }
  })
  
  return tree
}

// 处理级联选择器变化
const handleCategoryChange = (value: (string | number)[]) => {
  categoryPath.value = value
  if (value && value.length > 0) {
    // 取最后一个选中的作为category_id
    form.category_id = Number(value[value.length - 1])
  } else {
    form.category_id = 0
    form.material = ''
  }
}

// 从分类数据中提取材质列表
const getMaterialsFromCategory = (categoryId: string | number): string[] => {
  if (!categoryId) return []
  
  // 找到选中的分类
  const selectedCategory = categoryList.value.find(c => String(c.id) === String(categoryId))
  if (!selectedCategory) return []
  
  // 如果选的是一级分类，获取其子分类（材质）
  if (selectedCategory.parent_id === 0) {
    // 从所有分类中找到该一级分类的子分类
    const materials = categoryList.value
      .filter(c => c.parent_id === selectedCategory.id)
      .map(c => c.name)
    return materials
  } else {
    // 如果选的是二级分类（材质），返回该材质名称
    return [selectedCategory.name]
  }
}

// 监听分类变化，更新材质选项
watch(() => form.category_id, (newVal) => {
  if (newVal) {
    materialOptions.value = getMaterialsFromCategory(newVal)
    // 如果当前材质不在新分类的选项中，则重置
    if (form.material && !materialOptions.value.includes(form.material)) {
      form.material = ''
    }
    // 如果只有一个材质选项，自动选中
    if (materialOptions.value.length === 1) {
      form.material = materialOptions.value[0]
    }
  } else {
    materialOptions.value = []
    form.material = ''
  }
})

const rules = {
  name: [{ required: true, message: '请输入产品名称', trigger: 'blur' }],
  category_id: [{ required: true, message: '请选择产品分类', trigger: 'change' }],
  material: [{ required: true, message: '请选择或输入材质', trigger: 'change' }]
}

// 将嵌套的分类数据扁平化
const flattenCategories = (categories: any[]): any[] => {
  const result: any[] = []
  categories.forEach(item => {
    // 添加当前分类（不包含children）
    const { children, ...rest } = item
    result.push(rest)
    // 如果有子分类，递归添加
    if (children && children.length > 0) {
      result.push(...children)
    }
  })
  return result
}

const fetchCategoryList = async () => {
  try {
    const res = await getCategoryList()
    // 直接使用返回的树形结构作为级联选择器的数据源
    categoryTree.value = res
    // 扁平化分类列表用于材质查找
    categoryList.value = flattenCategories(res)
  } catch (error) {
    console.error(error)
  }
}

const fetchProductDetail = async () => {
  if (!isEdit.value) return
  try {
    const res = await getProductDetail(Number(productId.value))
    console.log('产品详情返回:', res)
    Object.assign(form, res)
    
    // 设置分类路径
    if (res.category_id) {
      const findPath = (nodes: any[], id: number): number[] => {
        for (const node of nodes) {
          if (node.id === id) return [node.id]
          if (node.children && node.children.length > 0) {
            const childPath = findPath(node.children, id)
            if (childPath.length > 0) return [node.id, ...childPath]
          }
        }
        return []
      }
      categoryPath.value = findPath(categoryTree.value, res.category_id)
    }

    // 处理图片
    if (res.images && Array.isArray(res.images) && res.images.length > 0) {
      fileList.value = res.images.map((url: string, index: number) => {
        const normalizedUrl = url && url.startsWith('http')
          ? url
          : `${API_BASE}${String(url).startsWith('/') ? '' : '/'}${url}`
        return {
        name: `image-${index}.png`,
        url: normalizedUrl,
        status: 'success'
      }})
      console.log('fileList赋值后:', fileList.value)
    } else {
      fileList.value = []
    }
    // 处理参数
    if (res.params) {
      paramList.value = Object.entries(res.params).map(([key, value]) => ({
        key,
        value: value as string
      }))
    }
  } catch (error) {
    console.error(error)
  }
}

const handleUploadSuccess = (response: any, file: UploadFile) => {
  // 统一将上传项绑定为后端返回地址，避免提交时只拿到 blob 预览地址
  if (response?.data?.absolute_url) {
    ;(file as any).url = response.data.absolute_url
  } else if (response?.data?.url) {
    ;(file as any).url = `${API_BASE}${response.data.url.startsWith('/') ? '' : '/'}${response.data.url}`
  }
  ;(file as any).response = response
  ElMessage.success('上传成功')
}

const beforeUpload = (file: any) => {
  const isJPGorPNG = file.type === 'image/jpeg' || file.type === 'image/png'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isJPGorPNG) {
    ElMessage.error('上传图片只能是 JPG 或 PNG 格式!')
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!')
  }
  
  return isJPGorPNG && isLt2M
}

// 使用真实上传方法
const handleCustomUpload = async (options: any) => {
  const { file, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('file', file)
  
  try {
    // 直接调用 Axios 实例
    const res = await axios.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
    
    if (res.data.code === 200) {
      onSuccess(res.data, file)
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

const handleRemove = (file: UploadFile) => {
  // Element Plus 会自动从 fileList 中移除该项
  // 我们不需要手动操作 form.images
}

// 文档上传处理
const handleDocUpload = async (options: any, docType: 'quality_cert' | 'manual_doc' | 'test_report') => {
  const { file, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('file', file)

  try {
    const res = await axios.post('/api/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    if (res.data.code === 200) {
      form[docType] = res.data.data.url
      ElMessage.success('上传成功')
      onSuccess(res.data, file)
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

// 删除文档
const removeDoc = (docType: 'quality_cert' | 'manual_doc' | 'test_report') => {
  form[docType] = ''
  ElMessage.success('已删除')
}

const addParam = () => {
  paramList.value.push({ key: '', value: '' })
}

const removeParam = (index: number) => {
  paramList.value.splice(index, 1)
}

const handleSubmit = async () => {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return
  
  // 从 fileList 中提取有效的图片 URL 并同步到 form.images
  // 过滤掉还未上传成功或没有 URL 的项
  form.images = fileList.value
    .map(file => {
      // 如果是刚上传成功的，URL 在 response 中
      if (file.response && file.response.data && file.response.data.url) {
        return file.response.data.url
      }
      // 如果是编辑时加载的旧图片，URL 在 url 属性中
      return file.url
    })
    .filter(url => url && typeof url === 'string' && url.trim() !== '' && !url.startsWith('blob:'))

  // 构建参数对象
  form.params = paramList.value.reduce((acc, { key, value }) => {
    if (key) acc[key] = value
    return acc
  }, {} as Record<string, string>)
  
  try {
    if (isEdit.value) {
      await updateProduct(productId.value, form)
      ElMessage.success('更新成功')
    } else {
      await createProduct(form)
      ElMessage.success('添加成功')
    }
    router.push('/product')
  } catch (error) {
    console.error(error)
  }
}

const handleCancel = () => {
  router.back()
}

onMounted(async () => {
  await fetchCategoryList()
  await fetchProductDetail()
})
</script>

<style scoped>
.card-header {
  font-weight: bold;
}

.product-form {
  max-width: 900px;
  margin: 0 auto;
}

.params-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.param-item {
  display: flex;
  align-items: center;
}

.document-section {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.document-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.doc-label {
  width: 100px;
  font-weight: 500;
  color: #606266;
}

.doc-link {
  margin-left: 10px;
}
</style>
