export type UserRole =
  | 'ROLE_SUPER_ADMIN'
  | 'ROLE_COMMAND_OFFICER'
  | 'ROLE_SITE_OPERATOR'
  | 'ROLE_DECISION_MAKER'

export type CommandLevel = 'REGION_HQ' | 'CITY_CENTER' | 'COUNTY_SITE'

export interface AuthUser {
  id: string
  username: string
  full_name: string
  command_level: CommandLevel
  org_name: string
  role: UserRole
  phone?: string
  staff_code?: string
}

export interface SiteRecord {
  id: string
  site_code: string
  site_name: string
  city_name: string
  county_name: string
  equipment_type: string
  latitude_masked: string
  longitude_masked: string
  ammo_inventory_count: number
  video_stream_rtsp: string
  device_status: string
  last_patrol_date: string
}

export interface OperationRecord {
  id: string
  operation_no: string
  site_id: string
  site_name: string
  city_name: string
  operation_goal: string
  airspace_approval_code: string | null
  azimuth_angle: number
  elevation_angle: number
  planned_ammo_count: number
  actual_fired_count: number
  radar_echo_dbz: number | null
  current_status: string
  command_officer_name: string
  site_operator_name: string | null
  radar_image_url: string | null
  created_at: string
}

export interface VideoChannel {
  id: string
  channel_code: string
  channel_title: string
  host_org: string
  active_participants_count: number
  stream_mcu_ip: string
  is_screen_mirrored: number
  status: string
}

export interface DashboardStats {
  total_sites: number
  ready_sites: number
  firing_sites: number
  active_video_streams: number
  airspace_pending: number
  airspace_approved: number
  ops_today: number
  ammo_total: number
  rain_benefit_km2: number
  city_ready_rates: { city: string; rate: number; sites: number }[]
  goal_distribution: { name: string; value: number }[]
  hourly_ops: { hour: string; count: number; radar_dbz: number }[]
  benefit_radar: { indicator: string; value: number }[]
  recent_notices: { id: string; text: string; time: string; type: string }[]
  feature_flags: Record<string, string>
}

export const ROLE_LABELS: Record<UserRole, string> = {
  ROLE_SUPER_ADMIN: '区人影办系统总调度长',
  ROLE_COMMAND_OFFICER: '市/县人影指挥调度员',
  ROLE_SITE_OPERATOR: '前线作业站长/炮手',
  ROLE_DECISION_MAKER: '自治区气象局/人影办领导',
}

export const STATUS_LABELS: Record<string, string> = {
  AIRSPACE_APPLYING: '空域报批中',
  AIRSPACE_APPROVED: '空域已批复',
  FIRING_EXECUTING: '射击执行中',
  COMPLETED_RECORDED: '作业已归档',
  CANCELLED_REJECTED: '已取消/驳回',
  READY: '就绪',
  OCCUPIED_FIRING: '作业中',
  MAINTENANCE: '维保',
  OFFLINE: '离线',
}

export const GOAL_LABELS: Record<string, string> = {
  DROUGHT_RELIEF_RAIN: '抗旱增雨',
  HAIL_SUPPRESSION: '防雹减灾',
  FOREST_FIRE_RESIDUAL: '森林防灭火',
  RESERVOIR_STORAGE: '水库蓄水',
}

export const EQUIP_LABELS: Record<string, string> = {
  DUAL_ROCKET_LAUNCHER: '双管火箭发射架',
  ANTI_AIRCRAFT_GUN_37MM: '37mm高炮',
  SMOKE_FURNACE_SILVER_IODIDE: '碘化银烟炉',
  MOBILE_RADAR_TRUCK: '车载雷达作业单元',
}
