<template>
  <div class="tasks-page">
    <div class="page-header">
      <h2>每日任务</h2>
      <div class="header-actions">
        <input type="date" v-model="dateFilter" @change="loadData" class="date-input" />
        <button class="btn-primary" @click="generateTasks" :disabled="generating">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 5v14M5 12h14"/>
          </svg>
          {{ generating ? '生成中...' : '生成今日任务' }}
        </button>
      </div>
    </div>

    <!-- 任务卡片 -->
    <div class="tasks-grid">
      <div 
        v-for="task in tasks" 
        :key="task.id" 
        :class="['task-card', task.status, task.task_type === '养号' ? 'task-yanghao' : 'task-video']"
      >
        <div class="task-header">
          <span class="task-type">{{ task.task_type }}</span>
          <span :class="['status-badge', task.status]">
            {{ task.status === 'done' ? '已完成' : '待完成' }}
          </span>
        </div>
        <div class="task-date">{{ formatDate(task.task_date) }}</div>
        <div class="task-notes" v-if="task.notes">{{ task.notes }}</div>
        <div class="task-actions">
          <button 
            v-if="task.status !== 'done'" 
            class="btn-complete"
            @click="completeTask(task.id)"
          >
            ✓ 标记完成
          </button>
          <button 
            v-else 
            class="btn-undo"
            @click="undoTask(task.id)"
          >
            ↩ 撤销
          </button>
          <button class="btn-delete" @click="handleDelete(task.id)">删除</button>
        </div>
      </div>
      
      <div class="empty-state" v-if="!tasks.length">
        <p>暂无任务</p>
        <p class="hint">点击"生成今日任务"创建养号和发视频任务</p>
      </div>
    </div>

    <!-- 统计 -->
    <div class="stats-bar" v-if="tasks.length">
      <div class="stat">
        <span class="label">今日任务</span>
        <span class="value">{{ tasks.length }}</span>
      </div>
      <div class="stat">
        <span class="label">已完成</span>
        <span class="value active">{{ tasks.filter(t => t.status === 'done').length }}</span>
      </div>
      <div class="stat">
        <span class="label">待完成</span>
        <span class="value warning">{{ tasks.filter(t => t.status === 'pending').length }}</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { getTasks, completeTask as completeTaskApi, deleteTask, generateTodayTasks } from '../api'

const tasks = ref([])
const dateFilter = ref(new Date().toISOString().split('T')[0])
const generating = ref(false)

const loadData = async () => {
  const date = dateFilter.value || new Date().toISOString().split('T')[0]
  const res = await getTasks({ date })
  tasks.value = res.data
}

const completeTask = async (id) => {
  await completeTaskApi(id)
  loadData()
}

const undoTask = async (id) => {
  await fetch(`/api/tasks/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ task_type: tasks.value.find(t => t.id === id)?.task_type, status: 'pending', notes: '' })
  })
  loadData()
}

const handleDelete = async (id) => {
  if (!confirm('确认删除此任务？')) return
  await deleteTask(id)
  loadData()
}

const generateTasks = async () => {
  generating.value = true
  try {
    const res = await generateTodayTasks()
    if (res.message) {
      alert(res.message)
    } else {
      alert('任务生成成功')
    }
    loadData()
  } catch (e) {
    alert('生成失败')
  } finally {
    generating.value = false
  }
}

const formatDate = (date) => {
  if (!date) return ''
  const d = new Date(date)
  return `${d.getMonth() + 1}月${d.getDate()}日`
}

onMounted(loadData)
</script>

<style scoped>
.tasks-page { max-width: 800px; }

.page-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 24px;
}
.page-header h2 { margin: 0; font-size: 24px; color: #1a1a2e; }
.header-actions { display: flex; gap: 12px; align-items: center; }

.date-input {
  padding: 10px 14px; border: 1px solid #d1d5db; border-radius: 8px;
  font-size: 14px; background: white;
}

.btn-primary {
  display: flex; align-items: center; gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; border: none; padding: 10px 20px;
  border-radius: 8px; font-size: 14px; font-weight: 500;
  cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(102,126,234,0.4); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
.btn-primary svg { width: 18px; height: 18px; }

/* 任务卡片网格 */
.tasks-grid {
  display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px;
}

.task-card {
  background: white; border-radius: 16px; padding: 20px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04);
  transition: transform 0.2s, box-shadow 0.2s;
  border-left: 4px solid;
}
.task-card:hover { transform: translateY(-2px); box-shadow: 0 8px 25px rgba(0,0,0,0.08); }

.task-card.task-yanghao { border-left-color: #10b981; }
.task-card.task-video { border-left-color: #8b5cf6; }
.task-card.done { opacity: 0.7; background: #f9fafb; }

.task-header {
  display: flex; justify-content: space-between; align-items: center;
  margin-bottom: 8px;
}

.task-type {
  font-size: 18px; font-weight: 600; color: #1a1a2e;
}

.status-badge {
  padding: 4px 12px; border-radius: 20px; font-size: 12px; font-weight: 500;
}
.status-badge.pending { background: #fef3c7; color: #d97706; }
.status-badge.done { background: #d1fae5; color: #059669; }

.task-date {
  font-size: 14px; color: #6b7280; margin-bottom: 12px;
}

.task-notes {
  font-size: 13px; color: #9ca3af; margin-bottom: 12px;
  padding: 8px; background: #f3f4f6; border-radius: 6px;
}

.task-actions {
  display: flex; gap: 10px;
}

.btn-complete, .btn-undo, .btn-delete {
  flex: 1; padding: 8px 12px; border-radius: 6px;
  font-size: 13px; font-weight: 500; cursor: pointer;
  border: none; transition: background 0.2s;
}

.btn-complete {
  background: #10b981; color: white;
}
.btn-complete:hover { background: #059669; }

.btn-undo {
  background: #f3f4f6; color: #6b7280;
}
.btn-undo:hover { background: #e5e7eb; }

.btn-delete {
  background: #fee2e2; color: #dc2626;
}
.btn-delete:hover { background: #fecaca; }

.empty-state {
  grid-column: span 2; text-align: center; padding: 60px 20px;
  background: white; border-radius: 16px; color: #9ca3af;
}
.empty-state .hint { font-size: 13px; margin-top: 8px; }

/* 统计栏 */
.stats-bar {
  display: flex; gap: 24px; margin-top: 24px; padding: 16px 20px;
  background: white; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}
.stat { display: flex; align-items: center; gap: 8px; }
.stat .label { color: #6b7280; font-size: 14px; }
.stat .value { font-size: 20px; font-weight: 600; color: #1a1a2e; }
.stat .value.active { color: #10b981; }
.stat .value.warning { color: #f59e0b; }
</style>
