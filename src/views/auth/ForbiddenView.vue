<script setup lang="ts">
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="flex min-h-[50vh] flex-col items-center justify-center text-center">
    <div class="wx-panel max-w-md p-8">
      <div class="text-5xl font-bold text-amber-400">403</div>
      <h2 class="mt-4 text-xl font-semibold text-sky-100">无权访问该模块</h2>
      <p class="mt-2 text-sm text-sky-300/80">当前角色不具备该路由的 meta.roles 权限，请联系区人影办系统总调度长授权。</p>
      <RouterLink to="/dashboard" class="wx-btn-primary mt-6 inline-flex">返回大屏</RouterLink>
    </div>
  </div>
</template>
