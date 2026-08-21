import type {
  AuthUser,
  DashboardStats,
  OperationRecord,
  SiteRecord,
  VideoChannel,
} from '@/types'

const API_BASE = import.meta.env.VITE_API_BASE || '/api'

function getToken() {
  return localStorage.getItem('gxwx_token')
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error((data as { message?: string }).message || `请求失败 (${res.status})`)
  }
  return data as T
}

/** Demo fallback when Worker is offline — keeps console usable for local UI demo */
const DEMO_USERS: Record<string, { password: string; user: AuthUser }> = {
  admin: {
    password: 'Admin@2026',
    user: {
      id: 'u-01',
      username: 'admin',
      full_name: '系统管理员',
      command_level: 'REGION_HQ',
      org_name: '广西壮族自治区人工影响天气办公室',
      role: 'ROLE_SUPER_ADMIN',
      phone: '0771-4208034',
      staff_code: 'GX-WX-ADM01',
    },
  },
  dispatcher: {
    password: 'Cmd@2026',
    user: {
      id: 'u-02',
      username: 'dispatcher',
      full_name: '庞调度长',
      command_level: 'CITY_CENTER',
      org_name: '全区人影值班应急指挥席位',
      role: 'ROLE_COMMAND_OFFICER',
      phone: '0771-4208034',
      staff_code: 'GX-CMD-1008',
    },
  },
  operator: {
    password: 'Site@2026',
    user: {
      id: 'u-03',
      username: 'operator',
      full_name: '黄站长',
      command_level: 'COUNTY_SITE',
      org_name: '南宁大王滩水库增雨火箭作业站',
      role: 'ROLE_SITE_OPERATOR',
      phone: '13877110022',
      staff_code: 'GX-SITE-2016',
    },
  },
  leader: {
    password: 'Leader@2026',
    user: {
      id: 'u-04',
      username: 'leader',
      full_name: '自治区人影办领导',
      command_level: 'REGION_HQ',
      org_name: '自治区气象局领导班子',
      role: 'ROLE_DECISION_MAKER',
      phone: '0771-4208000',
      staff_code: 'GX-LEAD-001',
    },
  },
}

function demoToken(username: string) {
  return `demo.${btoa(username)}.${Date.now()}`
}

export async function apiLogin(username: string, password: string) {
  try {
    return await request<{ token: string; user: AuthUser }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    })
  } catch {
    const demo = DEMO_USERS[username]
    if (demo && demo.password === password) {
      return { token: demoToken(username), user: demo.user }
    }
    throw new Error('用户名或密码错误')
  }
}

export async function apiMe() {
  try {
    return await request<AuthUser>('/auth/me')
  } catch {
    const raw = localStorage.getItem('gxwx_user')
    if (raw) return JSON.parse(raw) as AuthUser
    throw new Error('未登录')
  }
}

export async function apiSites(params?: { city?: string; equipment_type?: string }) {
  try {
    const q = new URLSearchParams()
    if (params?.city) q.set('city', params.city)
    if (params?.equipment_type) q.set('equipment_type', params.equipment_type)
    const qs = q.toString()
    return await request<SiteRecord[]>(`/sites${qs ? `?${qs}` : ''}`)
  } catch {
    return getDemoSites().filter((s) => {
      if (params?.city && s.city_name !== params.city) return false
      if (params?.equipment_type && s.equipment_type !== params.equipment_type) return false
      return true
    })
  }
}

export async function apiOperations() {
  try {
    return await request<OperationRecord[]>('/operations')
  } catch {
    return getDemoOperations()
  }
}

