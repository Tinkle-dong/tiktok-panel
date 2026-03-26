<template>
  <div class="proxies-page">
    <div class="page-header">
      <h2>代理节点</h2>
      <div class="header-actions">
        <button class="btn-secondary" @click="showImportDialog = true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
            <polyline points="17 8 12 3 7 8"></polyline>
            <line x1="12" y1="3" x2="12" y2="15"></line>
          </svg>
          Excel 导入
        </button>
        <button class="btn-primary" @click="openDialog()">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <line x1="12" y1="5" x2="12" y2="19"></line>
            <line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
          手动添加
        </button>
      </div>
    </div>

    <!-- 统计栏 -->
    <div class="stats-bar">
      <div class="stat">
        <span class="label">总计</span>
        <span class="value">{{ proxies.length }}</span>
      </div>
      <div class="stat">
        <span class="label">正常</span>
        <span class="value active">{{ proxies.filter(p => p.status === 'active').length }}</span>
      </div>
      <div class="stat">
        <span class="label">即将到期</span>
        <span class="value warning">{{ proxies.filter(p => p.status === 'expiring').length }}</span>
      </div>
      <div class="stat">
        <span class="label">已过期</span>
        <span class="value inactive">{{ proxies.filter(p => p.status === 'expired').length }}</span>
      </div>
    </div>

    <!-- 代理表格 -->
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sortBy('id')" class="sortable" :class="{ active: sortKey === 'id' }">
              ID <span class="sort-icon">{{ sortKey === 'id' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('name')" class="sortable" :class="{ active: sortKey === 'name' }">
              名称/备注 <span class="sort-icon">{{ sortKey === 'name' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('host')" class="sortable" :class="{ active: sortKey === 'host' }">
              Host <span class="sort-icon">{{ sortKey === 'host' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('port')" class="sortable" :class="{ active: sortKey === 'port' }">
              端口 <span class="sort-icon">{{ sortKey === 'port' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>账号</th>
            <th>密码</th>
            <th @click="sortBy('provider')" class="sortable" :class="{ active: sortKey === 'provider' }">
              服务商/国家 <span class="sort-icon">{{ sortKey === 'provider' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('expire_date')" class="sortable" :class="{ active: sortKey === 'expire_date' }">
              到期日期 <span class="sort-icon">{{ sortKey === 'expire_date' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>剩余天数</th>
            <th @click="sortBy('status')" class="sortable" :class="{ active: sortKey === 'status' }">
              状态 <span class="sort-icon">{{ sortKey === 'status' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="proxy in sortedProxies" :key="proxy.id">
            <td>{{ proxy.id }}</td>
            <td><strong>{{ proxy.name }}</strong></td>
            <td class="mono">{{ proxy.host || '-' }}</td>
            <td class="mono">{{ proxy.port || '-' }}</td>
            <td class="mono">{{ proxy.account || '-' }}</td>
            <td class="mono">{{ proxy.password || '-' }}</td>
            <td>{{ proxy.provider || '-' }}</td>
            <td>{{ proxy.expire_date || '-' }}</td>
            <td>
              <span :class="['days-badge', getDaysClass(proxy.expire_date)]">
                {{ getDaysLeft(proxy.expire_date) }}
              </span>
            </td>
            <td>
              <span :class="['status-badge', proxy.status]">
                {{ statusLabel(proxy.status) }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="btn-icon" @click="openDialog(proxy)" title="编辑">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="btn-icon danger" @click="handleDelete(proxy.id)" title="删除">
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
      <div class="empty-state" v-if="!proxies.length">
        <p>暂无代理节点</p>
        <p class="hint">点击"手动添加"或"Excel 导入"添加代理</p>
      </div>
    </div>

    <!-- 手动添加/编辑弹窗 -->
    <div class="modal-overlay" v-if="showDialog" @click.self="showDialog = false">
      <div class="modal">
        <div class="modal-header">
          <h3>{{ isEdit ? '编辑节点' : '手动添加节点' }}</h3>
          <button class="btn-close" @click="showDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-group">
            <label>名称/备注</label>
            <input v-model="form.name" type="text" placeholder="节点名称" />
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>Host</label>
              <input v-model="form.host" type="text" placeholder="IP 或域名" />
            </div>
            <div class="form-group">
              <label>端口</label>
              <input v-model="form.port" type="number" placeholder="端口号" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>账号</label>
              <input v-model="form.account" type="text" placeholder="代理账号" />
            </div>
            <div class="form-group">
              <label>密码</label>
              <input v-model="form.password" type="text" placeholder="代理密码" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>服务商</label>
              <input v-model="form.provider" type="text" placeholder="服务商/国家" />
            </div>
            <div class="form-group">
              <label>到期日期</label>
              <input v-model="form.expire_date" type="date" />
            </div>
          </div>
          <div class="form-group">
            <label>状态</label>
            <select v-model="form.status">
              <option value="active">正常</option>
              <option value="expiring">即将到期</option>
              <option value="expired">已过期</option>
              <option value="inactive">禁用</option>
            </select>
          </div>
          <div class="form-group">
            <label>备注</label>
            <textarea v-model="form.notes" rows="2" placeholder="备注信息"></textarea>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="showDialog = false">取消</button>
          <button class="btn-primary" @click="handleSubmit">确定</button>
        </div>
      </div>
    </div>

    <!-- Excel 导入弹窗 -->
    <div class="modal-overlay" v-if="showImportDialog" @click.self="showImportDialog = false">
      <div class="modal">
        <div class="modal-header">
          <h3>Excel 导入代理</h3>
          <button class="btn-close" @click="showImportDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="import-tips">
            <h4>导入说明</h4>
            <ul>
              <li>支持 .xlsx、.xls、.csv 格式</li>
              <li>Excel 表头需包含：名称、Host、端口、服务商、到期日期、备注</li>
              <li>名称为必填项</li>
              <li>相同名称的记录将覆盖原有数据</li>
            </ul>
            <a href="#" @click.prevent="downloadTemplate" class="template-link">📥 下载样表模板</a>
          </div>
          <div class="file-upload" @click="$refs.fileInput.click()">
            <input ref="fileInput" type="file" accept=".xlsx,.xls,.csv" @change="handleFileSelect" hidden />
            <div class="upload-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                <polyline points="17 8 12 3 7 8"></polyline>
                <line x1="12" y1="3" x2="12" y2="15"></line>
              </svg>
            </div>
            <p v-if="!selectedFile">点击或拖拽文件到此处</p>
            <p v-else class="file-name">{{ selectedFile.name }}</p>
          </div>
          <div class="preview-section" v-if="previewData.length">
            <h4>预览 (前5条)</h4>
            <table class="preview-table">
              <thead>
                <tr>
                  <th>名称</th>
                  <th>Host</th>
                  <th>端口</th>
                  <th>服务商</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in previewData.slice(0, 5)" :key="i">
                  <td>{{ row.name }}</td>
                  <td>{{ row.host }}</td>
                  <td>{{ row.port }}</td>
                  <td>{{ row.provider }}</td>
                </tr>
              </tbody>
            </table>
            <p class="total-count">共 {{ previewData.length }} 条数据待导入</p>
          </div>
        </div>
        <div class="modal-footer">
          <button class="btn-secondary" @click="resetImport">取消</button>
          <button class="btn-primary" @click="handleImport" :disabled="!previewData.length || importing">
            {{ importing ? '导入中...' : '确认导入' }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { getProxies, createProxy, updateProxy, deleteProxy, batchCreateProxies } from '../api'
import * as XLSX from 'xlsx'

const proxies = ref([])
const showDialog = ref(false)
const showImportDialog = ref(false)
const isEdit = ref(false)
const selectedFile = ref(null)
const previewData = ref([])
const importing = ref(false)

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

const sortedProxies = computed(() => {
  const list = [...proxies.value]
  const key = sortKey.value
  const asc = sortAsc.value
  
  return list.sort((a, b) => {
    let va = a[key]
    let vb = b[key]
    
    // ID/端口 数字排序
    if (key === 'id' || key === 'port') {
      va = Number(va) || 0
      vb = Number(vb) || 0
      return asc ? va - vb : vb - va
    }
    
    // 尝试数字排序（如果值看起来像数字）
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

const form = ref({
  id: null, name: '', host: '', port: '', account: '', password: '', provider: '',
  expire_date: '', status: 'active', notes: ''
})

// 解析各种日期格式
const parseDate = (dateVal) => {
  if (!dateVal) return ''
  
  // 如果已经是 YYYY-MM-DD 格式
  if (typeof dateVal === 'string' && /^\d{4}-\d{2}-\d{2}/.test(dateVal)) {
    return dateVal.split(' ')[0]
  }
  
  // Excel 日期序列号（从 1900-01-01 开始的天数）
  if (typeof dateVal === 'number') {
    const excelEpoch = new Date(1899, 11, 30)
    const date = new Date(excelEpoch.getTime() + dateVal * 86400000)
    return date.toISOString().split('T')[0]
  }
  
  // 尝试直接解析
  const parsed = new Date(dateVal)
  if (!isNaN(parsed.getTime())) {
    return parsed.toISOString().split('T')[0]
  }
  
  return ''
}

// 根据到期日期自动计算状态
const calcStatus = (expireDate) => {
  if (!expireDate) return 'active'
  const diff = Math.ceil((new Date(expireDate) - new Date()) / 86400000)
  if (diff < 0) return 'expired'
  if (diff <= 7) return 'expiring'
  return 'active'
}

const statusLabel = (s) => ({ active: '正常', expiring: '即将到期', expired: '已过期', inactive: '禁用' }[s] || s)

const getDaysLeft = (date) => {
  if (!date) return '-'
  const diff = Math.ceil((new Date(date) - new Date()) / 86400000)
  if (diff < 0) return '已过期'
  return `${diff} 天`
}

const getDaysClass = (date) => {
  if (!date) return ''
  const diff = Math.ceil((new Date(date) - new Date()) / 86400000)
  if (diff < 0) return 'expired'
  if (diff <= 7) return 'warning'
  return 'ok'
}

const loadData = async () => {
  const res = await getProxies()
  proxies.value = res.data
}

const openDialog = (row = null) => {
  if (row) {
    isEdit.value = true
    form.value = { ...row }
  } else {
    isEdit.value = false
    form.value = { id: null, name: '', host: '', port: '', account: '', password: '', provider: '', expire_date: '', status: 'active', notes: '' }
  }
  showDialog.value = true
}

const handleSubmit = async () => {
  // 验证名称必填
  if (!form.value.name || !form.value.name.trim()) {
    alert('代理名称不能为空')
    return
  }
  
  // 验证名称唯一性
  const existing = proxies.value.find(p => p.name === form.value.name && p.id !== form.value.id)
  if (existing) {
    alert('该代理名称已存在')
    return
  }
  
  try {
    if (isEdit.value) {
      await updateProxy(form.value.id, form.value)
    } else {
      await createProxy(form.value)
    }
    showDialog.value = false
    loadData()
  } catch (e) {
    alert('操作失败')
  }
}

const handleDelete = async (id) => {
  if (!confirm('确认删除？')) return
  await deleteProxy(id)
  loadData()
}

// Excel 导入
const handleFileSelect = (e) => {
  const file = e.target.files[0]
  if (file) processFile(file)
}

const processFile = (file) => {
  selectedFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    const data = new Uint8Array(e.target.result)
    const workbook = XLSX.read(data, { type: 'array' })
    const sheet = workbook.Sheets[workbook.SheetNames[0]]
    const json = XLSX.utils.sheet_to_json(sheet)
    
    previewData.value = json.map(row => {
      // 获取所有可能的列名（支持中文和英文，不区分大小写）
      const getValue = (...keys) => {
        // 先尝试原样匹配
        for (const key of keys) {
          if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
            return String(row[key]).trim()
          }
        }
        // 再尝试小写匹配
        const rowKeys = Object.keys(row)
        for (const key of keys) {
          const lowerKey = key.toLowerCase()
          const matchedKey = rowKeys.find(k => k.toLowerCase() === lowerKey)
          if (matchedKey && row[matchedKey] !== undefined && row[matchedKey] !== null && row[matchedKey] !== '') {
            return String(row[matchedKey]).trim()
          }
        }
        return ''
      }
      
      return {
        name: getValue('代理名称', 'name', '备注', '名称'),
        host: getValue('服务器地址', 'host', 'IP', 'address', '服务器', '地址'),
        port: getValue('服务端口', 'port', '端口'),
        account: getValue('账号', 'account', '用户名', 'user'),
        password: getValue('密码', 'password', '口令', 'pass'),
        provider: getValue('代理类型', 'provider', '国家', '服务商', '类型'),
        expire_date: parseDate(getValue('过期时间', 'expire_date', '过期日期', '到期时间', '到期日期')),
        notes: getValue('备注', 'notes', 'note', '说明'),
        status: calcStatus(parseDate(getValue('过期时间', 'expire_date', '过期日期', '到期时间', '到期日期')))
      }
    }).filter(r => r.name)
  }
  reader.readAsArrayBuffer(file)
}

const handleImport = async () => {
  // 验证所有记录的名称必填
  const missingNames = previewData.value.filter(item => !item.name || !item.name.trim())
  if (missingNames.length > 0) {
    alert(`检测到 ${missingNames.length} 条记录名称为空，无法导入`)
    importing.value = false
    return
  }
  
  importing.value = true
  try {
    // 构建名称到记录的映射
    const existingMap = new Map()
    for (const item of proxies.value) {
      if (item.name) {
        existingMap.set(item.name, item)
      }
    }
    
    // 检查重复名称
    const duplicates = previewData.value.filter(item => item.name && existingMap.has(item.name))
    if (duplicates.length > 0) {
      const names = duplicates.slice(0, 5).map(d => d.name).join(', ')
      const confirmMsg = `检测到 ${duplicates.length} 条重复名称的记录：\n${names}${duplicates.length > 5 ? '...' : ''}\n\n是否覆盖这些记录？`
      if (!confirm(confirmMsg)) {
        importing.value = false
        return
      }
    }
    
    let created = 0, updated = 0
    for (const item of previewData.value) {
      if (!item.name) continue
      
      const existing = existingMap.get(item.name)
      if (existing) {
        // 更新已存在的记录
        await updateProxy(existing.id, { ...existing, ...item })
        updated++
      } else {
        // 创建新记录
        await createProxy(item)
        created++
      }
    }
    
    alert(`导入完成：新增 ${created} 条，更新 ${updated} 条`)
    resetImport()
    loadData()
  } catch (e) {
    console.error(e)
    alert('导入失败')
  } finally {
    importing.value = false
  }
}

const resetImport = () => {
  showImportDialog.value = false
  selectedFile.value = null
  previewData.value = []
}

// 下载模板
const downloadTemplate = () => {
  const data = [
    { '名称': '代理1', 'Host': '192.168.1.1', '端口': '8080', '账号': 'user1', '密码': 'pass1', '服务商': 'AWS', '国家': 'US', '到期日期': '2026-12-31', '状态': 'active', '备注': '测试1' },
    { '名称': '代理2', 'Host': '192.168.1.2', '端口': '8080', '账号': 'user2', '密码': 'pass2', '服务商': 'Azure', '国家': 'UK', '到期日期': '2026-12-31', '状态': 'active', '备注': '测试2' }
  ]
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '代理模板')
  XLSX.writeFile(wb, '代理导入模板.xlsx')
}

onMounted(loadData)
</script>

<style scoped>
.proxies-page { max-width: 1400px; }

.page-header {
  display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px;
}
.page-header h2 { margin: 0; font-size: 24px; color: #1a1a2e; }
.header-actions { display: flex; gap: 12px; }

.btn-primary {
  display: flex; align-items: center; gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; border: none; padding: 10px 20px;
  border-radius: 8px; font-size: 14px; font-weight: 500;
  cursor: pointer; transition: transform 0.2s, box-shadow 0.2s;
}
.btn-primary:hover { transform: translateY(-2px); box-shadow: 0 4px 15px rgba(102,126,234,0.4); }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }
.btn-primary svg, .btn-secondary svg { width: 18px; height: 18px; }

.btn-secondary {
  display: flex; align-items: center; gap: 8px;
  background: white; color: #374151; border: 1px solid #d1d5db;
  padding: 10px 20px; border-radius: 8px; font-size: 14px;
  font-weight: 500; cursor: pointer; transition: background 0.2s;
}
.btn-secondary:hover { background: #f9fafb; }

/* Stats Bar */
.stats-bar {
  display: flex; gap: 24px; margin-bottom: 20px;
  padding: 16px 20px; background: white;
  border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}
.stat { display: flex; align-items: center; gap: 8px; }
.stat .label { color: #6b7280; font-size: 14px; }
.stat .value { font-size: 20px; font-weight: 600; color: #1a1a2e; }
.stat .value.active { color: #10b981; }
.stat .value.warning { color: #f59e0b; }
.stat .value.inactive { color: #ef4444; }

/* Table */
.table-container {
  background: white; border-radius: 12px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.04); overflow: hidden;
}
.data-table { width: 100%; border-collapse: collapse; }
.data-table th, .data-table td {
  padding: 14px 16px; text-align: left; border-bottom: 1px solid #f0f0f0;
}
.data-table th {
  background: #f9fafb; font-weight: 600; color: #374151;
  font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px;
}
.data-table th.sortable {
  cursor: pointer; user-select: none;
  transition: background 0.2s;
}
.data-table th.sortable:hover { background: #f0f0f0; }
.data-table th.sortable.active { color: #667eea; }
.sort-icon { margin-left: 4px; font-size: 10px; opacity: 0.6; }
.data-table th.sortable.active .sort-icon { opacity: 1; }
.data-table td { color: #4b5563; font-size: 14px; }
.data-table tr:hover td { background: #f9fafb; }
.mono { font-family: monospace; font-size: 13px; }

.status-badge {
  display: inline-block; padding: 4px 12px;
  border-radius: 20px; font-size: 12px; font-weight: 500;
}
.status-badge.active { background: #d1fae5; color: #059669; }
.status-badge.expiring { background: #fef3c7; color: #d97706; }
.status-badge.expired { background: #fee2e2; color: #dc2626; }

.days-badge { font-size: 13px; font-weight: 500; }
.days-badge.ok { color: #059669; }
.days-badge.warning { color: #d97706; }
.days-badge.expired { color: #dc2626; }

.action-btns { display: flex; gap: 8px; }
.btn-icon {
  background: none; border: none; padding: 8px;
  border-radius: 6px; cursor: pointer; color: #6b7280;
  transition: background 0.2s, color 0.2s;
}
.btn-icon:hover { background: #f3f4f6; color: #667eea; }
.btn-icon.danger:hover { background: #fee2e2; color: #dc2626; }
.btn-icon svg { width: 18px; height: 18px; }

.empty-state { text-align: center; padding: 60px 20px; color: #9ca3af; }
.empty-state .hint { font-size: 13px; margin-top: 8px; }

/* Modal */
.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); display: flex;
  align-items: center; justify-content: center; z-index: 1000;
}
.modal {
  background: white; border-radius: 16px;
  width: 500px; max-width: 90vw; max-height: 90vh; overflow-y: auto;
}
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 20px 24px; border-bottom: 1px solid #f0f0f0;
}
.modal-header h3 { margin: 0; font-size: 18px; color: #1a1a2e; }
.btn-close {
  background: none; border: none; font-size: 24px;
  color: #9ca3af; cursor: pointer; padding: 0; line-height: 1;
}
.btn-close:hover { color: #374151; }
.modal-body { padding: 24px; }
.modal-footer {
  display: flex; justify-content: flex-end; gap: 12px;
  padding: 16px 24px; border-top: 1px solid #f0f0f0;
}

.form-group { margin-bottom: 16px; }
.form-group label {
  display: block; font-size: 14px; font-weight: 500;
  color: #374151; margin-bottom: 6px;
}
.form-group input, .form-group select, .form-group textarea {
  width: 100%; padding: 10px 12px; border: 1px solid #d1d5db;
  border-radius: 8px; font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  outline: none; border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102,126,234,0.1);
}
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

/* Import */
.import-tips {
  background: #f0f9ff; border-radius: 8px; padding: 16px;
  margin-bottom: 20px;
}
.import-tips h4 { margin: 0 0 8px; font-size: 14px; color: #0369a1; }
.import-tips ul { margin: 0; padding-left: 20px; font-size: 13px; color: #4b5563; }
.import-tips li { margin-bottom: 4px; }
.template-link { display: inline-block; margin-top: 10px; color: #667eea; text-decoration: none; font-size: 13px; }
.template-link:hover { text-decoration: underline; }

.file-upload {
  border: 2px dashed #d1d5db; border-radius: 12px;
  padding: 40px 20px; text-align: center; cursor: pointer;
  transition: border-color 0.2s, background 0.2s;
}
.file-upload:hover { border-color: #667eea; background: #f9fafb; }
.upload-icon { margin-bottom: 12px; }
.upload-icon svg { width: 48px; height: 48px; color: #9ca3af; }
.file-upload p { margin: 0; color: #6b7280; }
.file-upload .file-name { color: #667eea; font-weight: 500; }

.preview-section { margin-top: 20px; }
.preview-section h4 { margin: 0 0 12px; font-size: 14px; color: #374151; }
.preview-table { width: 100%; border-collapse: collapse; font-size: 13px; }
.preview-table th, .preview-table td {
  padding: 8px 12px; border: 1px solid #e5e7eb; text-align: left;
}
.preview-table th { background: #f9fafb; font-weight: 500; }
.total-count { margin-top: 12px; font-size: 13px; color: #6b7280; text-align: right; }
</style>
