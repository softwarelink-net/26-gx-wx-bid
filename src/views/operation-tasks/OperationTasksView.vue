<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useOpsStore } from '@/stores/ops'
import { GOAL_LABELS, STATUS_LABELS } from '@/types'

const ops = useOpsStore()
const msg = ref('')
const err = ref('')
const step = ref(1)

const form = reactive({
  site_id: 'site-01',
  operation_goal: 'RESERVOIR_STORAGE',
  azimuth_angle: 135,
  elevation_angle: 65,
  planned_ammo_count: 4,
})

const statusColor: Record<string, string> = {
  AIRSPACE_APPLYING: 'bg-amber-500/20 text-amber-200',
  AIRSPACE_APPROVED: 'bg-sky-500/20 text-sky-200',
  FIRING_EXECUTING: 'bg-rose-500/20 text-rose-200',
  COMPLETED_RECORDED: 'bg-teal-500/20 text-teal-200',
  CANCELLED_REJECTED: 'bg-slate-500/20 text-slate-300',
}

const selectedSite = computed(() => ops.sites.find((s) => s.id === form.site_id))

async function submitDispatch() {
  msg.value = ''
  err.value = ''
  try {
    const op = await ops.dispatch({ ...form })
    msg.value = `指令已下发：${op.operation_no}，状态 ${STATUS_LABELS[op.current_status] || op.current_status}`
    step.value = 3
  } catch (e) {
    err.value = e instanceof Error ? e.message : '下发失败'
  }
}

function genAirspaceDraft() {
  step.value = 2
  msg.value = `已生成空域申请报文草稿：军航空批字〔2026〕拟请 — ${selectedSite.value?.site_name || ''} 方位 ${form.azimuth_angle}° 仰角 ${form.elevation_angle}°`
}

onMounted(async () => {
  await Promise.all([ops.loadSites(), ops.loadOperations()])
  if (ops.sites[0]) form.site_id = ops.sites[0].id
})
</script>

<template>
  <div class="space-y-4">
    <div>
      <h2 class="text-xl font-semibold text-sky-50">空域安全防相撞报批与作业指令闭环</h2>
      <p class="text-sm text-sky-300/70">空管报批向导 · 方位/仰角仪表 · 弹药消耗回填</p>
    </div>

    <div class="grid gap-4 lg:grid-cols-5">
      <div class="wx-panel space-y-4 p-5 lg:col-span-2">
        <div class="flex gap-2 text-xs">
          <span class="wx-badge" :class="step >= 1 ? 'bg-sky-500/30 text-sky-100' : 'bg-slate-700'">1 选点参数</span>
          <span class="wx-badge" :class="step >= 2 ? 'bg-sky-500/30 text-sky-100' : 'bg-slate-700'">2 空域报文</span>
          <span class="wx-badge" :class="step >= 3 ? 'bg-sky-500/30 text-sky-100' : 'bg-slate-700'">3 指令下发</span>
        </div>

        <div>
          <label class="mb-1 block text-xs text-sky-300">作业阵地</label>
          <select v-model="form.site_id" class="wx-input">
            <option v-for="s in ops.sites" :key="s.id" :value="s.id">
              {{ s.city_name }} · {{ s.site_name }}
            </option>
          </select>
        </div>
        <div>
          <label class="mb-1 block text-xs text-sky-300">作业目标</label>
          <select v-model="form.operation_goal" class="wx-input">
            <option v-for="(label, key) in GOAL_LABELS" :key="key" :value="key">{{ label }}</option>
          </select>
        </div>

        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="mb-1 block text-xs text-sky-300">方位角 °</label>
            <input v-model.number="form.azimuth_angle" type="range" min="0" max="360" class="w-full" />
            <div class="font-mono text-lg text-cyan-300">{{ form.azimuth_angle }}°</div>
          </div>
          <div>
            <label class="mb-1 block text-xs text-sky-300">仰角 °</label>
            <input v-model.number="form.elevation_angle" type="range" min="45" max="85" class="w-full" />
            <div class="font-mono text-lg text-teal-300">{{ form.elevation_angle }}°</div>
          </div>
        </div>

        <div class="relative mx-auto h-36 w-36">
          <div class="absolute inset-0 rounded-full border border-sky-500/40" />
          <div class="absolute inset-4 rounded-full border border-sky-500/20" />
          <div
            class="absolute left-1/2 top-1/2 h-14 w-0.5 origin-bottom bg-amber-400"
            :style="{ transform: `translate(-50%, -100%) rotate(${form.azimuth_angle}deg)` }"
          />
          <div class="absolute inset-0 flex items-center justify-center text-[10px] text-sky-400">方位罗盘</div>
        </div>

        <div>
          <label class="mb-1 block text-xs text-sky-300">拟发射弹药量</label>
          <input v-model.number="form.planned_ammo_count" type="number" min="1" max="50" class="wx-input" />
        </div>

        <div class="flex flex-wrap gap-2">
          <button class="wx-btn-ghost text-sm" @click="genAirspaceDraft">生成空域申请报文</button>
          <button class="wx-btn-primary text-sm" :disabled="ops.loading" @click="submitDispatch">
            {{ ops.loading ? '校验防相撞…' : '下发射击指令' }}
          </button>
        </div>
        <p v-if="msg" class="text-sm text-teal-300">{{ msg }}</p>
        <p v-if="err" class="text-sm text-rose-400">{{ err }}</p>
      </div>

      <div class="space-y-3 lg:col-span-3">
        <div
          v-for="op in ops.operations"
          :key="op.id"
          class="wx-panel p-4"
        >
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div>
              <div class="font-mono text-sm text-amber-200">{{ op.operation_no }}</div>
              <div class="mt-1 font-medium text-sky-100">{{ op.site_name }}</div>
              <div class="text-xs text-sky-400">
                {{ op.city_name }} · {{ GOAL_LABELS[op.operation_goal] || op.operation_goal }} ·
                方位 {{ op.azimuth_angle }}° / 仰角 {{ op.elevation_angle }}°
              </div>
            </div>
            <span class="wx-badge" :class="statusColor[op.current_status] || 'bg-slate-700'">
              {{ STATUS_LABELS[op.current_status] || op.current_status }}
            </span>
          </div>
          <div class="mt-3 grid grid-cols-2 gap-2 text-xs md:grid-cols-4">
            <div class="rounded bg-slate-900/50 p-2">
              <div class="text-sky-500">空域批复</div>
              <div class="text-sky-100">{{ op.airspace_approval_code || '待批复' }}</div>
            </div>
            <div class="rounded bg-slate-900/50 p-2">
              <div class="text-sky-500">雷达 dBZ</div>
              <div class="text-sky-100">{{ op.radar_echo_dbz ?? '—' }}</div>
            </div>
            <div class="rounded bg-slate-900/50 p-2">
              <div class="text-sky-500">计划/实射</div>
              <div class="text-sky-100">{{ op.planned_ammo_count }} / {{ op.actual_fired_count }}</div>
            </div>
            <div class="rounded bg-slate-900/50 p-2">
              <div class="text-sky-500">指挥/炮手</div>
              <div class="text-sky-100">{{ op.command_officer_name }} / {{ op.site_operator_name || '—' }}</div>
            </div>
          </div>
          <div
            v-if="op.current_status === 'COMPLETED_RECORDED'"
            class="mt-3 rounded border border-teal-500/30 bg-teal-500/10 p-2 text-xs text-teal-200"
          >
            弹药消耗已回填归档 · 增雨效益评估已挂接作业流水
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
