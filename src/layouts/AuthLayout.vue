<script setup lang="ts">
import { RouterView, RouterLink } from 'vue-router'
</script>

<template>
  <div class="wx-radar-bg min-h-[calc(100vh-40px)]">
    <div class="mx-auto flex min-h-[calc(100vh-40px)] max-w-6xl flex-col px-4 py-8">
      <div class="mb-8 flex items-center justify-between">
        <div class="flex items-center gap-3">
          <div class="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-sky-500 to-teal-500 shadow-lg shadow-sky-500/30">
            <svg class="h-6 w-6 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="8" />
              <path d="M12 4v8l5 3" stroke-linecap="round" />
            </svg>
          </div>
          <div>
            <h1 class="text-lg font-semibold tracking-wide text-sky-100">广西人影水资源保障指挥平台</h1>
            <p class="text-xs text-sky-300/70">GXZC2026-G1-002561-GLZB · 区市县三级音视频调度</p>
          </div>
        </div>
        <nav class="flex gap-3 text-sm">
          <RouterLink class="text-sky-300 hover:text-white" to="/tender">招标公告</RouterLink>
          <RouterLink class="text-sky-300 hover:text-white" to="/login">登录控制台</RouterLink>
        </nav>
      </div>
      <RouterView />
    </div>
  </div>
</template>
