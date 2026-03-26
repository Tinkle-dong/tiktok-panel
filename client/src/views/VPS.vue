<template>
  <div class="vps-page">
    <div class="page-header">
      <h2>VPS 管理</h2>
      <div class="header-actions">
        <button class="btn-primary" @click="openDialog()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          新增 VPS
        </button>
      </div>
    </div>

    <!-- 统计栏 -->
    <div class="stats-bar">
      <div class="stat">
        <span class="label">总计</span>
        <span class="value">{{ vpsList.length }}</span>
      </div>
      <div class="stat">
        <span class="label">正常</span>
        <span class="value active">{{ vpsList.filter(v => v.status === 'active').length }}</span>
      </div>
      <div class="stat">
        <span class="label">禁用</span>
        <span class="value inactive">{{ vpsList.filter(v => v.status !== 'active').length }}</span>
      </div>
    </div>

    <!-- 表格 -->
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sortBy('id')" class="sortable" :class="{ active: sortKey === 'id' }">
              ID <span class="sort-icon">{{ sortKey === 'id' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('name')" class="sortable" :class="{ active: sortKey === 'name' }">
              名称 <span class="sort-icon">{{ sortKey === 'name' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('ip')" class="sortable" :class="{ active: sortKey === 'ip' }">
              IP <span class="sort-icon">{{ sortKey === 'ip' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>端口</th>
            <th>账号</th>
            <th>密码</th>
            <th @click="sortBy('provider')" class="sortable" :class="{ active: sortKey === 'provider' }">
              服务商 <span class="sort-icon">{{ sortKey === 'provider' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('config')" class="sortable" :class="{ active: sortKey === 'config' }">
              配置 <span class="sort-icon">{{ sortKey === 'config' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>流量重置日</th>
            <th>VMESS</th>
            <th @click="sortBy('expire_date')" class="sortable" :class="{ active: sortKey === 'expire_date' }">
              到期日期 <span class="sort-icon">{{ sortKey === 'expire_date' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('status')" class="sortable" :class="{ active: sortKey === 'status' }">
              状态 <span class="sort-icon">{{ sortKey === 'status' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="vps in sortedVps" :key="vps.id">
            <td>{{ vps.id }}</td>
            <td><strong>{{ vps.name }}</strong></td>
            <td class="mono">{{ vps.ip || '-' }}</td>
            <td class="mono">{{ vps.port || '-' }}</td>
            <td class="mono">{{ vps.account || '-' }}</td>
            <td class="mono">{{ vps.password || '-' }}</td>
            <td>{{ vps.provider || '-' }}</td>
            <td>{{ vps.config || '-' }}</td>
            <td>{{ vps.traffic_reset_day ? `每月${vps.traffic_reset_day}号` : '-' }}</td>
            <td>
              <button v-if="vps.vmess_link" class="btn-link" @click="copyVmess(vps.vmess_link)" title="点击复制">
                复制链接
              </button>
              <span v-else>-</span>
            </td>
            <td>{{ vps.expire_date || '-' }}</td>
            <td>
              <span :class="['status-badge', vps.status === 'active' ? 'active' : 'inactive']">
                {{ vps.status === 'active' ? '正常' : '禁用' }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="btn-icon" @click="openDialog(vps)" title="编辑">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="btn-icon danger" @click="handleDelete(vps.id)" title="删除">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
                  </svg>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
      <div class="empty-state" v-if="!vpsList.length">
        <p>暂无 VPS 数据</p>
        <p class="hint">点击"新增 VPS"添加</p>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <div class="modal-overlay" v-if="dialogVisible" @click.self="dialogVisible = false">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3>{{ isEdit ? '编辑 VPS' : '新增 VPS' }}</h3>
          <button class="btn-close" @click="dialogVisible = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>名称 <span class="required">*</span></label>
              <input v-model="form.name" type="text" placeholder="VPS 名称" />
            </div>
            <div class="form-group">
              <label>服务商</label>
              <input v-model="form.provider" type="text" placeholder="如: 搬瓦工、Vultr" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>IP</label>
              <input v-model="form.ip" type="text" placeholder="IP 地址" />
            </div>
            <div class="form-group">
              <label>端口</label>
              <input v-model="form.port" type="number" placeholder="SSH 端口" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>账号</label>
              <input v-model="form.account" type="text" placeholder="登录账号" />
            </div>
            <div class="form-group">
              <label>密码</label>
              <input v-model="form.password" type="text" placeholder="登录密码" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>配置</label>
              <input v-model="form.config" type="text" placeholder="如: 2核4G" />
            </div>
            <div class="form-group">
              <label>流量重置日</label>
              <input v-model="form.traffic_reset_day" type="number" placeholder="每月几号重置 (1-31)" min="1" max="31" />
            </div>
          </div>
          <div class="form-group">
            <label>VMESS 链接</label>
            <textarea v-model="form.vmess_link" placeholder="vmess://..." rows="3"></textarea>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>到期日期</label>
              <input v-model="form.expire_date" type="date" />
            </div>
            <div class="form-group">
              <label>状态</label>
              <select v-model="form.status">
                <option value="active">正常</option>
                <option value="inactive">禁用</option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>备注</label>
            <textarea v-model="form.notes" placeholder="备注信息" rows="2"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="dialogVisible = false">取消</button>
          <button class="btn-primary" @click="handleSubmit">确定</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getVPS, createVPS, updateVPS, deleteVPS } from '../api'

const vpsList = ref([])
const dialogVisible = ref(false)
const isEdit = ref(false)

// 排序
const sortKey = ref('id')
const sortAsc = ref(true)

const sortBy = (key) => {
  if (sortKey.value === key) {
    sortAsc.value = !sortAsc.value
  } else {
    sortKey.value = key
    sortAsc.value = true
  }
}

const sortedVps = computed(() => {
  const list = [...vpsList.value]
  const key = sortKey.value
  const asc = sortAsc.value
  
  return list.sort((a, b) => {
    let va = a[key]
    let vb = b[key]
    
    // ID 数字排序
    if (key === 'id') {
      return asc ? va - vb : vb - va
    }
    
    // 尝试数字排序
    const na = Number(va)
    const nb = Number(vb)
    if (!isNaN(na) && !isNaN(nb) && va !== '' && vb !== '') {
      return asc ? na - nb : nb - na
    }
    
    // 字符串排序
    va = String(va || '')
    vb = String(vb || '')
    return asc ? va.localeCompare(vb, 'zh-CN') : vb.localeCompare(va, 'zh-CN')
  })
})

const emptyForm = () => ({
  id: null, name: '', ip: '', port: '', account: '', password: '',
  provider: '', config: '', traffic_reset_day: '', vmess_link: '',
  expire_date: '', status: 'active', notes: ''
})

const form = ref(emptyForm())

const loadData = async () => {
  const res = await getVPS()
  vpsList.value = res.data
}

const openDialog = (row = null) => {
  isEdit.value = !!row
  form.value = row ? { ...row } : emptyForm()
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.value.name) return alert('名称不能为空')
  try {
    if (isEdit.value) {
      await updateVPS(form.value.id, form.value)
    } else {
      await createVPS(form.value)
    }
    dialogVisible.value = false
    loadData()
  } catch (e) {
    alert('操作失败')
  }
}

const handleDelete = async (id) => {
  if (!confirm('确认删除该 VPS？')) return
  await deleteVPS(id)
  loadData()
}

const copyVmess = async (link) => {
  try {
    await navigator.clipboard.writeText(link)
    alert('已复制到剪贴板')
  } catch {
    // 降级方案
    const input = document.createElement('input')
    input.value = link
    document.body.appendChild(input)
    input.select()
    document.execCommand('copy')
    document.body.removeChild(input)
    alert('已复制到剪贴板')
  }
}

onMounted(loadData)
</script>

<style scoped>
.vps-page { max-width: 1600px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; font-size: 24px; color: #1a1a2e; }
.header-actions { display: flex; gap: 12px; }

.btn-primary {
  display: flex; align-items: center; gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; border: none; padding: 10px 20px;
  border-radius: 8px; font-size: 14px; font-weight: 500; cursor: pointer;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(102,126,234,0.4); }
.btn-primary svg { width: 18px; height: 18px; }

.btn-secondary {
  display: flex; align-items: center; gap: 8px;
  background: white; color: #374151; border: 1px solid #d1d5db;
  padding: 10px 20px; border-radius: 8px; font-size: 14px; cursor: pointer;
}
.btn-secondary:hover { background: #f9fafb; }

.stats-bar {
  display: flex; gap: 24px; margin-bottom: 20px; padding: 16px 20px;
  background: white; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}
.stat { display: flex; align-items: center; gap: 8px; }
.stat .label { color: #6b7280; font-size: 14px; }
.stat .value { font-size: 20px; font-weight: 600; color: #1a1a2e; }
.stat .value.active { color: #10b981; }
.stat .value.inactive { color: #ef4444; }

.table-container {
  background: white; border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04); overflow: auto;
}
.data-table { width: 100%; border-collapse: collapse; white-space: nowrap; }
.data-table th, .data-table td {
  padding: 12px 14px; text-align: left; border-bottom: 1px solid #f0f0f0;
}
.data-table th {
  background: #f9fafb; font-weight: 600; color: #374151;
  font-size: 12px; text-transform: uppercase;
}
.data-table th.sortable { cursor: pointer; user-select: none; transition: background 0.2s; }
.data-table th.sortable:hover { background: #f0f0f0; }
.data-table th.sortable.active { color: #667eea; }
.sort-icon { margin-left: 4px; font-size: 10px; opacity: 0.6; }
.data-table th.sortable.active .sort-icon { opacity: 1; }
.data-table td { color: #4b5563; font-size: 13px; }
.data-table tr:hover td { background: #f9fafb; }
.mono { font-family: monospace; font-size: 13px; }

.status-badge {
  display: inline-block; padding: 3px 10px;
  border-radius: 20px; font-size: 12px; font-weight: 500;
}
.status-badge.active { background: #d1fae5; color: #059669; }
.status-badge.inactive { background: #fee2e2; color: #dc2626; }

.btn-link {
  background: none; border: none; color: #667eea; cursor: pointer;
  font-size: 13px; text-decoration: underline;
}
.btn-link:hover { color: #5a67d8; }

.action-btns { display: flex; gap: 6px; }
.btn-icon {
  background: none; border: none; padding: 6px;
  border-radius: 6px; cursor: pointer; color: #6b7280;
}
.btn-icon:hover { background: #f3f4f6; color: #667eea; }
.btn-icon.danger:hover { background: #fee2e2; color: #dc2626; }
.btn-icon svg { width: 16px; height: 16px; }

.empty-state { text-align: center; padding: 60px 20px; color: #9ca3af; }
.empty-state .hint { font-size: 13px; margin-top: 8px; }

.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); display: flex;
  align-items: center; justify-content: center; z-index: 1000;
}
.modal {
  background: white; border-radius: 16px;
  width: 500px; max-width: 90vw; max-height: 90vh; overflow-y: auto;
}
.modal-lg { width: 600px; }
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 20px 24px; border-bottom: 1px solid #f0f0f0;
}
.modal-header h3 { margin: 0; font-size: 18px; color: #1a1a2e; }
.btn-close { background: none; border: none; font-size: 24px; color: #9ca3af; cursor: pointer; }
.modal-body { padding: 24px; }
.modal-footer {
  display: flex; justify-content: flex-end; gap: 12px;
  padding: 16px 24px; border-top: 1px solid #f0f0f0;
}

.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 13px; font-weight: 500; color: #374151; margin-bottom: 5px; }
.required { color: #ef4444; }
.form-group input, .form-group select, .form-group textarea {
  width: 100%; padding: 9px 12px; border: 1px solid #d1d5db;
  border-radius: 8px; font-size: 13px;
}
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  outline: none; border-color: #667eea;
}
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
</style>
