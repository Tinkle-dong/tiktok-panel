<template>
  <div class="dashboard">
    <div class="page-header">
      <h1>运营概览</h1>
      <p class="subtitle">TikTok 账号运营数据中心</p>
    </div>

    <!-- 核心指标卡片 -->
    <div class="stats-grid">
      <div class="stat-card accounts">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
            <circle cx="9" cy="7" r="4"></circle>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.accounts }}</div>
          <div class="stat-label">账号总数</div>
        </div>
        <div class="stat-trend up">
          <span>100%</span>
          <span>活跃率</span>
        </div>
      </div>

      <div class="stat-card tasks">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
            <polyline points="22 4 12 14.01 9 11.01"></polyline>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ taskCompletion }}%</div>
          <div class="stat-label">今日任务完成率</div>
        </div>
        <div class="progress-ring">
          <svg viewBox="0 0 36 36">
            <path class="bg" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
            <path class="progress" :stroke-dasharray="`${taskCompletion}, 100`" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"/>
          </svg>
        </div>
      </div>

      <div class="stat-card proxies">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <circle cx="12" cy="12" r="10"></circle>
            <line x1="2" y1="12" x2="22" y2="12"></line>
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.proxies }}</div>
          <div class="stat-label">代理节点</div>
        </div>
        <div class="stat-badge" v-if="expiringProxies.length">
          <span class="warning">{{ expiringProxies.length }} 个即将到期</span>
        </div>
      </div>

      <div class="stat-card vps">
        <div class="stat-icon">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <rect x="2" y="3" width="20" height="14" rx="2" ry="2"></rect>
            <line x1="8" y1="21" x2="16" y2="21"></line>
            <line x1="12" y1="17" x2="12" y2="21"></line>
          </svg>
        </div>
        <div class="stat-content">
          <div class="stat-value">{{ stats.vps }}</div>
          <div class="stat-label">VPS 服务器</div>
        </div>
        <div class="stat-badge" v-if="expiringVPS.length">
          <span class="warning">{{ expiringVPS.length }} 个即将到期</span>
        </div>
      </div>
    </div>

    <!-- 任务详情区 -->
    <div class="content-grid">
      <!-- 今日任务 -->
      <div class="card tasks-card">
        <div class="card-header">
          <h3>今日任务</h3>
          <button class="btn-primary" @click="generateTasks" :disabled="generating">
            <span v-if="generating">生成中...</span>
            <span v-else>生成今日任务</span>
          </button>
        </div>
        <div class="task-list">
          <div class="task-item" v-for="task in stats.todayTasks" :key="task.task_type">
            <div class="task-info">
              <span class="task-type">{{ task.task_type }}</span>
              <span class="task-count">{{ task.completed }} / {{ task.total }}</span>
            </div>
            <div class="task-progress">
              <div class="progress-bar">
                <div 
                  class="progress-fill" 
                  :style="{ width: `${task.total ? Math.round(task.completed / task.total * 100) : 0}%` }"
                  :class="{ complete: task.completed === task.total }"
                ></div>
              </div>
              <span class="progress-text">
                {{ task.total ? Math.round(task.completed / task.total * 100) : 0 }}%
              </span>
            </div>
          </div>
          <div class="empty-state" v-if="!stats.todayTasks.length">
            <p>暂无今日任务</p>
            <p class="hint">点击上方按钮为所有账号生成任务</p>
          </div>
        </div>
      </div>

      <!-- 到期提醒 -->
      <div class="card expire-card">
        <div class="card-header">
          <h3>到期提醒</h3>
          <span class="badge">7天内</span>
        </div>
        <div class="expire-section">
          <h4>代理节点</h4>
          <div class="expire-list" v-if="expiringProxies.length">
            <div class="expire-item" v-for="p in expiringProxies" :key="p.id">
              <span class="name">{{ p.name }}</span>
              <span class="date">{{ formatDate(p.expire_date) }}</span>
            </div>
          </div>
          <p class="no-data" v-else>暂无即将到期的代理</p>
        </div>
        <div class="expire-section">
          <h4>VPS 服务器</h4>
          <div class="expire-list" v-if="expiringVPS.length">
            <div class="expire-item" v-for="v in expiringVPS" :key="v.id">
              <span class="name">{{ v.name }}</span>
              <span class="date">{{ formatDate(v.expire_date) }}</span>
            </div>
          </div>
          <p class="no-data" v-else>暂无即将到期的VPS</p>
        </div>
      </div>
    </div>

    <!-- 快捷操作 -->
    <div class="quick-actions">
      <router-link to="/accounts" class="action-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
          <circle cx="8.5" cy="7" r="4"></circle>
          <line x1="20" y1="8" x2="20" y2="14"></line>
          <line x1="23" y1="11" x2="17" y2="11"></line>
        </svg>
        <span>添加账号</span>
      </router-link>
      <router-link to="/tasks" class="action-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <path d="M9 11l3 3L22 4"></path>
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"></path>
        </svg>
        <span>查看任务</span>
      </router-link>
      <router-link to="/proxies" class="action-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <circle cx="12" cy="12" r="3"></circle>
          <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
        </svg>
        <span>管理代理</span>
      </router-link>
      <router-link to="/vps" class="action-btn">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
          <rect x="4" y="4" width="16" height="16" rx="2" ry="2"></rect>
          <rect x="9" y="9" width="6" height="6"></rect>
          <line x1="9" y1="1" x2="9" y2="4"></line>
          <line x1="15" y1="1" x2="15" y2="4"></line>
          <line x1="9" y1="20" x2="9" y2="23"></line>
          <line x1="15" y1="20" x2="15" y2="23"></line>
          <line x1="20" y1="9" x2="23" y2="9"></line>
          <line x1="20" y1="14" x2="23" y2="14"></line>
          <line x1="1" y1="9" x2="4" y2="9"></line>
          <line x1="1" y1="14" x2="4" y2="14"></line>
        </svg>
        <span>VPS 管理</span>
      </router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getDashboard, getExpiringProxies, getExpiringVPS, generateTodayTasks } from '../api'