export async function apiDispatchOperation(payload: {
  site_id: string
  operation_goal: string
  azimuth_angle: number
  elevation_angle: number
  planned_ammo_count: number
}) {
  try {
    return await request<OperationRecord>('/operations/dispatch', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  } catch (e) {
    if (e instanceof Error && e.message.includes('冲突')) throw e
    const site = getDemoSites().find((s) => s.id === payload.site_id)
    const op: OperationRecord = {
      id: `op-local-${Date.now()}`,
      operation_no: `OP-GXWX-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`,
      site_id: payload.site_id,
      site_name: site?.site_name || '未知阵地',
      city_name: site?.city_name || '南宁市',
      operation_goal: payload.operation_goal,
      airspace_approval_code: null,
      azimuth_angle: payload.azimuth_angle,
      elevation_angle: payload.elevation_angle,
      planned_ammo_count: payload.planned_ammo_count,
      actual_fired_count: 0,
      radar_echo_dbz: 40 + Math.random() * 10,
      current_status: 'AIRSPACE_APPLYING',
      command_officer_name: '庞调度长',
      site_operator_name: null,
      radar_image_url: null,
      created_at: new Date().toISOString(),
    }
    return op
  }
}

export async function apiVideoChannels() {
  try {
    return await request<VideoChannel[]>('/video-channels')
  } catch {
    return getDemoChannels()
  }
}

export async function apiDashboardStats() {
  try {
    return await request<DashboardStats>('/dashboard/stats')
  } catch {
    return getDemoStats()
  }
}

export async function apiToggleFeature(key: string, value: string) {
  try {
    return await request<{ ok: boolean }>('/system/feature-flags', {
      method: 'POST',
      body: JSON.stringify({ config_key: key, config_value: value }),
    })
  } catch {
    return { ok: true }
  }
}

function getDemoSites(): SiteRecord[] {
  return [
    {
      id: 'site-01',
      site_code: 'GX-WX-SITE-450100-01',
      site_name: '南宁大王滩水库人工增雨火箭阵地',
      city_name: '南宁市',
      county_name: '良庆区',
      equipment_type: 'DUAL_ROCKET_LAUNCHER',
      latitude_masked: '22.5***° N',
      longitude_masked: '108.3***° E',
      ammo_inventory_count: 24,
      video_stream_rtsp: 'rtsp://10.68.10.11/live/dwt_rocket',
      device_status: 'READY',
      last_patrol_date: '2026-08-15',
    },
    {
      id: 'site-02',
      site_code: 'GX-WX-SITE-450300-02',
      site_name: '桂林漓江流域上游水资源保障高炮站',
      city_name: '桂林市',
      county_name: '灵川县',
      equipment_type: 'ANTI_AIRCRAFT_GUN_37MM',
      latitude_masked: '25.4***° N',
      longitude_masked: '110.3***° E',
      ammo_inventory_count: 120,
      video_stream_rtsp: 'rtsp://10.68.20.12/live/lj_gun37',
      device_status: 'READY',
      last_patrol_date: '2026-08-16',
    },
    {
      id: 'site-03',
      site_code: 'GX-WX-SITE-451000-03',
      site_name: '百色右江河谷防雹增水车载作业单元',
      city_name: '百色市',
      county_name: '田阳区',
      equipment_type: 'MOBILE_RADAR_TRUCK',
      latitude_masked: '23.7***° N',
      longitude_masked: '106.9***° E',
      ammo_inventory_count: 16,
      video_stream_rtsp: 'rtsp://10.68.30.13/live/bs_mobile',
      device_status: 'OCCUPIED_FIRING',
      last_patrol_date: '2026-08-17',
    },
    {
      id: 'site-04',
      site_code: 'GX-WX-SITE-450200-04',
      site_name: '柳州融江流域增雨火箭站',
      city_name: '柳州市',
      county_name: '融安县',
      equipment_type: 'DUAL_ROCKET_LAUNCHER',
      latitude_masked: '25.2***° N',
      longitude_masked: '109.4***° E',
      ammo_inventory_count: 18,
      video_stream_rtsp: 'rtsp://10.68.40.14/live/lz_rocket',
      device_status: 'READY',
      last_patrol_date: '2026-08-14',
    },
    {
      id: 'site-05',
      site_code: 'GX-WX-SITE-450500-05',
      site_name: '北海银滩沿海碘化银烟炉点',
      city_name: '北海市',
      county_name: '海城区',
      equipment_type: 'SMOKE_FURNACE_SILVER_IODIDE',
      latitude_masked: '21.4***° N',
      longitude_masked: '109.1***° E',
      ammo_inventory_count: 8,
      video_stream_rtsp: 'rtsp://10.68.50.15/live/bh_smoke',
      device_status: 'MAINTENANCE',
      last_patrol_date: '2026-08-12',
    },
    {
      id: 'site-06',
      site_code: 'GX-WX-SITE-450700-06',
      site_name: '钦州茅尾海防雹高炮阵地',
      city_name: '钦州市',
      county_name: '钦南区',
      equipment_type: 'ANTI_AIRCRAFT_GUN_37MM',
      latitude_masked: '21.9***° N',
      longitude_masked: '108.6***° E',
      ammo_inventory_count: 96,
      video_stream_rtsp: 'rtsp://10.68.60.16/live/qz_gun37',
      device_status: 'READY',
      last_patrol_date: '2026-08-16',
    },
    {
      id: 'site-07',
      site_code: 'GX-WX-SITE-451300-07',
      site_name: '来宾红水河水库蓄水火箭站',
      city_name: '来宾市',
      county_name: '武宣县',
      equipment_type: 'DUAL_ROCKET_LAUNCHER',
      latitude_masked: '23.6***° N',
      longitude_masked: '109.6***° E',
      ammo_inventory_count: 20,
      video_stream_rtsp: 'rtsp://10.68.70.17/live/lb_rocket',
      device_status: 'READY',
      last_patrol_date: '2026-08-15',
    },
    {
      id: 'site-08',
      site_code: 'GX-WX-SITE-450900-08',
      site_name: '玉林六万大山森林防火作业点',
      city_name: '玉林市',
      county_name: '兴业县',
      equipment_type: 'MOBILE_RADAR_TRUCK',
      latitude_masked: '22.7***° N',
      longitude_masked: '110.0***° E',
      ammo_inventory_count: 12,
      video_stream_rtsp: 'rtsp://10.68.80.18/live/yl_mobile',
      device_status: 'READY',
      last_patrol_date: '2026-08-17',
    },
  ]
}

function getDemoOperations(): OperationRecord[] {
  return [
    {
      id: 'op-01',
      operation_no: 'OP-GXWX-2026-0888',
      site_id: 'site-01',
      site_name: '南宁大王滩水库人工增雨火箭阵地',
      city_name: '南宁市',
      operation_goal: 'RESERVOIR_STORAGE',
      airspace_approval_code: '军航空批字〔2026〕088号',
      azimuth_angle: 135,
      elevation_angle: 65,
      planned_ammo_count: 4,
      actual_fired_count: 4,
      radar_echo_dbz: 42.5,
      current_status: 'COMPLETED_RECORDED',
      command_officer_name: '庞调度长',
      site_operator_name: '黄站长',
      radar_image_url: 'https://26-gx-wx-bid-assets.softwarelink.net/radar/radar_dwt_0888.jpg',
      created_at: '2026-08-18T08:30:00+08:00',
    },
    {
      id: 'op-02',
      operation_no: 'OP-GXWX-2026-0889',
      site_id: 'site-03',
      site_name: '百色右江河谷防雹增水车载作业单元',
      city_name: '百色市',
      operation_goal: 'HAIL_SUPPRESSION',
      airspace_approval_code: '空军南指批〔2026〕102号',
      azimuth_angle: 210,
      elevation_angle: 70,
      planned_ammo_count: 6,
      actual_fired_count: 0,
      radar_echo_dbz: 48,
      current_status: 'FIRING_EXECUTING',
      command_officer_name: '庞调度长',
      site_operator_name: '黄站长',
      radar_image_url: 'https://26-gx-wx-bid-assets.softwarelink.net/radar/radar_bs_0889.jpg',
      created_at: '2026-08-20T14:10:00+08:00',
    },
    {
      id: 'op-03',
      operation_no: 'OP-GXWX-2026-0890',
      site_id: 'site-02',
      site_name: '桂林漓江流域上游水资源保障高炮站',
      city_name: '桂林市',
      operation_goal: 'DROUGHT_RELIEF_RAIN',
      airspace_approval_code: null,
      azimuth_angle: 90,
      elevation_angle: 60,
      planned_ammo_count: 12,
      actual_fired_count: 0,
      radar_echo_dbz: 38,
      current_status: 'AIRSPACE_APPLYING',
      command_officer_name: '庞调度长',
      site_operator_name: null,
      radar_image_url: null,
      created_at: '2026-08-21T09:00:00+08:00',
    },
    {
      id: 'op-04',
      operation_no: 'OP-GXWX-2026-0891',
      site_id: 'site-07',
      site_name: '来宾红水河水库蓄水火箭站',
      city_name: '来宾市',
      operation_goal: 'RESERVOIR_STORAGE',
      airspace_approval_code: '军航空批字〔2026〕091号',
      azimuth_angle: 180,
      elevation_angle: 68,
      planned_ammo_count: 5,
      actual_fired_count: 0,
      radar_echo_dbz: 40.2,
      current_status: 'AIRSPACE_APPROVED',
      command_officer_name: '庞调度长',
      site_operator_name: null,
      radar_image_url: null,
      created_at: '2026-08-21T10:20:00+08:00',
    },
    {
      id: 'op-05',
      operation_no: 'OP-GXWX-2026-0892',
      site_id: 'site-08',
      site_name: '玉林六万大山森林防火作业点',
      city_name: '玉林市',
      operation_goal: 'FOREST_FIRE_RESIDUAL',
      airspace_approval_code: '空军南指批〔2026〕105号',
      azimuth_angle: 45,
      elevation_angle: 55,
      planned_ammo_count: 3,
      actual_fired_count: 3,
      radar_echo_dbz: 35,
      current_status: 'COMPLETED_RECORDED',
      command_officer_name: '庞调度长',
      site_operator_name: '黄站长',
      radar_image_url: 'https://26-gx-wx-bid-assets.softwarelink.net/radar/radar_yl_0892.jpg',
      created_at: '2026-08-19T16:40:00+08:00',
    },
  ]
}

function getDemoChannels(): VideoChannel[] {
  return [
    {
      id: 'conf-01',
      channel_code: 'CONF-GX-ROOM-01',
      channel_title: '自治区人工影响天气应急调度总会商厅',
      host_org: '广西壮族自治区人工影响天气办公室',
      active_participants_count: 18,
      stream_mcu_ip: '10.68.1.100',
      is_screen_mirrored: 1,
      status: 'ACTIVE',
    },
    {
      id: 'conf-02',
      channel_code: 'CONF-GX-ROOM-02',
      channel_title: '百色右江流域防雹联防实时指挥席',
      host_org: '百色市人影中心',
      active_participants_count: 6,
      stream_mcu_ip: '10.68.1.102',
      is_screen_mirrored: 0,
      status: 'ACTIVE',
    },
    {
      id: 'conf-03',
      channel_code: 'CONF-GX-ROOM-03',
      channel_title: '南宁大王滩水库前线作业车便携终端',
      host_org: '南宁市人影中心',
      active_participants_count: 3,
      stream_mcu_ip: '10.68.1.103',
      is_screen_mirrored: 0,
      status: 'ACTIVE',
    },
    {
      id: 'conf-04',
      channel_code: 'CONF-GX-ROOM-04',
      channel_title: '桂林灵川高炮站县级便携调度',
      host_org: '桂林市人影中心',
      active_participants_count: 4,
      stream_mcu_ip: '10.68.1.104',
      is_screen_mirrored: 0,
      status: 'IDLE',
    },
  ]
}

function getDemoStats(): DashboardStats {
  const cities = [
    '南宁', '柳州', '桂林', '梧州', '北海', '防城港', '钦州',
    '贵港', '玉林', '百色', '贺州', '河池', '来宾', '崇左',
  ]
  return {
    total_sites: 86,
    ready_sites: 72,
    firing_sites: 3,
    active_video_streams: 31,
    airspace_pending: 4,
    airspace_approved: 7,
    ops_today: 12,
    ammo_total: 3140,
    rain_benefit_km2: 12860,
    city_ready_rates: cities.map((city, i) => ({
      city,
      rate: 68 + ((i * 7) % 28),
      sites: 4 + (i % 5),
    })),
    goal_distribution: [
      { name: '抗旱增雨', value: 38 },
      { name: '防雹减灾', value: 27 },
      { name: '水库蓄水', value: 22 },
      { name: '森林防灭火', value: 13 },
    ],
    hourly_ops: Array.from({ length: 24 }, (_, h) => ({
      hour: `${String(h).padStart(2, '0')}:00`,
      count: Math.max(0, Math.round(Math.sin(h / 3) * 3 + 2 + (h % 5 === 0 ? 2 : 0))),
      radar_dbz: 28 + Math.round(Math.sin(h / 2.5) * 12 + 8),
    })),
    benefit_radar: [
      { indicator: '增水效益', value: 86 },
      { indicator: '空域协同', value: 92 },
      { indicator: '视频通达', value: 88 },
      { indicator: '弹药保障', value: 79 },
      { indicator: '雷达覆盖', value: 91 },
      { indicator: '响应时效', value: 84 },
    ],
    recent_notices: [
      { id: 'n1', text: '空域批复：军航空批字〔2026〕091号 — 来宾红水河窗口开放 20 分钟', time: '10:22', type: 'airspace' },
      { id: 'n2', text: '前线打卡：百色田阳车载单元进入射击执行状态', time: '14:11', type: 'firing' },
      { id: 'n3', text: '视频投屏：自治区总会商厅主窗口已镜像至指挥大屏', time: '09:05', type: 'video' },
      { id: 'n4', text: '弹药回填：OP-GXWX-2026-0888 实耗火箭弹 4 枚已归档', time: '昨日', type: 'ammo' },
    ],
    feature_flags: {
      FEATURE_AUTO_AIRSPACE_CONFLICT_CHECK: 'true',
      FEATURE_SM4_GEO_MASKING: 'true',
      SLA_AIRSPACE_EXPIRY_MINUTES: '20',
    },
  }
}
