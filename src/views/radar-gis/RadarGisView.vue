<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useOpsStore } from '@/stores/ops'
import { EQUIP_LABELS } from '@/types'

const ops = useOpsStore()
const frame = ref(0)
const playing = ref(true)
const showSector = ref(true)
const showAirway = ref(true)
let playTimer: number | undefined

const frames = Array.from({ length: 12 }, (_, i) => ({
  label: `T-${(11 - i) * 5}min`,
  intensity: 0.35 + Math.sin(i / 2) * 0.25 + i * 0.02,
}))

const sitesOnMap = computed(() =>
  ops.sites.map((s, i) => ({
    ...s,
    x: 18 + ((i * 11) % 70),
    y: 22 + ((i * 17) % 55),
    sectorDeg: 40 + (i % 5) * 15,
    azimuth: 90 + i * 35,
  })),
)

function togglePlay() {
  playing.value = !playing.value
  if (playing.value) startPlay()
  else stopPlay()
}

function startPlay() {
  stopPlay()
  playTimer = window.setInterval(() => {
    frame.value = (frame.value + 1) % frames.length
  }, 800)
}

function stopPlay() {
  if (playTimer) {
    clearInterval(playTimer)
    playTimer = undefined
  }
}

onMounted(async () => {
  await ops.loadSites()
  startPlay()
})
</script>

<template>
  <div class="space-y-4">
    <div class="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 class="text-xl font-semibold text-sky-50">多源气象雷达与时空 GIS 叠加研判</h2>
        <p class="text-sm text-sky-300/70">反射率拼图回放 · 射程扇区 · 航路禁飞互锁图层</p>
      </div>
      <div class="flex flex-wrap gap-2">
        <button class="wx-btn-ghost text-xs" @click="togglePlay">
          {{ playing ? '暂停回放' : '播放回放' }}
        </button>
        <button
          class="wx-btn-ghost text-xs"
          :class="showSector ? '!bg-teal-500/20' : ''"
          @click="showSector = !showSector"
        >
          射程扇区
        </button>
        <button
          class="wx-btn-ghost text-xs"
          :class="showAirway ? '!bg-rose-500/20' : ''"
          @click="showAirway = !showAirway"
        >
          航路禁区
        </button>
      </div>
    </div>

    <div class="grid gap-4 lg:grid-cols-3">
      <div class="wx-panel relative col-span-2 min-h-[420px] overflow-hidden p-0">
        <div
          class="absolute inset-0 transition-opacity duration-500"
          :style="{
            background: `
              radial-gradient(circle at 45% 40%, rgba(34,211,238,${0.15 + frames[frame].intensity * 0.35}) 0%, transparent 35%),
              radial-gradient(circle at 62% 55%, rgba(248,113,113,${frames[frame].intensity * 0.4}) 0%, transparent 28%),
              radial-gradient(circle at 30% 60%, rgba(74,222,128,${0.1 + frames[frame].intensity * 0.2}) 0%, transparent 30%),
              linear-gradient(#061526, #0a2540)
            `,
          }"
        />
        <!-- airway corridors -->
        <svg v-if="showAirway" class="absolute inset-0 h-full w-full opacity-70" preserveAspectRatio="none">
          <path d="M0,120 Q200,80 400,140 T800,100" stroke="#f43f5e" stroke-width="8" fill="none" stroke-opacity="0.35" />
          <path d="M0,200 Q250,160 500,210 T900,180" stroke="#fb7185" stroke-width="6" fill="none" stroke-opacity="0.25" stroke-dasharray="8 6" />
          <text x="20" y="110" fill="#fda4af" font-size="11">民航航路 A461 动态禁飞缓冲</text>
        </svg>
        <!-- sites + sectors -->
        <div
          v-for="s in sitesOnMap"
          :key="s.id"
          class="absolute"
          :style="{ left: `${s.x}%`, top: `${s.y}%` }"
        >
          <div
            v-if="showSector"
            class="absolute -left-10 -top-10 h-20 w-20 origin-bottom rounded-full opacity-40"
            :style="{
              background: `conic-gradient(from ${s.azimuth}deg, rgba(45,212,191,0.55) 0deg, rgba(45,212,191,0.55) ${s.sectorDeg}deg, transparent ${s.sectorDeg}deg)`,
            }"
          />
          <div
            class="relative z-10 h-3 w-3 rounded-full border-2 border-white shadow"
            :class="s.device_status === 'OCCUPIED_FIRING' ? 'bg-rose-500 animate-pulse' : s.device_status === 'READY' ? 'bg-teal-400' : 'bg-amber-400'"
            :title="s.site_name"
          />
        </div>
        <div class="absolute bottom-3 left-3 rounded bg-black/50 px-2 py-1 font-mono text-xs text-cyan-200">
          雷达帧 {{ frames[frame].label }} · dBZ 伪彩叠加
        </div>
        <div class="absolute bottom-3 right-3 flex gap-1">
          <button
            v-for="(f, i) in frames"
            :key="f.label"
            class="h-1.5 w-3 rounded-full"
            :class="i === frame ? 'bg-cyan-400' : 'bg-slate-600'"
            @click="frame = i"
          />
        </div>
      </div>

      <div class="space-y-3">
        <div class="wx-panel p-4">
          <h3 class="text-sm font-semibold text-sky-100">作业阵地图层</h3>
          <ul class="mt-3 max-h-72 space-y-2 overflow-auto text-xs">
            <li
              v-for="s in ops.sites"
              :key="s.id"
              class="rounded border border-sky-500/15 bg-slate-900/40 p-2"
            >
              <div class="font-medium text-sky-100">{{ s.site_name }}</div>
              <div class="mt-1 text-sky-400">
                {{ s.city_name }} · {{ EQUIP_LABELS[s.equipment_type] || s.equipment_type }}
              </div>
              <div class="mt-1 font-mono text-[10px] text-teal-300/80">
                {{ s.latitude_masked }} / {{ s.longitude_masked }}
              </div>
            </li>
          </ul>
        </div>
        <div class="wx-panel p-4 text-xs text-sky-300/80">
          <p>云水资源潜力分布已与全区增雨高炮/火箭作业点射程扇区实时叠加。国密 SM4 脱敏开启时仅输出掩码坐标。</p>
        </div>
      </div>
    </div>
  </div>
</template>