const stats = ref({ accounts: 0, proxies: 0, vps: 0, todayTasks: [] })
const expiringProxies = ref([])
const expiringVPS = ref([])
const generating = ref(false)

const taskCompletion = computed(() => {
  const tasks = stats.value.todayTasks
  if (!tasks.length) return 0
  const total = tasks.reduce((sum, t) => sum + t.total, 0)
  const completed = tasks.reduce((sum, t) => sum + t.completed, 0)
  return total ? Math.round(completed / total * 100) : 0
})

const formatDate = (date) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const loadData = async () => {
  try {
    const [dashRes, proxyRes, vpsRes] = await Promise.all([
      getDashboard(),
      getExpiringProxies(7),
      getExpiringVPS(7)
    ])
    stats.value = dashRes.data
    expiringProxies.value = proxyRes.data
    expiringVPS.value = vpsRes.data
  } catch (e) {
    console.error('数据加载失败', e)
  }
}

const generateTasks = async () => {
  generating.value = true
  try {
    await generateTodayTasks()
    loadData()
  } catch (e) {
    console.error('生成失败', e)
  } finally {
    generating.value = false
  }
}

onMounted(loadData)
</script>

<style scoped>
.dashboard {
  padding: 0;
}

.page-header {
  margin-bottom: 30px;
}

.page-header h1 {
  font-size: 28px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0;
}

.page-header .subtitle {
  color: #6b7280;
  margin: 8px 0 0;
  font-size: 14px;
}

/* Stats Grid */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 20px;
  margin-bottom: 30px;
}

.stat-card {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 16px;
  padding: 24px;
  color: white;
  position: relative;
  overflow: hidden;
  box-shadow: 0 10px 40px -10px rgba(102, 126, 234, 0.5);
  transition: transform 0.3s, box-shadow 0.3s;
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: 0 20px 50px -10px rgba(102, 126, 234, 0.6);
}

