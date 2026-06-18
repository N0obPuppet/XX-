<template>
  <div class="settings-page">
    <el-row :gutter="20">
      <!-- 公司信息设置 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>公司信息设置</span>
          </template>
          <el-form :model="companyForm" label-width="100px">
            <el-form-item label="公司名称">
              <el-input v-model="companyForm.name" placeholder="请输入公司名称" />
            </el-form-item>
            <el-form-item label="公司地址">
              <el-input v-model="companyForm.address" placeholder="请输入公司地址" />
            </el-form-item>
            <el-form-item label="联系电话">
              <el-input v-model="companyForm.phone" placeholder="请输入联系电话" />
            </el-form-item>
            <el-form-item label="公司邮箱">
              <el-input v-model="companyForm.email" placeholder="请输入公司邮箱" />
            </el-form-item>
            <el-form-item label="公司简介">
              <el-input
                v-model="companyForm.introduction"
                type="textarea"
                :rows="4"
                placeholder="请输入公司简介"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveCompanyInfo">保存</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
      
      <!-- 系统设置 -->
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>系统设置</span>
          </template>
          <el-form :model="systemForm" label-width="120px">
            <el-form-item label="网站标题">
              <el-input v-model="systemForm.siteTitle" placeholder="请输入网站标题" />
            </el-form-item>
            <el-form-item label="网站Logo">
              <el-upload
                class="avatar-uploader"
                action="/api/upload"
                :show-file-list="false"
                :on-success="handleLogoSuccess"
              >
                <img v-if="systemForm.logo" :src="systemForm.logo" class="avatar" />
                <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </el-form-item>
            <el-form-item label="客服电话">
              <el-input v-model="systemForm.servicePhone" placeholder="请输入客服电话" />
            </el-form-item>
            <el-form-item label="客服微信">
              <el-input v-model="systemForm.serviceWechat" placeholder="请输入客服微信号" />
            </el-form-item>
            <el-form-item label="ICP备案号">
              <el-input v-model="systemForm.icp" placeholder="请输入ICP备案号" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="saveSystemSettings">保存</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
    
    <!-- 修改密码 -->
    <el-row :gutter="20" style="margin-top: 20px">
      <el-col :span="12">
        <el-card>
          <template #header>
            <span>修改密码</span>
          </template>
          <el-form ref="passwordFormRef" :model="passwordForm" :rules="passwordRules" label-width="100px">
            <el-form-item label="原密码" prop="oldPassword">
              <el-input v-model="passwordForm.oldPassword" type="password" show-password placeholder="请输入原密码" />
            </el-form-item>
            <el-form-item label="新密码" prop="newPassword">
              <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="请输入新密码" />
            </el-form-item>
            <el-form-item label="确认密码" prop="confirmPassword">
              <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="请再次输入新密码" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="changePassword">修改密码</el-button>
            </el-form-item>
          </el-form>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const passwordFormRef = ref()

const companyForm = reactive({
  name: '亿诚不锈钢特种材料有限公司',
  address: '江苏省无锡市XX区XX路XX号',
  phone: '0510-XXXXXXXX',
  email: 'contact@example.com',
  introduction: '专业经营特种不锈钢、高温合金材料，提供板材、管材、型材批发及加工服务。'
})

const systemForm = reactive({
  siteTitle: '亿诚不锈钢特种材料有限公司',
  logo: '',
  servicePhone: '0510-XXXXXXXX',
  serviceWechat: 'wxid_xxxxxx',
  icp: '苏ICP备XXXXXXXX号'
})

const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
})

const passwordRules = {
  oldPassword: [{ required: true, message: '请输入原密码', trigger: 'blur' }],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    {
      validator: (rule: any, value: string, callback: Function) => {
        if (value !== passwordForm.newPassword) {
          callback(new Error('两次输入的密码不一致'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

const handleLogoSuccess = (response: any) => {
  systemForm.logo = response.url
}

const saveCompanyInfo = () => {
  // 调用API保存公司信息
  ElMessage.success('公司信息保存成功')
}

const saveSystemSettings = () => {
  // 调用API保存系统设置
  ElMessage.success('系统设置保存成功')
}

const changePassword = async () => {
  const valid = await passwordFormRef.value?.validate().catch(() => false)
  if (!valid) return
  
  // 调用API修改密码
  ElMessage.success('密码修改成功，请重新登录')
  passwordForm.oldPassword = ''
  passwordForm.newPassword = ''
  passwordForm.confirmPassword = ''
}
</script>

<style scoped>
.avatar-uploader {
  border: 1px dashed var(--el-border-color);
  border-radius: 6px;
  cursor: pointer;
  position: relative;
  overflow: hidden;
  transition: var(--el-transition-duration-fast);
  width: 150px;
  height: 150px;
}

.avatar-uploader:hover {
  border-color: var(--el-color-primary);
}

.avatar-uploader-icon {
  font-size: 28px;
  color: #8c939d;
  width: 150px;
  height: 150px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar {
  width: 150px;
  height: 150px;
  display: block;
  object-fit: contain;
}
</style>
