<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from 'vue'
import { useOpsStore } from '@/stores/ops'

const ops = useOpsStore()
const gridMode = ref<'9' | '16'>('9')
const talkActive = ref(false)
const mirroredId = ref<string | null>(null)
const clock = ref('')
let timer: number | undefined

const tiles = computed(() => {
  const count = gridMode.value === '9' ? 9 : 16
  const base = ops.channels.length
    ? ops.channels
    : [
        { id: 'd1', channel_title: '自治区总会商厅', host_org: '区人影办', active_participants_count: 18, status: 'ACTIVE', is_screen_mirrored: 1 },
        { id: 'd2', channel_title: '南宁市分中心', host_org: '南宁', active_participants_count: 5, status: 'ACTIVE', is_screen_mirrored: 0 },
        { id: 'd3', channel_title: '百色前线车载', host_org: '百色', active_participants_count: 3, status: 'ACTIVE', is_screen_mirrored: 0 },
      ]
  return Array.from({ length: count }, (_, i) => {
    const ch = base[i % base.length]
    return {
      id: `${ch.id}-${i}`,
      title: i < base.length ? ch.channel_title : `轮巡席位 ${i + 1}`,
      org: ch.host_org,
      participants: ch.active_participants_count,
      live: ch.status === 'ACTIVE',
      mirrored: mirroredId.value === ch.id || (!mirroredId.value && ch.is_screen_mirrored === 1 && i === 0),
      channelId: ch.id,
      hue: (i * 37) % 360,
    }
  })
})

function mirror(channelId: string) {
  mirroredId.value = channelId
}

function toggleTalk() {
  talkActive.value = !talkActive.value
}

onMounted(async () => {
  await ops.loadChannels()
  const tick = () => {
    clock.value = new Date().toLocaleTimeString('zh-CN', { hour12: false })
  }
  tick()
  timer = window.setInterval(tick, 1000)
})

onUnmounted(() => {
  if (timer) clearInterval(timer)
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-semibold text-sky-50">区市县三级音视频调度会商大厅</h2>
        <p class="text-sm text-sky-300/70">多路并发推流 · 九/十六宫格轮巡 · 跨级一键对讲</p>
      </div>
      <div class="flex flex-wrap items-center gap-2">
        <span class="font-mono text-sm text-cyan-300">{{ clock }}</span>
        <button
          class="wx-btn-ghost text-xs"
          :class="gridMode === '9' ? '!bg-sky-500/20' : ''"
          @click="gridMode = '9'"
        >
          九宫格
        </button>
        <button
          class="wx-btn-ghost text-xs"
          :class="gridMode === '16' ? '!bg-sky-500/20' : ''"
          @click="gridMode = '16'"
        >
          十六宫格
        </button>
        <button
          class="wx-btn text-xs"
          :class="talkActive ? 'bg-rose-600 text-white animate-pulse' : 'bg-teal-600 text-white'"
          @click="toggleTalk"
        >
          {{ talkActive ? '对讲中 · 松开结束' : '一键跨级对讲' }}
        </button>
      </div>
    </div>

    <div
      class="grid gap-2"
      :class="gridMode === '9' ? 'grid-cols-2 md:grid-cols-3' : 'grid-cols-2 md:grid-cols-4'"
    >
      <div
        v-for="tile in tiles"
        :key="tile.id"
        class="group relative aspect-video overflow-hidden rounded-lg border border-sky-500/25 bg-slate-950"
      >
        <div
          class="absolute inset-0 opacity-80"
          :style="{
            background: `radial-gradient(circle at 30% 40%, hsla(${tile.hue},70%,45%,0.35), transparent 55%), linear-gradient(160deg,#0a2540,#062033)`,
          }"
        />
        <div class="absolute inset-0 flex items-center justify-center">
          <div class="h-16 w-16 rounded-full border-2 border-cyan-400/30" />
          <div class="absolute h-8 w-8 rounded-full border border-teal-400/40" />
        </div>
        <div class="absolute left-2 top-2 flex items-center gap-1">
          <span
            class="h-2 w-2 rounded-full"
            :class="tile.live ? 'bg-rose-500 animate-pulse' : 'bg-slate-500'"
          />
          <span class="text-[10px] font-medium text-white/90">{{ tile.live ? 'LIVE' : 'IDLE' }}</span>
        </div>
        <div
          v-if="tile.mirrored"
          class="absolute right-2 top-2 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold text-slate-900"
        >
          大屏主窗口
        </div>
        <div class="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-2">
          <div class="truncate text-xs font-medium text-white">{{ tile.title }}</div>
          <div class="flex items-center justify-between text-[10px] text-sky-200/80">
            <span>{{ tile.org }} · {{ tile.participants }} 人</span>
            <button
              class="rounded bg-sky-500/30 px-1.5 py-0.5 opacity-0 transition group-hover:opacity-100"
              @click="mirror(tile.channelId)"
            >
              投屏
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="wx-panel grid gap-3 p-4 md:grid-cols-3">
      <div v-for="ch in ops.channels" :key="ch.id" class="rounded-md border border-sky-500/15 bg-slate-900/40 p-3 text-sm">
        <div class="font-medium text-sky-100">{{ ch.channel_title }}</div>
        <div class="mt-1 text-xs text-sky-400">MCU {{ ch.stream_mcu_ip }} · {{ ch.channel_code }}</div>
        <div class="mt-2 flex gap-2 text-xs">
          <span class="wx-badge" :class="ch.status === 'ACTIVE' ? 'bg-teal-500/20 text-teal-200' : 'bg-slate-500/20 text-slate-300'">
            {{ ch.status }}
          </span>
          <span v-if="ch.is_screen_mirrored || mirroredId === ch.id" class="wx-badge bg-amber-500/20 text-amber-200">投屏中</span>
        </div>
      </div>
    </div>
  </div>
</template>
