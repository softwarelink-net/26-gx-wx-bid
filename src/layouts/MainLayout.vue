<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { RouterLink, RouterView, useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useOpsStore } from '@/stores/ops'
import { ROLE_LABELS, type UserRole } from '@/types'

const route = useRoute()
const router = useRouter()
const auth = useAuthStore()
const ops = useOpsStore()
const collapsed = ref(false)

const navItems = [
  { to: '/dashboard', label: '可视指挥大屏', icon: '📊', roles: null as UserRole[] | null },
  { to: '/video-dispatch', label: '三级音视频调度', icon: '📹', roles: null },
  {
    to: '/radar-gis',
    label: '雷达时空 GIS',
    icon: '🛰️',
    roles: ['ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER', 'ROLE_DECISION_MAKER'] as UserRole[],
  },
  {
    to: '/operation-tasks',
    label: '空域与作业指令',
    icon: '🚀',
    roles: ['ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER', 'ROLE_SITE_OPERATOR'] as UserRole[],
  },
  {
    to: '/system',
    label: '系统总控审计',
    icon: '🔐',
    roles: ['ROLE_SUPER_ADMIN'] as UserRole[],
  },
]

const visibleNav = computed(() =>
  navItems.filter((item) => !item.roles || auth.hasRole(item.roles)),
)

const breadcrumbs = computed(() => {
  const title = (route.meta.title as string) || '控制台'
  return ['人影指挥中心', title]
})

const statusBar = computed(() => ({
  streams: ops.stats?.active_video_streams ?? 31,
  airspace: ops.stats?.airspace_pending ?? 4,
  firing: ops.stats?.firing_sites ?? 3,
}))

onMounted(() => {
  ops.loadStats().catch(() => undefined)
})

function logout() {
  auth.logout()
  router.push('/login')
}
</script>

<template>
  <div class="flex min-h-[calc(100vh-40px)] wx-radar-bg">
    <aside
      class="flex flex-col border-r border-sky-500/20 bg-[#071a2e]/95 transition-all"
      :class="collapsed ? 'w-16' : 'w-60'"
    >
      <div class="flex items-center gap-2 border-b border-sky-500/20 px-3 py-4">
        <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-teal-600">
          <span class="text-sm font-bold text-white">桂</span>
        </div>
        <div v-if="!collapsed" class="min-w-0">
          <div class="truncate text-sm font-semibold text-sky-100">人影指挥调度</div>
          <div class="truncate text-[10px] text-sky-400">26-gx-wx-bid</div>
        </div>
      </div>
      <nav class="flex-1 space-y-1 p-2">
        <RouterLink
          v-for="item in visibleNav"
          :key="item.to"
          :to="item.to"
          class="flex items-center gap-2 rounded-md px-3 py-2.5 text-sm transition"
          :class="
            route.path.startsWith(item.to)
              ? 'bg-sky-500/20 text-cyan-200'
              : 'text-slate-300 hover:bg-sky-500/10 hover:text-white'
          "
        >
          <span class="text-base">{{ item.icon }}</span>
          <span v-if="!collapsed">{{ item.label }}</span>
        </RouterLink>
      </nav>
      <button
        class="m-2 rounded-md border border-sky-500/20 px-2 py-1.5 text-xs text-sky-300 hover:bg-sky-500/10"
        @click="collapsed = !collapsed"
      >
        {{ collapsed ? '»' : '« 收起' }}
      </button>
    </aside>

    <div class="flex min-w-0 flex-1 flex-col">
      <header class="border-b border-sky-500/20 bg-[#0a2540]/80 backdrop-blur">
        <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5">
          <div class="flex items-center gap-2 text-sm text-sky-200/80">
            <template v-for="(bc, i) in breadcrumbs" :key="bc">
              <span v-if="i > 0" class="text-sky-500/50">/</span>
              <span :class="i === breadcrumbs.length - 1 ? 'font-medium text-sky-100' : ''">{{ bc }}</span>
            </template>
          </div>
          <div class="flex flex-wrap items-center gap-3 text-xs">
            <span class="wx-badge bg-teal-500/20 text-teal-200">视频流 {{ statusBar.streams }} 路</span>
            <span class="wx-badge bg-amber-500/20 text-amber-200">批复中空域 {{ statusBar.airspace }}</span>
            <span class="wx-badge bg-rose-500/20 text-rose-200">待发射点 {{ statusBar.firing }}</span>
            <div class="hidden items-center gap-2 border-l border-sky-500/30 pl-3 sm:flex">
              <div class="text-right">
                <div class="text-sm font-medium text-sky-100">{{ auth.user?.full_name }}</div>
                <div class="text-[10px] text-sky-400">
                  {{ auth.user ? ROLE_LABELS[auth.user.role] : '' }}
                </div>
              </div>
              <button class="wx-btn-ghost !px-2 !py-1 text-xs" @click="logout">退出</button>
            </div>
          </div>
        </div>
      </header>
      <main class="flex-1 overflow-auto p-4 md:p-6">
        <RouterView />
      </main>
    </div>
  </div>
</template>
