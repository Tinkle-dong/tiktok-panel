<template>
  <div class="accounts-page">
    <div class="page-header">
      <h2>账号管理</h2>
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
          新增账号
        </button>
      </div>
    </div>

    <!-- 统计栏 -->
    <div class="stats-bar">
      <div class="stat">
        <span class="label">总计</span>
        <span class="value">{{ accounts.length }}</span>
      </div>
      <div class="stat">
        <span class="label">活跃</span>
        <span class="value active">{{ accounts.filter(a => a.status === 'active').length }}</span>
      </div>
      <div class="stat">
        <span class="label">禁用</span>
        <span class="value inactive">{{ accounts.filter(a => a.status !== 'active').length }}</span>
      </div>
    </div>

    <!-- 账号表格 -->
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th @click="sortBy('seq_no')" class="sortable" :class="{ active: sortKey === 'seq_no' }">
              序号 <span class="sort-icon">{{ sortKey === 'seq_no' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('username')" class="sortable" :class="{ active: sortKey === 'username' }">
              username <span class="sort-icon">{{ sortKey === 'username' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('mobile')" class="sortable" :class="{ active: sortKey === 'mobile' }">
              mobile <span class="sort-icon">{{ sortKey === 'mobile' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('mail')" class="sortable" :class="{ active: sortKey === 'mail' }">
              mail <span class="sort-icon">{{ sortKey === 'mail' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('store_country')" class="sortable" :class="{ active: sortKey === 'store_country' }">
              store_country <span class="sort-icon">{{ sortKey === 'store_country' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('expire')" class="sortable" :class="{ active: sortKey === 'expire' }">
              expire <span class="sort-icon">{{ sortKey === 'expire' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('follower_count')" class="sortable" :class="{ active: sortKey === 'follower_count' }">
              粉丝 <span class="sort-icon">{{ sortKey === 'follower_count' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th @click="sortBy('video_count')" class="sortable" :class="{ active: sortKey === 'video_count' }">
              视频 <span class="sort-icon">{{ sortKey === 'video_count' ? (sortAsc ? '▲' : '▼') : '↕' }}</span>
            </th>
            <th>has_password</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="account in sortedAccounts" :key="account.id">
            <td>{{ account.seq_no || account.id }}</td>
            <td><strong>{{ account.username }}</strong></td>
            <td class="mono">{{ account.mobile || '-' }}</td>
            <td>{{ account.mail || '-' }}</td>
            <td>{{ account.store_country || '-' }}</td>
            <td>{{ account.expire || '-' }}</td>
            <td>{{ account.follower_count || 0 }}</td>
            <td>{{ account.video_count || 0 }}</td>
            <td>
              <span :class="['badge', account.has_password === 'true' ? 'yes' : 'no']">
                {{ account.has_password === 'true' ? '有' : '无' }}
              </span>
            </td>
            <td>
              <span :class="['status-badge', account.status === 'active' ? 'active' : 'inactive']">
                {{ account.status === 'active' ? '活跃' : '禁用' }}
              </span>
            </td>
            <td>
              <div class="action-btns">
                <button class="btn-icon" @click="openDialog(account)" title="编辑">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button class="btn-icon" @click="showDetail(account)" title="详情">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="11" cy="11" r="8"></circle>
                    <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                  </svg>
                </button>
                <button class="btn-icon danger" @click="handleDelete(account.id)" title="删除">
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
      <div class="empty-state" v-if="!accounts.length">
        <p>暂无账号数据</p>
        <p class="hint">点击"新增账号"或"Excel 导入"添加账号</p>
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <div class="modal-overlay" v-if="showDialog" @click.self="showDialog = false">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3>{{ isEdit ? '编辑账号' : '新增账号' }}</h3>
          <button class="btn-close" @click="showDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label>账号序号</label>
              <input v-model="form.seq_no" type="text" placeholder="账号序号" />
            </div>
            <div class="form-group">
              <label>username <span class="required">*</span></label>
              <input v-model="form.username" type="text" placeholder="TikTok 用户名" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>mobile</label>
              <input v-model="form.mobile" type="text" placeholder="手机号" />
            </div>
            <div class="form-group">
              <label>mobiles</label>
              <input v-model="form.mobiles" type="text" placeholder="备用手机号" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>mail</label>
              <input v-model="form.mail" type="text" placeholder="邮箱" />
            </div>
            <div class="form-group">
              <label>new_password</label>
              <input v-model="form.new_password" type="text" placeholder="密码" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>sms_url</label>
              <input v-model="form.sms_url" type="text" placeholder="短信接码URL" />
            </div>
            <div class="form-group">
              <label>expire</label>
              <input v-model="form.expire" type="text" placeholder="到期时间" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>store_country</label>
              <input v-model="form.store_country" type="text" placeholder="国家" />
            </div>
            <div class="form-group">
              <label>has_password</label>
              <select v-model="form.has_password">
                <option value="true">true</option>
                <option value="false">false</option>
              </select>
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>followerCount</label>
              <input v-model="form.follower_count" type="number" placeholder="粉丝数" />
            </div>
            <div class="form-group">
              <label>followingCount</label>
              <input v-model="form.following_count" type="number" placeholder="关注数" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>videoCount</label>
              <input v-model="form.video_count" type="number" placeholder="视频数" />
            </div>
            <div class="form-group">
              <label>heartCount</label>
              <input v-model="form.heart_count" type="number" placeholder="点赞数" />
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label>user_create_time</label>
              <input v-model="form.user_create_time" type="text" placeholder="账号创建时间" />
            </div>
            <div class="form-group">
              <label>状态</label>
              <select v-model="form.status">
                <option value="active">活跃</option>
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
          <button class="btn-secondary" @click="showDialog = false">取消</button>
          <button class="btn-primary" @click="handleSubmit">确定</button>
        </div>
      </div>
    </div>

    <!-- 详情弹窗 -->
    <div class="modal-overlay" v-if="showDetailDialog" @click.self="showDetailDialog = false">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3>账号详情 - {{ detailData.username }}</h3>
          <button class="btn-close" @click="showDetailDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-grid">
            <div class="detail-item" v-for="(val, key) in detailFields" :key="key">
              <span class="detail-label">{{ key }}</span>
              <span class="detail-value">{{ detailData[val] || '-' }}</span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Excel 导入弹窗 -->
    <div class="modal-overlay" v-if="showImportDialog" @click.self="showImportDialog = false">
      <div class="modal modal-lg">
        <div class="modal-header">
          <h3>Excel 导入账号</h3>
          <button class="btn-close" @click="showImportDialog = false">×</button>
        </div>
        <div class="modal-body">
          <div class="import-tips">
            <h4>导入说明</h4>
            <ul>
              <li>支持 .xlsx、.xls、.csv 格式</li>
              <li>表头：账号序号、mobile、sms_url、expire、username、new_password、store_country、followerCount、followingCount、videoCount、heartCount、user_create_time、mail、mobiles、has_password</li>
              <li>username 为必填项</li>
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
                  <th>序号</th>
                  <th>username</th>
                  <th>mobile</th>
                  <th>mail</th>
                  <th>store_country</th>
                  <th>expire</th>
                  <th>has_password</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="(row, i) in previewData.slice(0, 5)" :key="i">
                  <td>{{ row.seq_no }}</td>
                  <td>{{ row.username }}</td>
                  <td>{{ row.mobile }}</td>
                  <td>{{ row.mail }}</td>
                  <td>{{ row.store_country }}</td>
                  <td>{{ row.expire }}</td>
                  <td>{{ row.has_password }}</td>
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
import { getAccounts, createAccount, updateAccount, deleteAccount, batchCreateAccounts } from '../api'
import * as XLSX from 'xlsx'

const accounts = ref([])
const showDialog = ref(false)
const showImportDialog = ref(false)
const showDetailDialog = ref(false)
const isEdit = ref(false)
const detailData = ref({})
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

const sortedAccounts = computed(() => {
  const list = [...accounts.value]
  const key = sortKey.value
  const asc = sortAsc.value
  
  return list.sort((a, b) => {
    let va = a[key]
    let vb = b[key]
    
    // 明确的数字字段
    if (['follower_count', 'following_count', 'video_count', 'heart_count', 'id', 'seq_no'].includes(key)) {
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

const emptyForm = () => ({
  id: null, seq_no: '', mobile: '', sms_url: '', expire: '', username: '',
  new_password: '', store_country: '', follower_count: 0, following_count: 0,
  video_count: 0, heart_count: 0, user_create_time: '', mail: '',
  mobiles: '', has_password: 'false', status: 'active', notes: ''
})

const form = ref(emptyForm())

const detailFields = {
  '账号序号': 'seq_no', 'username': 'username', 'mobile': 'mobile',
  'mobiles': 'mobiles', 'mail': 'mail', 'new_password': 'new_password',
  'sms_url': 'sms_url', 'expire': 'expire', 'store_country': 'store_country',
  'has_password': 'has_password', 'followerCount': 'follower_count',
  'followingCount': 'following_count', 'videoCount': 'video_count',
  'heartCount': 'heart_count', 'user_create_time': 'user_create_time',
  '状态': 'status', '备注': 'notes'
}

const loadData = async () => {
  const res = await getAccounts()
  accounts.value = res.data
}

const openDialog = (row = null) => {
  isEdit.value = !!row
  form.value = row ? { ...row } : emptyForm()
  showDialog.value = true
}

const showDetail = (row) => {
  detailData.value = row
  showDetailDialog.value = true
}

const handleSubmit = async () => {
  if (!form.value.username) return alert('username 不能为空')
  
  // 验证序号唯一性
  if (form.value.seq_no) {
    const existing = accounts.value.find(a => a.seq_no === form.value.seq_no && a.id !== form.value.id)
    if (existing) {
      alert('该序号已存在')
      return
    }
  }
  
  try {
    if (isEdit.value) {
      await updateAccount(form.value.id, form.value)
    } else {
      await createAccount(form.value)
    }
    showDialog.value = false
    loadData()
  } catch (e) {
    alert('操作失败')
  }
}

const handleDelete = async (id) => {
  if (!confirm('确认删除该账号？')) return
  await deleteAccount(id)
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
    previewData.value = json.map(row => ({
      seq_no: String(row['账号序号'] || row['seq_no'] || ''),
      mobile: String(row['mobile'] || ''),
      sms_url: String(row['sms_url'] || ''),
      expire: String(row['expire'] || ''),
      username: String(row['username'] || ''),
      new_password: String(row['new_password'] || ''),
      store_country: String(row['store_country'] || ''),
      follower_count: Number(row['followerCount'] || row['follower_count'] || 0),
      following_count: Number(row['followingCount'] || row['following_count'] || 0),
      video_count: Number(row['videoCount'] || row['video_count'] || 0),
      heart_count: Number(row['heartCount'] || row['heart_count'] || 0),
      user_create_time: String(row['user_create_time'] || ''),
      mail: String(row['mail'] || ''),
      mobiles: String(row['mobiles'] || ''),
      has_password: String(row['has_password'] || 'false'),
      status: 'active',
      notes: ''
    })).filter(r => r.username)
  }
  reader.readAsArrayBuffer(file)
}

const handleImport = async () => {
  importing.value = true
  try {
    // 构建序号到记录的映射
    const existingMap = new Map()
    for (const item of accounts.value) {
      if (item.seq_no) {
        existingMap.set(item.seq_no, item)
      }
    }
    
    // 检查重复序号
    const duplicates = previewData.value.filter(item => item.seq_no && existingMap.has(item.seq_no))
    if (duplicates.length > 0) {
      const ids = duplicates.slice(0, 5).map(d => d.seq_no).join(', ')
      const confirmMsg = `检测到 ${duplicates.length} 条重复序号：\n${ids}${duplicates.length > 5 ? '...' : ''}\n\n是否覆盖这些记录？`
      if (!confirm(confirmMsg)) {
        importing.value = false
        return
      }
    }
    
    let created = 0, updated = 0
    for (const item of previewData.value) {
      if (!item.username) continue
      
      const existing = existingMap.get(item.seq_no)
      if (existing) {
        await updateAccount(existing.id, { ...existing, ...item })
        updated++
      } else {
        await createAccount(item)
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

const downloadTemplate = () => {
  const data = [
    { '账号序号': '1', 'mobile': '1234567890', 'sms_url': 'http://sms.api/send', 'expire': '2026-12-31', 'username': 'test_user1', 'new_password': 'pass123', 'store_country': 'US', 'followerCount': 1000, 'followingCount': 500, 'videoCount': 50, 'heartCount': 10000, 'user_create_time': '2025-01-01', 'mail': 'test1@email.com', 'mobiles': '1234567890', 'has_password': 'true' },
    { '账号序号': '2', 'mobile': '1234567891', 'sms_url': 'http://sms.api/send', 'expire': '2026-12-31', 'username': 'test_user2', 'new_password': 'pass456', 'store_country': 'UK', 'followerCount': 2000, 'followingCount': 600, 'videoCount': 60, 'heartCount': 20000, 'user_create_time': '2025-01-02', 'mail': 'test2@email.com', 'mobiles': '1234567891', 'has_password': 'false' }
  ]
  const ws = XLSX.utils.json_to_sheet(data)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, '账号模板')
  XLSX.writeFile(wb, '账号导入模板.xlsx')
}

onMounted(loadData)
</script>

<style scoped>
.accounts-page { max-width: 1600px; }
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
.btn-primary:disabled { opacity: 0.6; cursor: not-allowed; transform: none; }
.btn-primary svg, .btn-secondary svg { width: 18px; height: 18px; }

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
.data-table th.sortable {
  cursor: pointer; user-select: none;
  transition: background 0.2s;
}
.data-table th.sortable:hover { background: #f0f0f0; }
.data-table th.sortable.active { color: #667eea; }
.sort-icon { margin-left: 4px; font-size: 10px; opacity: 0.6; }
.data-table th.sortable.active .sort-icon { opacity: 1; }
.data-table td { color: #4b5563; font-size: 13px; }
.data-table tr:hover td { background: #f9fafb; }
.mono { font-family: monospace; }

.status-badge {
  display: inline-block; padding: 3px 10px;
  border-radius: 20px; font-size: 12px; font-weight: 500;
}
.status-badge.active { background: #d1fae5; color: #059669; }
.status-badge.inactive { background: #fee2e2; color: #dc2626; }

.badge { display: inline-block; padding: 3px 10px; border-radius: 20px; font-size: 12px; }
.badge.yes { background: #d1fae5; color: #059669; }
.badge.no { background: #f3f4f6; color: #6b7280; }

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
.modal-lg { width: 700px; }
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

/* 详情 */
.detail-grid {
  display: grid; grid-template-columns: 1fr 1fr; gap: 12px;
}
.detail-item {
  display: flex; flex-direction: column; gap: 4px;
  padding: 10px 12px; background: #f9fafb; border-radius: 8px;
}
.detail-label { font-size: 12px; color: #9ca3af; }
.detail-value { font-size: 14px; color: #1a1a2e; font-weight: 500; word-break: break-all; }

/* 导入 */
.import-tips {
  background: #f0f9ff; border-radius: 8px; padding: 16px; margin-bottom: 20px;
}
.import-tips h4 { margin: 0 0 8px; font-size: 14px; color: #0369a1; }
.import-tips ul { margin: 0; padding-left: 20px; font-size: 12px; color: #4b5563; }
.import-tips li { margin-bottom: 4px; }
.template-link { display: inline-block; margin-top: 10px; color: #667eea; text-decoration: none; font-size: 13px; }
.template-link:hover { text-decoration: underline; }

.file-upload {
  border: 2px dashed #d1d5db; border-radius: 12px;
  padding: 30px 20px; text-align: center; cursor: pointer;
}
.file-upload:hover { border-color: #667eea; background: #f9fafb; }
.upload-icon svg { width: 40px; height: 40px; color: #9ca3af; }
.file-upload p { margin: 8px 0 0; color: #6b7280; font-size: 14px; }
.file-upload .file-name { color: #667eea; font-weight: 500; }

.preview-section { margin-top: 20px; }
.preview-section h4 { margin: 0 0 10px; font-size: 14px; color: #374151; }
.preview-table { width: 100%; border-collapse: collapse; font-size: 12px; }
.preview-table th, .preview-table td {
  padding: 7px 10px; border: 1px solid #e5e7eb; text-align: left;
}
.preview-table th { background: #f9fafb; font-weight: 500; }
.total-count { margin-top: 10px; font-size: 13px; color: #6b7280; text-align: right; }
</style>
