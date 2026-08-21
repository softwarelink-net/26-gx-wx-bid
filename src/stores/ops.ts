import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { DashboardStats, OperationRecord, SiteRecord, VideoChannel } from '@/types'
import {
  apiDashboardStats,
  apiDispatchOperation,
  apiOperations,
  apiSites,
  apiToggleFeature,
  apiVideoChannels,
} from '@/api/client'

export const useOpsStore = defineStore('ops', () => {
  const sites = ref<SiteRecord[]>([])
  const operations = ref<OperationRecord[]>([])
  const channels = ref<VideoChannel[]>([])
  const stats = ref<DashboardStats | null>(null)
  const loading = ref(false)

  async function loadSites(params?: { city?: string; equipment_type?: string }) {
    sites.value = await apiSites(params)
  }

  async function loadOperations() {
    operations.value = await apiOperations()
  }

  async function loadChannels() {
    channels.value = await apiVideoChannels()
  }

  async function loadStats() {
    stats.value = await apiDashboardStats()
  }

  async function dispatch(payload: {
    site_id: string
    operation_goal: string
    azimuth_angle: number
    elevation_angle: number
    planned_ammo_count: number
  }) {
    loading.value = true
    try {
      const op = await apiDispatchOperation(payload)
      await loadOperations()
      await loadStats()
      return op
    } finally {
      loading.value = false
    }
  }

  async function toggleFlag(key: string, value: string) {
    await apiToggleFeature(key, value)
    await loadStats()
  }

  return {
    sites,
    operations,
    channels,
    stats,
    loading,
    loadSites,
    loadOperations,
    loadChannels,
    loadStats,
    dispatch,
    toggleFlag,
  }
})
