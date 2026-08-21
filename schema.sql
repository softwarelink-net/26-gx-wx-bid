-- 广西人影音视频调度及可视指挥系统 D1 Schema (前缀 gxwx_)
-- 1. 用户与三级人影调度指挥官表 (Users)
CREATE TABLE IF NOT EXISTS gxwx_users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    full_name TEXT NOT NULL,
    command_level TEXT NOT NULL CHECK(command_level IN ('REGION_HQ', 'CITY_CENTER', 'COUNTY_SITE')),
    org_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER', 'ROLE_SITE_OPERATOR', 'ROLE_DECISION_MAKER')),
    phone TEXT,
    staff_code TEXT,
    status INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. 系统全局配置与 Feature Flags (System Configs)
CREATE TABLE IF NOT EXISTS gxwx_system_configs (
    config_key TEXT PRIMARY KEY,
    config_value TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 3. 全区地面人影作业阵地与设备资产主表 (Operation Sites & Equipments)
CREATE TABLE IF NOT EXISTS gxwx_sites (
    id TEXT PRIMARY KEY,
    site_code TEXT NOT NULL UNIQUE,
    site_name TEXT NOT NULL,
    city_name TEXT NOT NULL,
    county_name TEXT NOT NULL,
    equipment_type TEXT NOT NULL CHECK(equipment_type IN ('DUAL_ROCKET_LAUNCHER', 'ANTI_AIRCRAFT_GUN_37MM', 'SMOKE_FURNACE_SILVER_IODIDE', 'MOBILE_RADAR_TRUCK')),
    latitude_masked TEXT NOT NULL,
    longitude_masked TEXT NOT NULL,
    ammo_inventory_count INTEGER NOT NULL,
    video_stream_rtsp TEXT NOT NULL,
    device_status TEXT DEFAULT 'READY' CHECK(device_status IN ('READY', 'OCCUPIED_FIRING', 'MAINTENANCE', 'OFFLINE')),
    last_patrol_date DATE NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. 空域报批申请与作业指令调度流水表 (Airspace Approvals & Firing Orders)
CREATE TABLE IF NOT EXISTS gxwx_operations (
    id TEXT PRIMARY KEY,
    operation_no TEXT NOT NULL UNIQUE,
    site_id TEXT NOT NULL,
    site_name TEXT NOT NULL,
    city_name TEXT NOT NULL,
    operation_goal TEXT NOT NULL CHECK(operation_goal IN ('DROUGHT_RELIEF_RAIN', 'HAIL_SUPPRESSION', 'FOREST_FIRE_RESIDUAL', 'RESERVOIR_STORAGE')),
    airspace_approval_code TEXT,
    azimuth_angle REAL NOT NULL,
    elevation_angle REAL NOT NULL,
    planned_ammo_count INTEGER NOT NULL,
    actual_fired_count INTEGER DEFAULT 0,
    radar_echo_dbz REAL,
    current_status TEXT NOT NULL CHECK(current_status IN ('AIRSPACE_APPLYING', 'AIRSPACE_APPROVED', 'FIRING_EXECUTING', 'COMPLETED_RECORDED', 'CANCELLED_REJECTED')),
    command_officer_name TEXT NOT NULL,
    site_operator_name TEXT,
    radar_image_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(site_id) REFERENCES gxwx_sites(id)
);

-- 5. 多级音视频会议与调度会商通道表 (Video Conference Channels)
CREATE TABLE IF NOT EXISTS gxwx_video_channels (
    id TEXT PRIMARY KEY,
    channel_code TEXT NOT NULL UNIQUE,
    channel_title TEXT NOT NULL,
    host_org TEXT NOT NULL,
    active_participants_count INTEGER DEFAULT 0,
    stream_mcu_ip TEXT NOT NULL,
    is_screen_mirrored INTEGER DEFAULT 0,
    status TEXT DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'IDLE', 'TERMINATED')),
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. 信创安全与人影指令操作审计日志表 (Security Audit Logs)
CREATE TABLE IF NOT EXISTS gxwx_audit_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    username TEXT,
    action_name TEXT NOT NULL,
    target_operation_no TEXT,
    ip_address TEXT,
    request_uri TEXT,
    status_code INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- ==============================================================================
-- 种子数据初始化 (Seed Data)
-- ==============================================================================

-- 注入演示用户 (SHA-256 of README passwords)
INSERT OR REPLACE INTO gxwx_users (id, username, password_hash, full_name, command_level, org_name, role, phone, staff_code) VALUES
('u-01', 'admin', 'a36aef5a11c4073fbe60314fc9df530a9d5f986533594d1f5190742ff9e0e408', '系统管理员', 'REGION_HQ', '广西壮族自治区人工影响天气办公室', 'ROLE_SUPER_ADMIN', '0771-4208034', 'GX-WX-ADM01'),
('u-02', 'dispatcher', 'cc8348e8892a3008aaa882e8afc5b89946bf4850d7959aa17376d97e60ac29aa', '庞调度长', 'CITY_CENTER', '全区人影值班应急指挥席位', 'ROLE_COMMAND_OFFICER', '0771-4208034', 'GX-CMD-1008'),
('u-03', 'operator', 'f44d222ccec09883e16c36bb5a60f7e8020e991a3d5a5cc85748db9547c06a06', '黄站长', 'COUNTY_SITE', '南宁大王滩水库增雨火箭作业站', 'ROLE_SITE_OPERATOR', '13877110022', 'GX-SITE-2016'),
('u-04', 'leader', '937a6719c6edac6d47c09c4f08ed2c473e5c758cb1fcc2b6b9f7d0ab99aaa6d7', '自治区人影办领导', 'REGION_HQ', '自治区气象局领导班子', 'ROLE_DECISION_MAKER', '0771-4208000', 'GX-LEAD-001');

-- 注入 Feature Flags 与全局配置
INSERT OR REPLACE INTO gxwx_system_configs (config_key, config_value, category, description) VALUES
('FEATURE_AUTO_AIRSPACE_CONFLICT_CHECK', 'true', 'FEATURE_FLAG', '作业指令下发前是否开启民航航路与雷达空间防相撞自动冲突阻断'),
('FEATURE_SM4_GEO_MASKING', 'true', 'SECURITY', '是否启用火箭/高炮发射阵地精准经纬度国密 SM4 动态脱敏'),
('SLA_AIRSPACE_EXPIRY_MINUTES', '20', 'SLA', '空管空域批复单次射击允许窗口最大有效时限 (分钟)');

-- 注入全区典型作业站点
INSERT OR REPLACE INTO gxwx_sites (id, site_code, site_name, city_name, county_name, equipment_type, latitude_masked, longitude_masked, ammo_inventory_count, video_stream_rtsp, device_status, last_patrol_date) VALUES
('site-01', 'GX-WX-SITE-450100-01', '南宁大王滩水库人工增雨火箭阵地', '南宁市', '良庆区', 'DUAL_ROCKET_LAUNCHER', '22.5***° N', '108.3***° E', 24, 'rtsp://10.68.10.11/live/dwt_rocket', 'READY', '2026-08-15'),
('site-02', 'GX-WX-SITE-450300-02', '桂林漓江流域上游水资源保障高炮站', '桂林市', '灵川县', 'ANTI_AIRCRAFT_GUN_37MM', '25.4***° N', '110.3***° E', 120, 'rtsp://10.68.20.12/live/lj_gun37', 'READY', '2026-08-16'),
('site-03', 'GX-WX-SITE-451000-03', '百色右江河谷防雹增水车载作业单元', '百色市', '田阳区', 'MOBILE_RADAR_TRUCK', '23.7***° N', '106.9***° E', 16, 'rtsp://10.68.30.13/live/bs_mobile', 'OCCUPIED_FIRING', '2026-08-17'),
('site-04', 'GX-WX-SITE-450200-04', '柳州融江流域增雨火箭站', '柳州市', '融安县', 'DUAL_ROCKET_LAUNCHER', '25.2***° N', '109.4***° E', 18, 'rtsp://10.68.40.14/live/lz_rocket', 'READY', '2026-08-14'),
('site-05', 'GX-WX-SITE-450500-05', '北海银滩沿海碘化银烟炉点', '北海市', '海城区', 'SMOKE_FURNACE_SILVER_IODIDE', '21.4***° N', '109.1***° E', 8, 'rtsp://10.68.50.15/live/bh_smoke', 'MAINTENANCE', '2026-08-12'),
('site-06', 'GX-WX-SITE-450700-06', '钦州茅尾海防雹高炮阵地', '钦州市', '钦南区', 'ANTI_AIRCRAFT_GUN_37MM', '21.9***° N', '108.6***° E', 96, 'rtsp://10.68.60.16/live/qz_gun37', 'READY', '2026-08-16'),
('site-07', 'GX-WX-SITE-451300-07', '来宾红水河水库蓄水火箭站', '来宾市', '武宣县', 'DUAL_ROCKET_LAUNCHER', '23.6***° N', '109.6***° E', 20, 'rtsp://10.68.70.17/live/lb_rocket', 'READY', '2026-08-15'),
('site-08', 'GX-WX-SITE-450900-08', '玉林六万大山森林防火作业点', '玉林市', '兴业县', 'MOBILE_RADAR_TRUCK', '22.7***° N', '110.0***° E', 12, 'rtsp://10.68.80.18/live/yl_mobile', 'READY', '2026-08-17');

-- 注入调度作业流水
INSERT OR REPLACE INTO gxwx_operations (id, operation_no, site_id, site_name, city_name, operation_goal, airspace_approval_code, azimuth_angle, elevation_angle, planned_ammo_count, actual_fired_count, radar_echo_dbz, current_status, command_officer_name, site_operator_name, radar_image_url) VALUES
('op-01', 'OP-GXWX-2026-0888', 'site-01', '南宁大王滩水库人工增雨火箭阵地', '南宁市', 'RESERVOIR_STORAGE', '军航空批字〔2026〕088号', 135.0, 65.0, 4, 4, 42.5, 'COMPLETED_RECORDED', '庞调度长', '黄站长', 'https://26-gx-wx-bid-assets.softwarelink.net/radar/radar_dwt_0888.jpg'),
('op-02', 'OP-GXWX-2026-0889', 'site-03', '百色右江河谷防雹增水车载作业单元', '百色市', 'HAIL_SUPPRESSION', '空军南指批〔2026〕102号', 210.0, 70.0, 6, 0, 48.0, 'FIRING_EXECUTING', '庞调度长', '黄站长', 'https://26-gx-wx-bid-assets.softwarelink.net/radar/radar_bs_0889.jpg'),
('op-03', 'OP-GXWX-2026-0890', 'site-02', '桂林漓江流域上游水资源保障高炮站', '桂林市', 'DROUGHT_RELIEF_RAIN', NULL, 90.0, 60.0, 12, 0, 38.0, 'AIRSPACE_APPLYING', '庞调度长', NULL, NULL),
('op-04', 'OP-GXWX-2026-0891', 'site-07', '来宾红水河水库蓄水火箭站', '来宾市', 'RESERVOIR_STORAGE', '军航空批字〔2026〕091号', 180.0, 68.0, 5, 0, 40.2, 'AIRSPACE_APPROVED', '庞调度长', NULL, NULL),
('op-05', 'OP-GXWX-2026-0892', 'site-08', '玉林六万大山森林防火作业点', '玉林市', 'FOREST_FIRE_RESIDUAL', '空军南指批〔2026〕105号', 45.0, 55.0, 3, 3, 35.0, 'COMPLETED_RECORDED', '庞调度长', '黄站长', 'https://26-gx-wx-bid-assets.softwarelink.net/radar/radar_yl_0892.jpg');

-- 注入音视频调度通道
INSERT OR REPLACE INTO gxwx_video_channels (id, channel_code, channel_title, host_org, active_participants_count, stream_mcu_ip, is_screen_mirrored, status) VALUES
('conf-01', 'CONF-GX-ROOM-01', '自治区人工影响天气应急调度总会商厅', '广西壮族自治区人工影响天气办公室', 18, '10.68.1.100', 1, 'ACTIVE'),
('conf-02', 'CONF-GX-ROOM-02', '百色右江流域防雹联防实时指挥席', '百色市人影中心', 6, '10.68.1.102', 0, 'ACTIVE'),
('conf-03', 'CONF-GX-ROOM-03', '南宁大王滩水库前线作业车便携终端', '南宁市人影中心', 3, '10.68.1.103', 0, 'ACTIVE'),
('conf-04', 'CONF-GX-ROOM-04', '桂林灵川高炮站县级便携调度', '桂林市人影中心', 4, '10.68.1.104', 0, 'IDLE');
