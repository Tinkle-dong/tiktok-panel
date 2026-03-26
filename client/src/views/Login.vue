<template>
  <div class="login-page">
    <div class="login-container">
      <div class="login-header">
        <h1>TikTok 管理面板</h1>
        <p>{{ isFirstTime ? '首次使用，请设置管理员密码' : '请输入管理员密码' }}</p>
      </div>
      
      <form class="login-form" @submit.prevent="handleSubmit">
        <div class="form-group">
          <label>管理员密码</label>
          <input 
            v-model="password" 
            type="password" 
            placeholder="请输入密码（至少6位）"
            required
            minlength="6"
          />
        </div>
        
        <div class="form-group" v-if="isFirstTime">
          <label>确认密码</label>
          <input 
            v-model="confirmPassword" 
            type="password" 
            placeholder="请再次输入密码"
            required
            minlength="6"
          />
        </div>
        
        <div class="error-message" v-if="error">{{ error }}</div>
        
        <button type="submit" class="btn-login" :disabled="loading">
          {{ loading ? '处理中...' : (isFirstTime ? '设置密码' : '登录') }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getAuthStatus, initPassword, verifyPassword } from '../api'

const emit = defineEmits(['authenticated'])

const password = ref('')
const confirmPassword = ref('')
const isFirstTime = ref(false)
const loading = ref(false)
const error = ref('')

onMounted(async () => {
  try {
    const { data } = await getAuthStatus()
    isFirstTime.value = data.requiresPassword
  } catch (e) {
    error.value = '无法连接到服务器'
  }
})

const handleSubmit = async () => {
  error.value = ''
  loading.value = true
  
  try {
    if (isFirstTime.value) {
      // 首次设置密码
      if (password.value !== confirmPassword.value) {
        error.value = '两次输入的密码不一致'
        loading.value = false
        return
      }
      
      const { data } = await initPassword(password.value)
      if (data.success) {
        // 设置成功后自动登录
        emit('authenticated')
      }
    } else {
      // 验证密码
      const { data } = await verifyPassword(password.value)
      if (data.success) {
        // 保存 token
        localStorage.setItem('auth_token', data.token)
        emit('authenticated')
      }
    }
  } catch (e) {
    error.value = e.response?.data?.error || '操作失败'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.login-container {
  background: white;
  padding: 40px;
  border-radius: 12px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  font-size: 24px;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 8px;
}

.login-header p {
  color: #666;
  font-size: 14px;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-group label {
  font-size: 14px;
  font-weight: 500;
  color: #333;
}

.form-group input {
  padding: 12px 16px;
  border: 1px solid #ddd;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s;
}

.form-group input:focus {
  outline: none;
  border-color: #667eea;
}

.error-message {
  color: #e74c3c;
  font-size: 13px;
  text-align: center;
}

.btn-login {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 14px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: opacity 0.2s;
}

.btn-login:hover {
  opacity: 0.9;
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
</style>
