<script setup lang="ts">
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { ElMessage } from 'element-plus'

const router = useRouter()
const authStore = useAuthStore()

const loading = ref(false)
const form = reactive({
  userId: '',
  client: '001',
  password: '',
})

async function handleLogin() {
  if (!form.userId || !form.password) {
    ElMessage.warning('Please enter User ID and Password')
    return
  }
  loading.value = true
  try {
    await authStore.login(form.userId, form.client, form.password)
    router.push('/dashboard')
  } catch (err: any) {
    ElMessage.error(err?.response?.data?.message || 'Login failed')
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="login-page">
    <el-card class="login-card">
      <div class="login-title">
        <h1>IntelligentService</h1>
        <p>Platform Management System</p>
      </div>
      <el-form @submit.prevent="handleLogin" label-position="top">
        <el-form-item label="User ID">
          <el-input v-model="form.userId" placeholder="e.g. i00101" clearable />
        </el-form-item>
        <el-form-item label="Client">
          <el-input v-model="form.client" placeholder="e.g. 001" clearable />
        </el-form-item>
        <el-form-item label="Password">
          <el-input v-model="form.password" type="password" placeholder="Password" show-password />
        </el-form-item>
        <el-button type="primary" native-type="submit" :loading="loading" style="width: 100%">
          Login
        </el-button>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #001529 0%, #003a70 100%);
}
.login-card {
  width: 400px;
  border-radius: 8px;
}
.login-title {
  text-align: center;
  margin-bottom: 28px;
  h1 {
    font-size: 24px;
    font-weight: 700;
    color: #303133;
    margin-bottom: 6px;
  }
  p {
    color: #909399;
    font-size: 14px;
  }
}
</style>
