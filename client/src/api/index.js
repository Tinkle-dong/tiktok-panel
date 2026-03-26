import axios from 'axios'

const api = axios.create({
  baseURL: '/api'
})

// 认证相关
export const getAuthStatus = () => api.get('/auth/status')
export const initPassword = (password) => api.post('/auth/init', { password })
export const verifyPassword = (password) => api.post('/auth/verify', { password })

export const getDashboard = () => api.get('/dashboard')
export const getAccounts = () => api.get('/accounts')
export const getAccount = (id) => api.get(`/accounts/${id}`)
export const createAccount = (data) => api.post('/accounts', data)
export const updateAccount = (id, data) => api.put(`/accounts/${id}`, data)
export const deleteAccount = (id) => api.delete(`/accounts/${id}`)
export const batchCreateAccounts = (accounts) => api.post('/accounts/batch', { accounts })

export const getProxies = () => api.get('/proxies')
export const createProxy = (data) => api.post('/proxies', data)
export const updateProxy = (id, data) => api.put(`/proxies/${id}`, data)
export const deleteProxy = (id) => api.delete(`/proxies/${id}`)
export const getExpiringProxies = (days) => api.get(`/proxies/expiring?days=${days}`)
export const batchCreateProxies = (proxies) => api.post('/proxies/batch', { proxies })

// OwlProxy API
export const getOwlProxyList = (params) => api.get('/proxies/owl/list', { params })
export const syncOwlProxies = () => api.post('/proxies/owl/sync')
export const saveOwlApiKey = (apiKey) => api.post('/proxies/owl/apikey', { apiKey })
export const getOwlApiKeyStatus = () => api.get('/proxies/owl/apikey')

export const getVPS = () => api.get('/vps')
export const createVPS = (data) => api.post('/vps', data)
export const updateVPS = (id, data) => api.put(`/vps/${id}`, data)
export const deleteVPS = (id) => api.delete(`/vps/${id}`)
export const getExpiringVPS = (days) => api.get(`/vps/expiring?days=${days}`)

export const getTasks = (params) => api.get('/tasks', { params })
export const createTask = (data) => api.post('/tasks', data)
export const updateTask = (id, data) => api.put(`/tasks/${id}`, data)
export const completeTask = (id) => api.patch(`/tasks/${id}/complete`)
export const deleteTask = (id) => api.delete(`/tasks/${id}`)
export const generateTodayTasks = () => api.post('/tasks/generate-today')

// 手机管理
export const getPhones = () => api.get('/phones')
export const createPhone = (data) => api.post('/phones', data)
export const updatePhone = (id, data) => api.put(`/phones/${id}`, data)
export const deletePhone = (id) => api.delete(`/phones/${id}`)
export const batchCreatePhones = (phones) => api.post('/phones/batch', { phones })

// 上架管理
export const getListings = () => api.get('/listings')
export const createListing = (data) => api.post('/listings', data)
export const updateListing = (id, data) => api.put(`/listings/${id}`, data)
export const deleteListing = (id) => api.delete(`/listings/${id}`)
export const batchCreateListings = (listings) => api.post('/listings/batch', { listings })

export default api
