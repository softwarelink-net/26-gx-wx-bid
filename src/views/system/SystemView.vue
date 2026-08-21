<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useOpsStore } from '@/stores/ops'

const ops = useOpsStore()
const audits = ref([
  { time: '2026-08-21 10:22:11', user: 'dispatcher', action: 'DISPATCH_OPERATION', target: 'OP-GXWX-2026-0891', ip: '10.68.2.18', code: 200 },
  { time: '2026-08-21 09:05:44', user: 'admin', action: 'TOGGLE_FEATURE_FLAG', target: 'FEATURE_SM4_GEO_MASKING', ip: '10.68.1.5', code: 200 },
  { time: '2026-08-20 14:11:02', user: 'operator', action: 'FIRE_CHECKIN', target: 'OP-GXWX-2026-0889', ip: '10.68.30.13', code: 200 },
  { time: '2026-08-20 11:30:19', user: 'leader', action: 'EXPORT_DASHBOARD', target: 'BENEFIT_REPORT', ip: '10.68.1.88', code: 200 },
  { time: '2026-08-19 16:42:55', user: 'operator', action: 'AMMO_CONSUME_REPORT', target: 'OP-GXWX-2026-0892', ip: '10.68.80.18', code: 200 },
])

onMounted(() => {
  ops.loadStats()
})
</script>

<template>
  <div class="space-y-4">
    <div>
      <h2 class="text-xl font-semibold text-sky-50">系统总控与涉密地理气象数据合规审计</h2>
      <p class="text-sm text-sky-300/70">Feature Flags · SM4 脱敏 · 防篡改操作审计</p>
    </div>

    <div class="grid gap-4 md:grid-cols-3">
      <div class="wx-panel p-4">
        <h3 class="text-sm font-medium text-cyan-200">Feature Flags</h3>
        <dl class="mt-3 space-y-2 text-xs">
          <div
            v-for="(v, k) in ops.stats?.feature_flags || {}"
            :key="k"
            class="flex items-center justify-between rounded bg-slate-900/50 px-2 py-1.5"
          >
            <dt class="font-mono text-sky-300">{{ k }}</dt>
            <dd class="text-teal-300">{{ v }}</dd>
          </div>
        </dl>
      </div>
      <div class="wx-panel p-4 md:col-span-2">
        <h3 class="text-sm font-medium text-cyan-200">共享 Worker 隔离约束</h3>
        <ul class="mt-3 space-y-2 text-sm text-slate-300">
          <li>Worker 实例：<code class="text-amber-200">allworld</code> · D1 绑定：<code class="text-amber-200">Allworld</code></li>
          <li>表前缀：<code class="text-amber-200">gxwx_</code> · 站点 Slug：<code class="text-amber-200">26-gx-wx-bid</code></li>
          <li>R2 资产桶：<code class="text-amber-200">26-gx-wx-bid-assets</code></li>
          <li>静态路径：<code class="text-amber-200">allworld-sites/26-gx-wx-bid/</code>（严禁覆盖兄弟站点）</li>
        </ul>
      </div>
    </div>

    <div class="wx-panel overflow-x-auto p-4">
      <h3 class="mb-3 text-sm font-medium text-cyan-200">操作审计日志</h3>
      <table class="w-full min-w-[640px] text-left text-xs">
        <thead class="border-b border-sky-500/30 text-sky-400">
          <tr>
            <th class="py-2 pr-3">时间</th>
            <th class="py-2 pr-3">用户</th>
            <th class="py-2 pr-3">动作</th>
            <th class="py-2 pr-3">目标</th>
            <th class="py-2 pr-3">IP</th>
            <th class="py-2">状态</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(a, i) in audits" :key="i" class="border-b border-sky-500/10 text-slate-300">
            <td class="py-2 pr-3 font-mono">{{ a.time }}</td>
            <td class="py-2 pr-3">{{ a.user }}</td>
            <td class="py-2 pr-3 font-mono text-sky-200">{{ a.action }}</td>
            <td class="py-2 pr-3">{{ a.target }}</td>
            <td class="py-2 pr-3 font-mono">{{ a.ip }}</td>
            <td class="py-2 text-teal-300">{{ a.code }}</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>
