<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter, RouterLink } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const auth = useAuthStore()
const router = useRouter()
const route = useRoute()
const username = ref('admin')
const password = ref('Admin@2026')
const showPwd = ref(false)

const demos = [
  { u: 'admin', p: 'Admin@2026', label: '区级总指挥' },
  { u: 'dispatcher', p: 'Cmd@2026', label: '市级调度员' },
  { u: 'operator', p: 'Site@2026', label: '前线作业员' },
  { u: 'leader', p: 'Leader@2026', label: '局决策长官' },
]

async function onSubmit() {
  const ok = await auth.login(username.value.trim(), password.value)
  if (ok) {
    const redirect = (route.query.redirect as string) || '/dashboard'
    router.push(redirect)
  }
}

function fill(u: string, p: string) {
  username.value = u
  password.value = p
}
</script>

<template>
  <div class="mx-auto grid max-w-5xl gap-8 lg:grid-cols-2">
    <section class="wx-panel p-6 md:p-8">
      <h2 class="text-2xl font-semibold text-sky-50">指挥调度控制台登录</h2>
      <p class="mt-2 text-sm text-sky-300/80">
        JWT + Cloudflare D1 动态鉴权 · 区市县三级角色隔离
      </p>
      <form class="mt-8 space-y-4" @submit.prevent="onSubmit">
        <div>
          <label class="mb-1 block text-xs text-sky-300">登录账号</label>
          <input v-model="username" class="wx-input" autocomplete="username" required />
        </div>
        <div>
          <label class="mb-1 block text-xs text-sky-300">密码</label>
          <div class="relative">
            <input
              v-model="password"
              class="wx-input pr-16"
              :type="showPwd ? 'text' : 'password'"
              autocomplete="current-password"
              required
            />
            <button
              type="button"
              class="absolute right-2 top-1/2 -translate-y-1/2 text-xs text-sky-400"
              @click="showPwd = !showPwd"
            >
              {{ showPwd ? '隐藏' : '显示' }}
            </button>
          </div>
        </div>
        <p v-if="auth.error" class="text-sm text-rose-400">{{ auth.error }}</p>
        <button type="submit" class="wx-btn-primary w-full" :disabled="auth.loading">
          {{ auth.loading ? '鉴权中…' : '进入指挥中心' }}
        </button>
      </form>
      <div class="mt-6">
        <p class="mb-2 text-xs text-sky-400">快速填入演示账号</p>
        <div class="grid grid-cols-2 gap-2">
          <button
            v-for="d in demos"
            :key="d.u"
            type="button"
            class="wx-btn-ghost !justify-start text-left text-xs"
            @click="fill(d.u, d.p)"
          >
            {{ d.label }}
          </button>
        </div>
      </div>
      <p class="mt-6 text-center text-xs text-sky-400">
        <RouterLink to="/tender" class="underline hover:text-sky-200">查阅公开招标公告</RouterLink>
      </p>
    </section>

    <section class="flex flex-col justify-center gap-4">
      <div class="wx-panel relative overflow-hidden p-6">
        <div class="pointer-events-none absolute -right-8 -top-8 h-40 w-40 rounded-full bg-teal-500/20 blur-2xl" />
        <h3 class="text-lg font-semibold text-cyan-200">水资源保障 · 防雹减灾</h3>
        <ul class="mt-4 space-y-3 text-sm text-slate-300">
          <li class="flex gap-2"><span class="text-teal-400">●</span> 区市县三级高清音视频调度会商</li>
          <li class="flex gap-2"><span class="text-sky-400">●</span> 雷达云图与作业射程扇区毫秒叠加</li>
          <li class="flex gap-2"><span class="text-amber-400">●</span> 空域防相撞报批与射击指令闭环</li>
          <li class="flex gap-2"><span class="text-rose-400">●</span> 国密 SM4 坐标脱敏与操作审计</li>
        </ul>
      </div>
      <div class="wx-panel p-4 text-xs text-sky-300/70">
        项目编号 GXZC2026-G1-002561-GLZB · 预算最高限价 31,557,100.00 元 · 投标截止 2026-09-07 09:30
      </div>
    </section>
  </div>
</template>
