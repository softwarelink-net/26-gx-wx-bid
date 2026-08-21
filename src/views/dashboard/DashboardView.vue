<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import { useOpsStore } from '@/stores/ops'

const ops = useOpsStore()
const cityRef = ref<HTMLDivElement | null>(null)
const pieRef = ref<HTMLDivElement | null>(null)
const lineRef = ref<HTMLDivElement | null>(null)
const radarRef = ref<HTMLDivElement | null>(null)

let charts: echarts.ECharts[] = []

const kpi = computed(() => ops.stats)

const conflictOn = computed({
  get: () => ops.stats?.feature_flags?.FEATURE_AUTO_AIRSPACE_CONFLICT_CHECK === 'true',
  set: (v: boolean) => {
    ops.toggleFlag('FEATURE_AUTO_AIRSPACE_CONFLICT_CHECK', v ? 'true' : 'false')
  },
})

const sm4On = computed({
  get: () => ops.stats?.feature_flags?.FEATURE_SM4_GEO_MASKING === 'true',
  set: (v: boolean) => {
    ops.toggleFlag('FEATURE_SM4_GEO_MASKING', v ? 'true' : 'false')
  },
})

function disposeCharts() {
  charts.forEach((c) => c.dispose())
  charts = []
}

function renderCharts() {
  disposeCharts()
  const s = ops.stats
  if (!s) return

  if (cityRef.value) {
    const c = echarts.init(cityRef.value)
    c.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis' },
      grid: { left: 40, right: 16, top: 32, bottom: 48 },
      xAxis: {
        type: 'category',
        data: s.city_ready_rates.map((i) => i.city),
        axisLabel: { color: '#7dd3fc', rotate: 35, fontSize: 10 },
        axisLine: { lineStyle: { color: '#0369a1' } },
      },
      yAxis: {
        type: 'value',
        max: 100,
        name: '就绪率%',
        nameTextStyle: { color: '#67e8f9' },
        axisLabel: { color: '#7dd3fc' },
        splitLine: { lineStyle: { color: 'rgba(14,165,233,0.12)' } },
      },
      series: [
        {
          type: 'bar',
          data: s.city_ready_rates.map((i) => i.rate),
          itemStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: '#22d3ee' },
              { offset: 1, color: '#0d9488' },
            ]),
          },
          barWidth: 14,
        },
      ],
    })
    charts.push(c)
  }

  if (pieRef.value) {
    const c = echarts.init(pieRef.value)
    c.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'item' },
      legend: { bottom: 0, textStyle: { color: '#94a3b8', fontSize: 11 } },
      series: [
        {
          type: 'pie',
          radius: ['42%', '68%'],
          center: ['50%', '45%'],
          data: s.goal_distribution,
          label: { color: '#e0f2fe', fontSize: 11 },
          itemStyle: { borderColor: '#0a2540', borderWidth: 2 },
          color: ['#0ea5e9', '#f59e0b', '#14b8a6', '#f43f5e'],
        },
      ],
    })
    charts.push(c)
  }

  if (lineRef.value) {
    const c = echarts.init(lineRef.value)
    c.setOption({
      backgroundColor: 'transparent',
      tooltip: { trigger: 'axis' },
      legend: { data: ['作业架次', '雷达 dBZ'], textStyle: { color: '#94a3b8' } },
      grid: { left: 40, right: 40, top: 36, bottom: 28 },
      xAxis: {
        type: 'category',
        data: s.hourly_ops.map((i) => i.hour),
        axisLabel: { color: '#7dd3fc', fontSize: 9, interval: 3 },
        axisLine: { lineStyle: { color: '#0369a1' } },
      },
      yAxis: [
        {
          type: 'value',
          name: '架次',
          axisLabel: { color: '#7dd3fc' },
          splitLine: { lineStyle: { color: 'rgba(14,165,233,0.1)' } },
        },
        {
          type: 'value',
          name: 'dBZ',
          axisLabel: { color: '#fca5a5' },
          splitLine: { show: false },
        },
      ],
      series: [
        {
          name: '作业架次',
          type: 'line',
          smooth: true,
          data: s.hourly_ops.map((i) => i.count),
          areaStyle: { color: 'rgba(14,165,233,0.15)' },
          lineStyle: { color: '#38bdf8' },
          itemStyle: { color: '#38bdf8' },
        },
        {
          name: '雷达 dBZ',
          type: 'line',
          smooth: true,
          yAxisIndex: 1,
          data: s.hourly_ops.map((i) => i.radar_dbz),
          lineStyle: { color: '#fb7185' },
          itemStyle: { color: '#fb7185' },
        },
      ],
    })
    charts.push(c)
  }

  if (radarRef.value) {
    const c = echarts.init(radarRef.value)
    c.setOption({
      backgroundColor: 'transparent',
      radar: {
        indicator: s.benefit_radar.map((i) => ({ name: i.indicator, max: 100 })),
        axisName: { color: '#7dd3fc', fontSize: 11 },
        splitArea: { areaStyle: { color: ['rgba(14,165,233,0.04)', 'rgba(14,165,233,0.08)'] } },
        splitLine: { lineStyle: { color: 'rgba(56,189,248,0.25)' } },
      },
      series: [
        {
          type: 'radar',
          data: [
            {
              value: s.benefit_radar.map((i) => i.value),
              name: '水资源增雨效益',
              areaStyle: { color: 'rgba(13,148,136,0.35)' },
              lineStyle: { color: '#2dd4bf' },
              itemStyle: { color: '#5eead4' },
            },
          ],
        },
      ],
    })
    charts.push(c)
  }
}

