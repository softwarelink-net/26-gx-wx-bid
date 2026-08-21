import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import type { UserRole } from '@/types'

const ALL_ROLES: UserRole[] = [
  'ROLE_SUPER_ADMIN',
  'ROLE_COMMAND_OFFICER',
  'ROLE_SITE_OPERATOR',
  'ROLE_DECISION_MAKER',
]

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'login',
        component: () => import('@/views/auth/LoginView.vue'),
        meta: { requiresAuth: false, title: '登录' },
      },
    ],
  },
  {
    path: '/tender',
    component: () => import('@/layouts/AuthLayout.vue'),
    children: [
      {
        path: '',
        name: 'tender',
        component: () => import('@/views/tender/TenderView.vue'),
        meta: { requiresAuth: false, title: '招标公告' },
      },
    ],
  },
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      {
        path: '',
        redirect: '/dashboard',
      },
      {
        path: 'dashboard',
        name: 'dashboard',
        component: () => import('@/views/dashboard/DashboardView.vue'),
        meta: {
          title: '可视指挥全景大屏',
          roles: ALL_ROLES,
        },
      },
      {
        path: 'video-dispatch',
        name: 'video-dispatch',
        component: () => import('@/views/video-dispatch/VideoDispatchView.vue'),
        meta: {
          title: '三级音视频调度',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER', 'ROLE_SITE_OPERATOR', 'ROLE_DECISION_MAKER'],
        },
      },
      {
        path: 'radar-gis',
        name: 'radar-gis',
        component: () => import('@/views/radar-gis/RadarGisView.vue'),
        meta: {
          title: '雷达时空 GIS 研判',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER', 'ROLE_DECISION_MAKER'],
        },
      },
      {
        path: 'operation-tasks',
        name: 'operation-tasks',
        component: () => import('@/views/operation-tasks/OperationTasksView.vue'),
        meta: {
          title: '空域审批与作业指令',
          roles: ['ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER', 'ROLE_SITE_OPERATOR'],
        },
      },
      {
        path: 'system',
        name: 'system',
        component: () => import('@/views/system/SystemView.vue'),
        meta: {
          title: '系统总控与审计',
          roles: ['ROLE_SUPER_ADMIN'],
        },
      },
      {
        path: '403',
        name: 'forbidden',
        component: () => import('@/views/auth/ForbiddenView.vue'),
        meta: { title: '无权限', roles: ALL_ROLES },
      },
    ],
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/dashboard',
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

router.beforeEach((to, _from, next) => {
  const auth = useAuthStore()

  // Any matched record with requiresAuth: false is public
  const isPublic = to.matched.some((r) => r.meta.requiresAuth === false)
  if (isPublic) {
    if (to.name === 'login' && auth.isAuthenticated) {
      next('/dashboard')
      return
    }
    next()
    return
  }

  if (!auth.isAuthenticated) {
    next({ path: '/login', query: { redirect: to.fullPath } })
    return
  }

  const roles = (to.meta.roles || to.matched.find((r) => r.meta.roles)?.meta.roles) as
    | UserRole[]
    | undefined
  if (roles && !auth.hasRole(roles)) {
    next('/403')
    return
  }

  next()
})

router.afterEach((to) => {
  const base = '2026广西人影办音视频调度与指挥显示系统招标公告'
  const title = (to.meta.title as string) || ''
  document.title = title ? `${title} · ${base}` : base
})

export default router
