import { createRouter, createWebHistory } from 'vue-router'
import Dashboard from '../views/Dashboard.vue'
import Accounts from '../views/Accounts.vue'
import Tasks from '../views/Tasks.vue'
import Proxies from '../views/Proxies.vue'
import VPS from '../views/VPS.vue'
import Phones from '../views/Phones.vue'
import Listings from '../views/Listings.vue'

const routes = [
  { path: '/', component: Dashboard },
  { path: '/accounts', component: Accounts },
  { path: '/tasks', component: Tasks },
  { path: '/proxies', component: Proxies },
  { path: '/vps', component: VPS },
  { path: '/phones', component: Phones },
  { path: '/listings', component: Listings }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