function onResize() {
  charts.forEach((c) => c.resize())
}

onMounted(async () => {
  await ops.loadStats()
  await nextTick()
  renderCharts()
  window.addEventListener('resize', onResize)
})

watch(
  () => ops.stats,
  async () => {
    await nextTick()
    renderCharts()
  },
)

onUnmounted(() => {
  window.removeEventListener('resize', onResize)
  disposeCharts()
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div>
        <h2 class="text-xl font-semibold text-sky-50">广西人影水资源保障可视指挥全景大屏</h2>
        <p class="text-sm text-sky-300/70">14 州市战备热力 · 增雨效益 · 空域与发射实时滚动</p>
      </div>
      <div class="flex flex-wrap gap-3 text-xs">
        <label class="flex items-center gap-2 rounded-md border border-sky-500/30 px-3 py-1.5">
          <input v-model="conflictOn" type="checkbox" class="accent-teal-400" />
          空域冲突强阻断
        </label>
        <label class="flex items-center gap-2 rounded-md border border-sky-500/30 px-3 py-1.5">
          <input v-model="sm4On" type="checkbox" class="accent-sky-400" />
          国密 SM4 脱敏
        </label>
      </div>
    </div>

    <div class="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-8">
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">作业站点</div>
        <div class="text-2xl font-semibold text-sky-50">{{ kpi?.total_sites ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">就绪</div>
        <div class="text-2xl font-semibold text-teal-300">{{ kpi?.ready_sites ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">射击中</div>
        <div class="text-2xl font-semibold text-rose-300">{{ kpi?.firing_sites ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">视频流路</div>
        <div class="text-2xl font-semibold text-cyan-300">{{ kpi?.active_video_streams ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">空域待批</div>
        <div class="text-2xl font-semibold text-amber-300">{{ kpi?.airspace_pending ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">今日架次</div>
        <div class="text-2xl font-semibold text-sky-50">{{ kpi?.ops_today ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">弹药库存</div>
        <div class="text-2xl font-semibold text-sky-50">{{ kpi?.ammo_total ?? '—' }}</div>
      </div>
      <div class="wx-panel p-3">
        <div class="text-[10px] text-sky-400">增雨面积 km²</div>
        <div class="text-2xl font-semibold text-teal-200">{{ kpi?.rain_benefit_km2 ?? '—' }}</div>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="wx-panel p-3 lg:col-span-2">
        <h3 class="mb-1 px-1 text-sm font-medium text-sky-200">全区 14 州市作业站点就绪率</h3>
        <div ref="cityRef" class="h-72 w-full" />
      </div>
      <div class="wx-panel p-3">
        <h3 class="mb-1 px-1 text-sm font-medium text-sky-200">作业目标占比</h3>
        <div ref="pieRef" class="h-72 w-full" />
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="wx-panel p-3 lg:col-span-2">
        <h3 class="mb-1 px-1 text-sm font-medium text-sky-200">24 小时雷达演变与作业架次</h3>
        <div ref="lineRef" class="h-64 w-full" />
      </div>
      <div class="wx-panel p-3">
        <h3 class="mb-1 px-1 text-sm font-medium text-sky-200">水资源增雨效益雷达图</h3>
        <div ref="radarRef" class="h-64 w-full" />
      </div>
    </div>

    <div class="wx-panel p-4">
      <h3 class="mb-3 text-sm font-medium text-sky-200">实时滚动：空域批复与前线发射打卡</h3>
      <div class="space-y-2 overflow-hidden">
        <div
          v-for="n in kpi?.recent_notices || []"
          :key="n.id"
          class="flex items-start gap-3 rounded-md border border-sky-500/15 bg-slate-900/40 px-3 py-2 text-sm animate-[pulse_3s_ease-in-out_infinite]"
        >
          <span class="mt-0.5 font-mono text-xs text-cyan-400">{{ n.time }}</span>
          <span class="text-slate-200">{{ n.text }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
