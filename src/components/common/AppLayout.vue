<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()
const collapsed = ref(false)

const menuItems = [
  {
    title: 'Dashboard',
    icon: 'Odometer',
    route: '/dashboard',
  },
  {
    title: 'Platform',
    icon: 'Setting',
    children: [
      { title: 'Employees', route: '/platform/employees' },
      { title: 'Organizations', route: '/platform/organizations' },
    ],
  },
  {
    title: 'Finance',
    icon: 'Money',
    children: [
      { title: 'Fin Accounts', route: '/finance/finAccounts' },
    ],
  },
  {
    title: 'Logistics',
    icon: 'Van',
    children: [
      { title: 'Purchase Contracts', route: '/logistics/purchaseContracts' },
      { title: 'Purchase Requests', route: '/logistics/purchaseRequests' },
      { title: 'Inquiries', route: '/logistics/inquiries' },
      { title: 'Inbound Deliveries', route: '/logistics/inboundDeliveries' },
      { title: 'Outbound Deliveries', route: '/logistics/outboundDeliveries' },
    ],
  },
  {
    title: 'Sales',
    icon: 'ShoppingCart',
    children: [
      { title: 'Sales Contracts', route: '/sales/salesContracts' },
      { title: 'Sales Return Orders', route: '/sales/salesReturnOrders' },
    ],
  },
  {
    title: 'Production',
    icon: 'Operation',
    children: [
      { title: 'Production Orders', route: '/production/productionOrders' },
      { title: 'Production Plans', route: '/production/productionPlans' },
    ],
  },
]

function handleLogout() {
  authStore.logout()
  router.push('/login')
}
</script>

<template>
  <el-container style="height: 100vh">
    <!-- Sidebar -->
    <el-aside :width="collapsed ? '64px' : '220px'" style="transition: width 0.2s; background: #001529">
      <div class="logo" :class="{ collapsed }">
        <span v-if="!collapsed">IntelligentService</span>
        <span v-else>IS</span>
      </div>
      <el-menu
        :collapse="collapsed"
        background-color="#001529"
        text-color="#ffffffa6"
        active-text-color="#ffffff"
        router
      >
        <template v-for="item in menuItems" :key="item.title">
          <el-menu-item v-if="!item.children" :index="item.route">
            <el-icon><component :is="item.icon" /></el-icon>
            <template #title>{{ item.title }}</template>
          </el-menu-item>
          <el-sub-menu v-else :index="item.title">
            <template #title>
              <el-icon><component :is="item.icon" /></el-icon>
              <span>{{ item.title }}</span>
            </template>
            <el-menu-item v-for="child in item.children" :key="child.route" :index="child.route">
              {{ child.title }}
            </el-menu-item>
          </el-sub-menu>
        </template>
      </el-menu>
    </el-aside>

    <el-container>
      <!-- Header -->
      <el-header style="background: #fff; border-bottom: 1px solid #e8eaec; display: flex; align-items: center; justify-content: space-between; padding: 0 20px">
        <el-button :icon="collapsed ? 'Expand' : 'Fold'" text @click="collapsed = !collapsed" />
        <div style="display: flex; align-items: center; gap: 12px">
          <span style="color: #606266; font-size: 14px">{{ authStore.user?.userId }} ({{ authStore.user?.client }})</span>
          <el-button type="danger" text @click="handleLogout">Logout</el-button>
        </div>
      </el-header>

      <!-- Main content -->
      <el-main style="background: #f5f7fa; padding: 20px">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.logo {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.5px;
  border-bottom: 1px solid #ffffff1a;
  white-space: nowrap;
  overflow: hidden;
}
.logo.collapsed {
  font-size: 14px;
}
</style>
