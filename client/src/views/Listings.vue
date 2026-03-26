<template>
  <div class="listings-page">
    <div class="page-header">
      <h2>上架管理</h2>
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
          添加记录
        </button>
      </div>
    </div>

    <!-- 统计栏 -->
    <div class="stats-bar">
      <div class="stat">
        <span class="label">总计</span>
        <span class="value">{{ listings.length }}</span>
      </div>
      <div class="stat">
        <span class="label">上架中</span>
        <span class="value active">{{ listings.filter(l => l.status === 'active').length }}</span>
      </div>
      <div class="stat">
        <span class="label">已下架</span>
        <span class="value inactive">{{ listings.filter(l => l.status === 'offline').length }}</span>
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
            <th @click="sortBy('phone_id')" class="sortable" :class="{ active: sortKey === 'phone_id' }">
              手机编号 <span class="sort-icon">{{ sortKey === 'phone_id' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('ms_code')" class="sortable" :class="{ active: sortKey === 'ms_code' }">
              MS编号 <span class="sort-icon">{{ sortKey === 'ms_code' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('location')" class="sortable" :class="{ active: sortKey === 'location' }">
              位置 <span class="sort-icon">{{ sortKey === 'location' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('account')" class="sortable" :class="{ active: sortKey === 'account' }">
              登录账号 <span class="sort-icon">{{ sortKey === 'account' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('proxy_node')" class="sortable" :class="{ active: sortKey === 'proxy_node' }">
              连接节点 <span class="sort-icon">{{ sortKey === 'proxy_node' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('status')" class="sortable" :class="{ active: sortKey === 'status' }">
              状态 <span class="sort-icon">{{ sortKey === 'status' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>备注</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="listing in sortedListings" :key="listing.id">
            <td>{{ listing.id }}</td>
            <td><strong>{{ listing.phone_id || '-' }}</strong></td>
            <td class="mono">{{ listing.ms_code || '-' }}</td>
            <td>{{ listing.location || '-' }}</td>
            <td>
              <template v-if="listing.account">
                <span v-for="(acc, idx) in listing.account.split(',')" :key="idx" style="display: block; margin: 2px 0;">
                  {{ getAccountDisplay(acc) }}
                </span>
              </template>
              <span v-else>-</span>
            </td>
            <td class="mono">{{ listing.proxy_node || '-' }}</td>
            <td>
              <span :class="['status-badge', listing.status]">
                {{ statusLabel(listing.status) }}
              </span>
            </td>
            <td>{{ listing.notes || '-' }}</td>
            <td>
              <div class="action-btns">
                <button class="btn-icon" @click="openDialog(listing)" title="编辑">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="btn-icon danger" @click="handleDelete(listing.id)" title="删除">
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
      <div class="empty-state" v-if="!listings.length">
        <p>暂无上架记录</p>
        <p class="hint">点击"添加记录"或"Excel 导入"</p>
      </div>
    </div>

    <!-- 添加/编辑弹窗 -->
    <div class="modal-overlay" v-if="showDialog" @click.self="showDialog = false">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3>{{ isEdit ? '编辑记录' : '添加记录' }}</h3>
          <button class="btn-close" @click="showDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>手机编号 *</label>
              <select v-model="form.phone_id">
                <option value="">请选择手机</option>
                <option v-for="phone in phones" :key="phone.id" :value="phone.phone_id">
                  {{ phone.phone_id }} - {{ phone.model || '未设置型号' }}
                </option>
              </select>
            </div>
            <div class="form-group">
              <label>MS编号</label>
              <input v-model="form.ms_code" type="text" placeholder="MS编号" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>位置</label>
              <input v-model="form.location" type="text" placeholder="手机位置" />
            </div>
            <div class="form-group">
              <label>连接节点</label>
              <select v-model="form.proxy_node">
                <option value="">请选择代理节点</option>
                <option v-for="proxy in proxies" :key="proxy.id" :value="proxy.name">
                  {{ proxy.name }} - {{ proxy.host }}:{{ proxy.port }}
                </option>
              </select>
            </div>
          </div>
          <div class="form-group">
            <label>登录账号（多选）</label>
            <select v-model="selectedAccounts" multiple style="height: 150px;">
              <option v-for="acc in accounts" :key="acc.id" :value="acc.username">
                {{ (acc.seq_no || acc.id) + '-' + acc.username }}
              </option>
            </select>
            <p class="selected-info" v-if="selectedAccounts.length">已选: {{ selectedAccounts.join(', ') }}</p>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>状态</label>
              <select v-model="form.status">
                <option value="active">上架中</option>
                <option value="offline">已下架</option>
              </select>
            </div>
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
          <h3>Excel 导入上架记录</h3>
          <button class="btn-close" @click="showImportDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="import-tips">
            <h4>导入说明</h4>
            <ul>
              <li>支持 .xlsx、.xls、.csv 格式</li>
              <li>Excel 表头：手机编号、MS编号、位置、登录账号、连接节点、状态、备注</li>
              <li>手机编号为必填项</li>
              <li>相同手机编号的记录将覆盖原有数据</li>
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
                  <th>手机编号</th>
                  <th>MS编号</th>
                  <th>位置</th>
                  <th>登录账号</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in previewData.slice(0, 5)" :key="i">
                  <td>{{ row.phone_id }}</td>
                  <td>{{ row.ms_code }}</td>
                  <td>{{ row.location }}</td>
                  <td>{{ row.account }}</td>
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
import { getListings, createListing, updateListing, deleteListing, getPhones, getAccounts, getProxies } from '../api'
import * as XLSX from 'xlsx'

const listings = ref([])
const phones = ref([])
const accounts = ref([])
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

const sortedListings = computed(() => {
  const list = [...listings.value]
  const key = sortKey.value
  const asc = sortAsc.value
  
  return list.sort((a, b) => {
    let va = a[key]
    let vb = b[key]
    
    // ID 数字排序
    if (key === 'id') {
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
  id: null, phone_id: '', ms_code: '', location: '', account: '', proxy_node: '', status: 'active', notes: ''
})

// 多选账号
const selectedAccounts = ref([])

const statusLabel = (s) => ({ active: '上架中', offline: '已下架' }[s] || s)

// 根据 username 获取账号显示格式（序号-USERNAME）
const getAccountDisplay = (username) => {
  if (!username) return '-'
  
  const acc = accounts.value.find(a => a.username === username)
  if (acc) {
    return `${acc.seq_no || acc.id}-${acc.username}`
  }
  return username
}

const loadData = async () => {
  const [listingsRes, phonesRes, accountsRes, proxiesRes] = await Promise.all([
    getListings(),
    getPhones(),
    getAccounts(),
    getProxies()
  ])
  listings.value = listingsRes.data
  phones.value = phonesRes.data
  accounts.value = accountsRes.data
  proxies.value = proxiesRes.data
}

const openDialog = async (row = null) => {
  // 确保下拉数据已加载
  if (!phones.value.length) {
    const [phonesRes, accountsRes, proxiesRes] = await Promise.all([
      getPhones(),
      getAccounts(),
      getProxies()
    ])
    phones.value = phonesRes.data
    accounts.value = accountsRes.data
    proxies.value = proxiesRes.data
  }
  
  if (row) {
    isEdit.value = true
    form.value = { ...row }
    // 解析已选账号（逗号分隔）
    selectedAccounts.value = row.account ? row.account.split(',').map(s => s.trim()).filter(s => s) : []
  } else {
    isEdit.value = false
    form.value = { id: null, phone_id: '', ms_code: '', location: '', account: '', proxy_node: '', status: 'active', notes: '' }
    selectedAccounts.value = []
  }
  showDialog.value = true
}

const handleSubmit = async () => {
  // 将多选账号转为逗号分隔字符串
  form.value.account = selectedAccounts.value.join(',')
  
  try {
    if (isEdit.value) {
      await updateListing(form.value.id, form.value)
    } else {
      await createListing(form.value)
    }
    showDialog.value = false
    loadData()
  } catch (e) {
    alert('操作失败')
  }
}

const handleDelete = async (id) => {
  if (!confirm('确认删除？')) return
  await deleteListing(id)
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
      // 获取所有可能的列名（支持中文和英文）
      const getValue = (...keys) => {
        for (const key of keys) {
          if (row[key] !== undefined && row[key] !== null && row[key] !== '') {
            return String(row[key]).trim()
          }
        }
        return ''
      }
      
      // 处理账号：支持序号或用户名，支持逗号分隔多个
      let accountValue = getValue('登录账号', 'account', '用户名', 'username')
      if (accountValue) {
        // 拆分多个账号
        const accList = accountValue.split(',').map(s => s.trim()).filter(Boolean)
        const resolved = accList.map(val => {
          // 如果是纯数字，尝试匹配序号（转成字符串比较）
          if (/^\d+$/.test(val)) {
            const acc = accounts.value.find(a => String(a.seq_no) === String(val))
            if (acc) return acc.username
          }
          // 尝试直接匹配 username
          const accByName = accounts.value.find(a => a.username === val)
          if (accByName) return accByName.username
          return val
        })
        accountValue = resolved.join(',')
      }
      
      return {
        phone_id: getValue('手机编号', 'phone_id', '手机', 'phone'),
        ms_code: getValue('MS编号', 'ms_code', 'MS', 'ms'),
        location: getValue('位置', 'location', 'loc'),
        account: accountValue,
        proxy_node: getValue('连接节点', 'proxy_node', '节点', 'proxy'),
        status: 'active',
        notes: getValue('备注', 'notes', 'note')
      }
    }).filter(r => r.phone_id)
  }
  reader.readAsArrayBuffer(file)
}

const handleImport = async () => {
  importing.value = true
  try {
    // 构建手机编号到记录的映射
    const existingMap = new Map()
    for (const item of listings.value) {
      if (item.phone_id) {
        existingMap.set(item.phone_id, item)
      }
    }
    
    // 构建手机编号黑名单（不存在的）
    const phoneIds = new Set(phones.value.map(p => p.phone_id).filter(Boolean))
    const proxyNames = new Set(proxies.value.map(p => p.name).filter(Boolean))
    const accountNames = new Set(accounts.value.map(a => a.username).filter(Boolean))
    
    const invalidPhones = []
    const invalidProxies = []
    const invalidAccounts = []
    
    for (const item of previewData.value) {
      if (item.phone_id && !phoneIds.has(item.phone_id)) {
        invalidPhones.push(item.phone_id)
      }
      if (item.proxy_node && !proxyNames.has(item.proxy_node)) {
        invalidProxies.push(item.proxy_node)
      }
      if (item.account) {
        // 账号可能是多选，逗号分隔
        const accs = item.account.split(',').map(s => s.trim()).filter(Boolean)
        for (const acc of accs) {
          if (!accountNames.has(acc) && !invalidAccounts.includes(acc)) {
            invalidAccounts.push(acc)
          }
        }
      }
    }
    
    // 检查无效数据
    if (invalidPhones.length > 0 || invalidProxies.length > 0 || invalidAccounts.length > 0) {
      let msg = '以下数据无效：\n\n'
      if (invalidPhones.length > 0) {
        msg += `手机编号（不在手机管理中）：${invalidPhones.slice(0, 5).join(', ')}${invalidPhones.length > 5 ? '...' : ''}\n`
      }
      if (invalidProxies.length > 0) {
        msg += `连接节点（不在代理节点中）：${invalidProxies.slice(0, 5).join(', ')}${invalidProxies.length > 5 ? '...' : ''}\n`
      }
      if (invalidAccounts.length > 0) {
        msg += `登录账号（不在账号管理中）：${invalidAccounts.slice(0, 5).join(', ')}${invalidAccounts.length > 5 ? '...' : ''}\n`
      }
      msg += '\n请修正后再导入。'
      alert(msg)
      importing.value = false
      return
    }
    
    // 检查重复手机编号
    const duplicates = previewData.value.filter(item => item.phone_id && existingMap.has(item.phone_id))
    if (duplicates.length > 0) {
      const ids = duplicates.slice(0, 5).map(d => d.phone_id).join(', ')
      const confirmMsg = `检测到 ${duplicates.length} 条重复手机编号：\n${ids}${duplicates.length > 5 ? '...' : ''}\n\n是否覆盖这些记录？`
      if (!confirm(confirmMsg)) {
        importing.value = false
        return
      }
    }
    
    let created = 0, updated = 0
    for (const item of previewData.value) {
      if (!item.phone_id) continue
      
      const existing = existingMap.get(item.phone_id)
      if (existing) {
        // 更新已存在的记录
        await updateListing(existing.id, { ...existing, ...item })
        updated++
      } else {
        // 创建新记录
        await createListing(item)
        created++
      }
    }
    
    alert(`导入完成：新增 ${created} 条，更新 ${updated} 条`)
    resetImport()
    loadData()
  } catch (e) {
    console.error(e)
    alert('导入失败：' + (e.message || '未知错误'))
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
    { '手机编号': 'PH001', 'MS编号': 'MS-001', '位置': 'A-01-01', '登录账号': 'user1,user2', '连接节点': '节点1', '状态': 'active', '备注': '测试1' },
    { '手机编号': 'PH002', 'MS编号': 'MS-002', '位置': 'A-01-02', '登录账号': 'user3', '连接节点': '节点2', '状态': 'active', '备注': '测试2' }
  ]
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '上架模板')
  XLSX.writeFile(wb, '上架导入模板.xlsx')
}

onMounted(loadData)
</script>

<style scoped>
.listings-page { max-width: 1400px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 24px; }
.page-header h2 { margin: 0; font-size: 24px; color: #1a1a2e; }
.header-actions { display: flex; gap: 12px; }

.btn-primary {
  display: flex; align-items: center; gap: 8px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white; border: none; padding: 10px 20px;
  border-radius: 8px; font-size: 14px; font-weight: 500;
  cursor: pointer;
}
.btn-primary svg { width: 18px; height: 18px; }
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; }

.btn-secondary {
  display: flex; align-items: center; gap: 8px;
  background: white; color: #374151; border: 1px solid #d1d5db;
  padding: 10px 20px; border-radius: 8px; font-size: 14px;
  cursor: pointer;
}
.btn-secondary svg { width: 18px; height: 18px; }

.stats-bar {
  display: flex; gap: 24px; margin-bottom: 20px; padding: 16px 20px;
  background: white; border-radius: 12px; box-shadow: 0 2px 10px rgba(0,0,0,0.04);
}
.stat { display: flex; align-items: center; gap: 8px; }
.stat .label { color: #6b7280; font-size: 14px; }
.stat .value { font-size: 20px; font-weight: 600; color: #1a1a2e; }
.stat .value.active { color: #10b981; }
.stat .value.inactive { color: #6b7280; }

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
  font-size: 13px;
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
.status-badge.offline { background: #f3f4f6; color: #6b7280; }

.action-btns { display: flex; gap: 8px; }
.btn-icon {
  background: none; border: none; padding: 8px;
  border-radius: 6px; cursor: pointer; color: #6b7280;
}
.btn-icon:hover { background: #f3f4f6; color: #667eea; }
.btn-icon.danger:hover { background: #fee2e2; color: #dc2626; }
.btn-icon svg { width: 18px; height: 18px; }

.empty-state { text-align: center; padding: 60px 20px; color: #9ca3af; }
.empty-state .hint { font-size: 13px; margin-top: 8px; }

.modal-overlay {
  position: fixed; top: 0; left: 0; right: 0; bottom: 0;
  background: rgba(0,0,0,0.5); display: flex;
  align-items: center; justify-content: center; z-index: 1000;
}
.modal {
  background: white; border-radius: 16px;
  width: 550px; max-width: 90vw; max-height: 90vh; overflow-y: auto;
}
.modal-header {
  display: flex; justify-content: space-between; align-items: center;
  padding: 20px 24px; border-bottom: 1px solid #f0f0f0;
}
.modal-header h3 { margin: 0; font-size: 18px; }
.btn-close { background: none; border: none; font-size: 24px; color: #9ca3af; cursor: pointer; }
.modal-body { padding: 24px; }
.modal-footer {
  display: flex; justify-content: flex-end; gap: 12px;
  padding: 16px 24px; border-top: 1px solid #f0f0f0;
}

.form-group { margin-bottom: 16px; }
.form-group label { display: block; font-size: 14px; font-weight: 500; color: #374151; margin-bottom: 6px; }
.form-group input, .form-group select, .form-group textarea {
  width: 100%; padding: 10px 12px; border: 1px solid #d1d5db;
  border-radius: 8px; font-size: 14px;
}
.form-group input:focus, .form-group select:focus, .form-group textarea:focus {
  outline: none; border-color: #667eea;
}
.form-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }

/* 多选账号 */
.multi-select { border: 1px solid #d1d5db; border-radius: 8px; max-height: 180px; overflow-y: auto; padding: 10px; }
.checkbox-list { display: flex; flex-wrap: wrap; gap: 8px; }
.checkbox-item { display: flex; align-items: center; gap: 4px; font-size: 13px; cursor: pointer; padding: 4px 8px; border-radius: 4px; background: #f9fafb; }
.checkbox-item:hover { background: #f0f0f0; }
.checkbox-item input { margin: 0; }
.acc-info { color: #9ca3af; font-size: 12px; }
.selected-info { margin-top: 8px; font-size: 12px; color: #667eea; }

.import-tips {
  background: #f0f9ff; border-radius: 8px; padding: 16px;
  margin-bottom: 20px;
}
.import-tips h4 { margin: 0 0 8px; font-size: 14px; color: #0369a1; }
.import-tips ul { margin: 0; padding-left: 20px; font-size: 13px; color: #4b5563; }
.template-link { display: inline-block; margin-top: 10px; color: #667eea; text-decoration: none; font-size: 13px; }
.template-link:hover { text-decoration: underline; }

.file-upload {
  border: 2px dashed #d1d5db; border-radius: 12px;
  padding: 40px 20px; text-align: center; cursor: pointer;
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

/* 账号标签，每个账号占一行 */
.account-tag {
  display: inline-block;
  font-size: 13px;
  color: #374151;
}
</style>
