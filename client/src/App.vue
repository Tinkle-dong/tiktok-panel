<template>
  <Login v-if="!authenticated" @authenticated="handleAuthenticated" />
  <el-container v-else class="app-container">
    <el-aside width="200px">
      <div class="logo">TikTok 面板</div>
      <el-menu :default-active="$route.path" router>
        <el-menu-item index="/">
          <el-icon><DataBoard /></el-icon>
          <span>仪表盘</span>
        </el-menu-item>
        <el-menu-item index="/tasks">
          <el-icon><List /></el-icon>
          <span>每日任务</span>
        </el-menu-item>
        <el-menu-item index="/listings">
          <el-icon><ShoppingCart /></el-icon>
          <span>上架管理</span>
        </el-menu-item>
        <el-menu-item index="/proxies">
          <el-icon><Connection /></el-icon>
          <span>代理节点</span>
        </el-menu-item>
        <el-menu-item index="/vps">
          <el-icon><Monitor /></el-icon>
          <span>VPS 管理</span>
        </el-menu-item>
        <el-menu-item index="/accounts">
          <el-icon><User /></el-icon>
          <span>账号管理</span>
        </el-menu-item>
        <el-menu-item index="/phones">
          <el-icon><Iphone /></el-icon>
          <span>手机管理</span>
        </el-menu-item>
      </el-menu>
    </el-aside>
    <el-main>
      <router-view />
    </el-main>
  </el-container>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { DataBoard, List, ShoppingCart, Connection, Monitor, User, Iphone } from '@element-plus/icons-vue'
import Login from './views/Login.vue'

const authenticated = ref(false)

onMounted(() => {
  // 检查是否已认证
  const token = localStorage.getItem('auth_token')
  if (token) {
    authenticated.value = true
  }
})

const handleAuthenticated = () => {
  authenticated.value = true
}
</script>

<style>
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
.app-container {
  height: 100vh;
}
.el-aside {
  background: #304156;
  color: #fff;
}
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: bold;
  background: #263445;
}
.el-menu {
  border: none;
  background: transparent;
}
.el-menu-item {
  color: #bfcbd9;
}
.el-menu-item:hover,
.el-menu-item.is-active {
  background: #263445;
  color: #409eff;
}
.el-main {
  background: #f0f2f5;
  padding: 20px;
}
</style>
