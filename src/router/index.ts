import { createRouter, createWebHistory } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/login',
      name: 'login',
      component: () => import('@/views/auth/LoginView.vue'),
      meta: { requiresAuth: false },
    },
    {
      path: '/',
      component: () => import('@/components/common/AppLayout.vue'),
      meta: { requiresAuth: true },
      children: [
        {
          path: '',
          redirect: '/dashboard',
        },
        {
          path: 'dashboard',
          name: 'dashboard',
          component: () => import('@/views/DashboardView.vue'),
        },
        // Platform / Admin
        {
          path: 'platform/employees',
          name: 'employees',
          component: () => import('@/views/platform/EmployeeListView.vue'),
        },
        {
          path: 'platform/organizations',
          name: 'organizations',
          component: () => import('@/views/platform/OrganizationListView.vue'),
        },
        // Finance
        {
          path: 'finance/finAccounts',
          name: 'finAccounts',
          component: () => import('@/views/finance/FinAccountListView.vue'),
        },
        // Logistics — Purchase
        {
          path: 'logistics/purchaseContracts',
          name: 'PurchaseContractList',
          component: () => import('@/views/logistics/PurchaseContractListView.vue'),
        },
        {
          path: 'logistics/purchaseContracts/:uuid',
          name: 'PurchaseContractEditor',
          component: () => import('@/views/logistics/PurchaseContractEditorView.vue'),
        },
        {
          path: 'logistics/purchaseRequests',
          name: 'purchaseRequests',
          component: () => import('@/views/logistics/PurchaseRequestListView.vue'),
        },
        {
          path: 'logistics/inquiries',
          name: 'inquiries',
          component: () => import('@/views/logistics/InquiryListView.vue'),
        },
        // Logistics — Delivery
        {
          path: 'logistics/inboundDeliveries',
          name: 'inboundDeliveries',
          component: () => import('@/views/logistics/InboundDeliveryListView.vue'),
        },
        {
          path: 'logistics/outboundDeliveries',
          name: 'outboundDeliveries',
          component: () => import('@/views/logistics/OutboundDeliveryListView.vue'),
        },
        // Sales
        {
          path: 'sales/salesContracts',
          name: 'salesContracts',
          component: () => import('@/views/sales/SalesContractListView.vue'),
        },
        {
          path: 'sales/salesReturnOrders',
          name: 'salesReturnOrders',
          component: () => import('@/views/sales/SalesReturnOrderListView.vue'),
        },
        // Production
        {
          path: 'production/productionOrders',
          name: 'productionOrders',
          component: () => import('@/views/production/ProductionOrderListView.vue'),
        },
        {
          path: 'production/productionPlans',
          name: 'productionPlans',
          component: () => import('@/views/production/ProductionPlanListView.vue'),
        },
      ],
    },
    {
      path: '/:pathMatch(.*)*',
      redirect: '/',
    },
  ],
})

// Navigation guard
router.beforeEach((to) => {
  const authStore = useAuthStore()
  if (to.meta.requiresAuth !== false && !authStore.isAuthenticated) {
    return { name: 'login' }
  }
  if (to.name === 'login' && authStore.isAuthenticated) {
    return { name: 'dashboard' }
  }
})

export default router