.stat-card.accounts { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); }
.stat-card.tasks { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); }
.stat-card.proxies { background: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%); }
.stat-card.vps { background: linear-gradient(135deg, #43e97b 0%, #38f9d7 100%); }

.stat-card .stat-icon {
  position: absolute;
  right: 20px;
  top: 20px;
  opacity: 0.3;
}

.stat-card .stat-icon svg {
  width: 60px;
  height: 60px;
}

.stat-content .stat-value {
  font-size: 42px;
  font-weight: 700;
  line-height: 1;
}

.stat-content .stat-label {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 8px;
}

.stat-trend {
  position: absolute;
  bottom: 20px;
  right: 20px;
  text-align: right;
  font-size: 12px;
  opacity: 0.9;
}

.stat-badge {
  position: absolute;
  bottom: 20px;
  right: 20px;
}

.stat-badge .warning {
  background: rgba(255,255,255,0.2);
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
}

/* Progress Ring */
.progress-ring {
  position: absolute;
  right: 20px;
  bottom: 15px;
  width: 50px;
  height: 50px;
}

.progress-ring svg {
  transform: rotate(-90deg);
}

.progress-ring .bg {
  fill: none;
  stroke: rgba(255,255,255,0.2);
  stroke-width: 3;
}

.progress-ring .progress {
  fill: none;
  stroke: white;
  stroke-width: 3;
  stroke-linecap: round;
  transition: stroke-dasharray 0.5s;
}

/* Content Grid */
.content-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  margin-bottom: 30px;
}

.card {
  background: white;
  border-radius: 16px;
  padding: 24px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.card-header h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1a1a2e;
  margin: 0;
}

.badge {
  background: #fee2e2;
  color: #dc2626;
  padding: 4px 12px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 500;
}

.btn-primary {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.4);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

/* Task List */
.task-item {
  padding: 16px 0;
  border-bottom: 1px solid #f0f0f0;
}

.task-item:last-child {
  border-bottom: none;
}

.task-info {
  display: flex;
  justify-content: space-between;
  margin-bottom: 10px;
}

.task-type {
  font-weight: 500;
  color: #1a1a2e;
}

.task-count {
  color: #6b7280;
  font-size: 14px;
}

.task-progress {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e5e7eb;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 4px;
  transition: width 0.5s;
}

.progress-fill.complete {
  background: linear-gradient(90deg, #43e97b, #38f9d7);
}

.progress-text {
  font-size: 13px;
  color: #6b7280;
  min-width: 40px;
}

.empty-state {
  text-align: center;
  padding: 40px 20px;
  color: #9ca3af;
}

.empty-state .hint {
  font-size: 13px;
  margin-top: 8px;
}

/* Expire Section */
.expire-section {
  margin-bottom: 20px;
}

.expire-section:last-child {
  margin-bottom: 0;
}

.expire-section h4 {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 12px;
  font-weight: 500;
}

.expire-item {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: #f9fafb;
  border-radius: 8px;
  margin-bottom: 8px;
}

.expire-item .name {
  font-weight: 500;
  color: #1a1a2e;
}

.expire-item .date {
  color: #dc2626;
  font-weight: 500;
}

.no-data {
  color: #9ca3af;
  font-size: 14px;
  text-align: center;
  padding: 20px;
}

/* Quick Actions */
.quick-actions {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.action-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  padding: 24px;
  background: white;
  border-radius: 12px;
  text-decoration: none;
  color: #1a1a2e;
  box-shadow: 0 4px 20px rgba(0,0,0,0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.action-btn:hover {
  transform: translateY(-4px);
  box-shadow: 0 8px 30px rgba(0,0,0,0.1);
}

.action-btn svg {
  width: 32px;
  height: 32px;
  color: #667eea;
}

.action-btn span {
  font-weight: 500;
  font-size: 14px;
}

/* Responsive */
@media (max-width: 1200px) {
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .quick-actions {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }
  .content-grid {
    grid-template-columns: 1fr;
  }
  .quick-actions {
    grid-template-columns: 1fr;
  }
}
</style>
