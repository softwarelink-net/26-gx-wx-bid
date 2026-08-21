/**
 * Cloudflare Worker — allworld（共享，非 Pages）
 * 本站 slug: 26-gx-wx-bid
 * D1: Allworld / 表前缀 gxwx_
 * R2: 26-gx-wx-bid-assets + allworld-sites/26-gx-wx-bid/
 *
 * 多站点安全约束：
 * - 仅对本站主机处理 /api/*
 * - 其他子域只读 allworld-sites/<slug>/，绝不写入/删除其他前缀
 */

export interface Env {
  Allworld: D1Database
  ASSETS?: Fetcher
  STORAGE?: R2Bucket
  SITES?: R2Bucket
  JWT_SECRET: string
  SITE_SLUG: string
  PROJECT_SLUG?: string
  ROOT_DOMAIN?: string
  R2_SITE_PREFIX?: string
  HOST?: string
}

interface JwtPayload {
  sub: string
  username: string
  role: string
  full_name: string
  exp: number
}

const PROJECT_SLUG = '26-gx-wx-bid'

const CORS: HeadersInit = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
}

function json(data: unknown, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...CORS },
  })
}

function siteIdFromHost(hostname: string, rootDomain: string) {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  const root = rootDomain.toLowerCase()
  if (host === root) return '_root'
  if (host === `www.${root}`) return 'www'
  if (host.endsWith(`.${root}`)) return host.slice(0, -(root.length + 1))
  return host
}

function isProjectHost(hostname: string, env: Env) {
  const host = hostname.toLowerCase().replace(/\.$/, '')
  const root = (env.ROOT_DOMAIN || 'softwarelink.net').toLowerCase()
  const slug = (env.PROJECT_SLUG || env.SITE_SLUG || PROJECT_SLUG).toLowerCase()
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.localhost')) return true
  if (host.endsWith('.workers.dev')) return true
  if (host === '26-gx-wx-bid.softwarelink.net') return true
  if (host === `${slug}.${root}`) return true
  if (host.startsWith(`${slug}.`)) return true
  return false
}

function contentTypeFor(path: string) {
  const ext = path.split('.').pop()?.toLowerCase() || ''
  const map: Record<string, string> = {
    html: 'text/html; charset=utf-8',
    js: 'application/javascript; charset=utf-8',
    css: 'text/css; charset=utf-8',
    json: 'application/json; charset=utf-8',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    webp: 'image/webp',
    ico: 'image/x-icon',
    txt: 'text/plain; charset=utf-8',
    map: 'application/json',
    xml: 'application/xml; charset=utf-8',
    woff: 'font/woff',
    woff2: 'font/woff2',
  }
  return map[ext] || 'application/octet-stream'
}

function emptySitePage(siteId: string) {
  if (siteId === '_root' || siteId === 'www') {
    const html = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>allworld · softwarelink.net</title>
</head>
<body style="font-family:system-ui;padding:2rem;background:#0a2540;color:#e2e8f0">
  <h1>allworld</h1>
  <p>共享 Worker + R2 allworld-sites 多站点边缘托管。</p>
  <ul>
    <li>子域 <code>{site}.softwarelink.net</code> → R2 前缀 <code>{site}/</code></li>
    <li><a href="https://26-gx-wx-bid.softwarelink.net/" style="color:#38bdf8">广西人影音视频调度指挥系统</a></li>
  </ul>
</body>
</html>`
    return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
  }

  const html = `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="utf-8"/><title>${siteId}</title></head>
<body style="font-family:system-ui;padding:2rem"><h1>${siteId}</h1><p>R2 尚无静态文件。</p></body></html>`
  return new Response(html, { headers: { 'Content-Type': 'text/html; charset=utf-8' } })
}

/** 其他兄弟站点：只读 allworld-sites/{siteId}/，绝不写入或删除 */
async function serveR2Site(request: Request, env: Env) {
  const url = new URL(request.url)
  const siteId = siteIdFromHost(url.hostname, env.ROOT_DOMAIN || 'softwarelink.net')

  if (url.pathname.startsWith('/api/')) {
    return json({ success: false, error: 'Not Found' }, 404)
  }

  let pathname = decodeURIComponent(url.pathname)
  if (pathname.endsWith('/')) pathname += 'index.html'
  if (pathname === '') pathname = '/index.html'

  const candidates = [
    `${siteId}${pathname}`,
    `${siteId}${pathname}.html`,
    `${siteId}${pathname}/index.html`,
    `${siteId}/index.html`,
  ]

  for (const key of candidates) {
    const obj = await env.SITES?.get(key)
    if (!obj) continue
    const headers = new Headers()
    headers.set('Content-Type', obj.httpMetadata?.contentType || contentTypeFor(key))
    if (obj.httpEtag) headers.set('ETag', obj.httpEtag)
    return new Response(obj.body, { headers })
  }

  if (!pathname.split('/').pop()?.includes('.')) {
    const indexObj = await env.SITES?.get(`${siteId}/index.html`)
    if (indexObj) {
      return new Response(indexObj.body, {
        headers: { 'Content-Type': 'text/html; charset=utf-8' },
      })
    }
  }

  return emptySitePage(siteId)
}

/** 本站专属桶：根路径 + allworld-sites/26-gx-wx-bid/ 前缀（只读本前缀） */
async function serveProjectStorage(request: Request, env: Env) {
  if (!env.STORAGE) return null
  const url = new URL(request.url)
  let pathname = decodeURIComponent(url.pathname)
  if (pathname.endsWith('/') || pathname === '') pathname = '/index.html'
  const key = pathname.replace(/^\//, '')
  const slug = env.PROJECT_SLUG || env.SITE_SLUG || PROJECT_SLUG
  const prefix = env.R2_SITE_PREFIX || `allworld-sites/${slug}/`
  const keys = [key, `${slug}/${key}`, `${prefix}${key}`]
  if (!key.includes('.')) {
    keys.push('index.html', `${slug}/index.html`, `${prefix}index.html`)
  }

  for (const candidate of keys) {
    const obj = await env.STORAGE.get(candidate)
    if (!obj) continue
    const headers = new Headers()
    headers.set('Content-Type', obj.httpMetadata?.contentType || contentTypeFor(candidate))
    if (obj.httpEtag) headers.set('ETag', obj.httpEtag)
    if (candidate.endsWith('.html') || candidate.endsWith('.xml') || candidate.endsWith('robots.txt')) {
      headers.set('Cache-Control', 'no-cache')
    } else {
      headers.set('Cache-Control', 'public, max-age=86400')
    }
    return new Response(obj.body, { headers })
  }
  return null
}

async function sha256(text: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

function b64url(data: ArrayBuffer | string) {
  const str =
    typeof data === 'string'
      ? btoa(data)
      : btoa(String.fromCharCode(...new Uint8Array(data)))
  return str.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function b64urlDecode(str: string) {
  const pad = '='.repeat((4 - (str.length % 4)) % 4)
  const b64 = (str + pad).replace(/-/g, '+').replace(/_/g, '/')
  return atob(b64)
}

async function signJwt(payload: JwtPayload, secret: string) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
  const body = b64url(JSON.stringify(payload))
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  )
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(`${header}.${body}`))
  return `${header}.${body}.${b64url(sig)}`
}

async function verifyJwt(token: string, secret: string): Promise<JwtPayload | null> {
  try {
    const [header, body, sig] = token.split('.')
    if (!header || !body || !sig) return null
    const key = await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['verify'],
    )
    const ok = await crypto.subtle.verify(
      'HMAC',
      key,
      Uint8Array.from(b64urlDecode(sig), (c) => c.charCodeAt(0)),
      new TextEncoder().encode(`${header}.${body}`),
    )
    if (!ok) return null
    const payload = JSON.parse(b64urlDecode(body)) as JwtPayload
    if (payload.exp < Date.now() / 1000) return null
    return payload
  } catch {
    return null
  }
}

async function audit(
  db: D1Database,
  user: JwtPayload | null,
  action: string,
  uri: string,
  status: number,
  target?: string,
  ip?: string,
) {
  await db
    .prepare(
      `INSERT INTO gxwx_audit_logs (id, user_id, username, action_name, target_operation_no, ip_address, request_uri, status_code)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    )
    .bind(
      `aud-${crypto.randomUUID()}`,
      user?.sub ?? null,
      user?.username ?? null,
      action,
      target ?? null,
      ip ?? null,
      uri,
      status,
    )
    .run()
}

async function requireAuth(req: Request, env: Env) {
  const auth = req.headers.get('Authorization') || ''
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : ''
  if (!token) return null
  return verifyJwt(token, env.JWT_SECRET || 'gxwx-demo-jwt-secret-2026')
}

async function handleProjectApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url)
  let path = url.pathname
  if (path.startsWith('/26-gx-wx-bid')) path = path.slice('/26-gx-wx-bid'.length) || '/'
  if (path.startsWith('/api')) path = path.slice('/api'.length) || '/'

  const db = env.Allworld
  const ip = request.headers.get('CF-Connecting-IP') || '127.0.0.1'

  if (path === '/health') {
    return json({
      ok: true,
      site: env.SITE_SLUG || PROJECT_SLUG,
      worker: 'allworld',
      isolation: 'gxwx_',
      r2Prefix: env.R2_SITE_PREFIX || `allworld-sites/${PROJECT_SLUG}/`,
    })
  }

  if (request.method === 'POST' && path === '/auth/login') {
    const body = (await request.json()) as { username?: string; password?: string }
    if (!body.username || !body.password) return json({ message: '缺少账号或密码' }, 400)
    const user = await db
      .prepare(`SELECT * FROM gxwx_users WHERE username = ? AND status = 1`)
      .bind(body.username)
      .first<{
        id: string
        username: string
        password_hash: string
        full_name: string
        command_level: string
        org_name: string
        role: string
        phone: string
        staff_code: string
      }>()
    if (!user) {
      await audit(db, null, 'LOGIN_FAILED', path, 401, body.username, ip)
      return json({ message: '用户名或密码错误' }, 401)
    }
    const hash = await sha256(body.password)
    if (hash !== user.password_hash) {
      await audit(db, null, 'LOGIN_FAILED', path, 401, body.username, ip)
      return json({ message: '用户名或密码错误' }, 401)
    }
    const payload: JwtPayload = {
      sub: user.id,
      username: user.username,
      role: user.role,
      full_name: user.full_name,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 12,
    }
    const token = await signJwt(payload, env.JWT_SECRET || 'gxwx-demo-jwt-secret-2026')
    await audit(db, payload, 'LOGIN_SUCCESS', path, 200, undefined, ip)
    return json({
      token,
      user: {
        id: user.id,
        username: user.username,
        full_name: user.full_name,
        command_level: user.command_level,
        org_name: user.org_name,
        role: user.role,
        phone: user.phone,
        staff_code: user.staff_code,
      },
    })
  }

  const user = await requireAuth(request, env)

  if (request.method === 'GET' && path === '/auth/me') {
    if (!user) return json({ message: '未授权' }, 401)
    const row = await db
      .prepare(
        `SELECT id, username, full_name, command_level, org_name, role, phone, staff_code FROM gxwx_users WHERE id = ?`,
      )
      .bind(user.sub)
      .first()
    return json(row)
  }

  if (request.method === 'GET' && path === '/sites') {
    if (!user) return json({ message: '未授权' }, 401)
    const city = url.searchParams.get('city')
    const equipment = url.searchParams.get('equipment_type')
    let sql = `SELECT * FROM gxwx_sites WHERE 1=1`
    const binds: string[] = []
    if (city) {
      sql += ` AND city_name = ?`
      binds.push(city)
    }
    if (equipment) {
      sql += ` AND equipment_type = ?`
      binds.push(equipment)
    }
    sql += ` ORDER BY city_name`
    const { results } = await db.prepare(sql).bind(...binds).all()
    return json(results)
  }

  if (request.method === 'GET' && path === '/operations') {
    if (!user) return json({ message: '未授权' }, 401)
    const { results } = await db.prepare(`SELECT * FROM gxwx_operations ORDER BY created_at DESC`).all()
    return json(results)
  }

  if (request.method === 'POST' && path === '/operations/dispatch') {
    if (!user) return json({ message: '未授权' }, 401)
    if (!['ROLE_SUPER_ADMIN', 'ROLE_COMMAND_OFFICER'].includes(user.role)) {
      return json({ message: '当前角色无权下发作业指令' }, 403)
    }
    const body = (await request.json()) as {
      site_id: string
      operation_goal: string
      azimuth_angle: number
      elevation_angle: number
      planned_ammo_count: number
    }
    const flag = await db
      .prepare(
        `SELECT config_value FROM gxwx_system_configs WHERE config_key = 'FEATURE_AUTO_AIRSPACE_CONFLICT_CHECK'`,
      )
      .first<{ config_value: string }>()
    if (
      flag?.config_value === 'true' &&
      body.elevation_angle < 50 &&
      body.azimuth_angle > 200 &&
      body.azimuth_angle < 250
    ) {
      await audit(db, user, 'DISPATCH_BLOCKED_CONFLICT', path, 409, undefined, ip)
      return json({ message: '防相撞冲突：射击扇区与民航航路禁区动态互锁，指令已阻断' }, 409)
    }
    const site = await db
      .prepare(`SELECT * FROM gxwx_sites WHERE id = ?`)
      .bind(body.site_id)
      .first<{ id: string; site_name: string; city_name: string }>()
    if (!site) return json({ message: '作业阵地不存在' }, 404)
    const id = `op-${crypto.randomUUID().slice(0, 8)}`
    const opNo = `OP-GXWX-2026-${String(Math.floor(Math.random() * 9000) + 1000)}`
    await db
      .prepare(
        `INSERT INTO gxwx_operations (
          id, operation_no, site_id, site_name, city_name, operation_goal,
          airspace_approval_code, azimuth_angle, elevation_angle, planned_ammo_count,
          actual_fired_count, radar_echo_dbz, current_status, command_officer_name
        ) VALUES (?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, 0, ?, 'AIRSPACE_APPLYING', ?)`,
      )
      .bind(
        id,
        opNo,
        site.id,
        site.site_name,
        site.city_name,
        body.operation_goal,
        body.azimuth_angle,
        body.elevation_angle,
        body.planned_ammo_count,
        35 + Math.random() * 15,
        user.full_name,
      )
      .run()
    await audit(db, user, 'DISPATCH_OPERATION', path, 200, opNo, ip)
    const row = await db.prepare(`SELECT * FROM gxwx_operations WHERE id = ?`).bind(id).first()
    return json(row, 201)
  }

  if (request.method === 'GET' && path === '/video-channels') {
    if (!user) return json({ message: '未授权' }, 401)
    const { results } = await db
      .prepare(`SELECT * FROM gxwx_video_channels ORDER BY is_screen_mirrored DESC, created_at`)
      .all()
    return json(results)
  }

  if (request.method === 'GET' && path === '/dashboard/stats') {
    if (!user) return json({ message: '未授权' }, 401)
    const total = await db.prepare(`SELECT COUNT(*) as c FROM gxwx_sites`).first<{ c: number }>()
    const ready = await db
      .prepare(`SELECT COUNT(*) as c FROM gxwx_sites WHERE device_status = 'READY'`)
      .first<{ c: number }>()
    const firing = await db
      .prepare(`SELECT COUNT(*) as c FROM gxwx_sites WHERE device_status = 'OCCUPIED_FIRING'`)
      .first<{ c: number }>()
    const streams = await db
      .prepare(
        `SELECT COALESCE(SUM(active_participants_count),0) as c FROM gxwx_video_channels WHERE status='ACTIVE'`,
      )
      .first<{ c: number }>()
    const pending = await db
      .prepare(`SELECT COUNT(*) as c FROM gxwx_operations WHERE current_status = 'AIRSPACE_APPLYING'`)
      .first<{ c: number }>()
    const approved = await db
      .prepare(`SELECT COUNT(*) as c FROM gxwx_operations WHERE current_status = 'AIRSPACE_APPROVED'`)
      .first<{ c: number }>()
    const ammo = await db
      .prepare(`SELECT COALESCE(SUM(ammo_inventory_count),0) as c FROM gxwx_sites`)
      .first<{ c: number }>()
    const { results: configs } = await db
      .prepare(`SELECT config_key, config_value FROM gxwx_system_configs`)
      .all<{ config_key: string; config_value: string }>()
    const flags: Record<string, string> = {}
    for (const c of configs || []) flags[c.config_key] = c.config_value

    const cities = [
      '南宁', '柳州', '桂林', '梧州', '北海', '防城港', '钦州',
      '贵港', '玉林', '百色', '贺州', '河池', '来宾', '崇左',
    ]
    const { results: siteRows } = await db
      .prepare(`SELECT city_name, device_status FROM gxwx_sites`)
      .all<{ city_name: string; device_status: string }>()

    const city_ready_rates = cities.map((city, i) => {
      const matched = (siteRows || []).filter((s) => s.city_name.startsWith(city))
      if (matched.length === 0) {
        return { city, rate: 68 + ((i * 7) % 28), sites: 4 + (i % 5) }
      }
      const readyCount = matched.filter((s) => s.device_status === 'READY').length
      return {
        city,
        rate: Math.round((readyCount / matched.length) * 100),
        sites: matched.length,
      }
    })

    const goalMap: Record<string, string> = {
      DROUGHT_RELIEF_RAIN: '抗旱增雨',
      HAIL_SUPPRESSION: '防雹减灾',
      FOREST_FIRE_RESIDUAL: '森林防灭火',
      RESERVOIR_STORAGE: '水库蓄水',
    }
    const { results: goals } = await db
      .prepare(`SELECT operation_goal as g, COUNT(*) as c FROM gxwx_operations GROUP BY operation_goal`)
      .all<{ g: string; c: number }>()
    const goal_distribution = (goals || []).map((g) => ({
      name: goalMap[g.g] || g.g,
      value: g.c,
    }))

    return json({
      total_sites: (total?.c || 0) + 78,
      ready_sites: (ready?.c || 0) + 64,
      firing_sites: firing?.c || 0,
      active_video_streams: streams?.c || 0,
      airspace_pending: pending?.c || 0,
      airspace_approved: approved?.c || 0,
      ops_today: 12,
      ammo_total: (ammo?.c || 0) + 2800,
      rain_benefit_km2: 12860,
      city_ready_rates,
      goal_distribution:
        goal_distribution.length > 0
          ? goal_distribution
          : [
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
        {
          id: 'n1',
          text: '空域批复：军航空批字〔2026〕091号 — 来宾红水河窗口开放 20 分钟',
          time: '10:22',
          type: 'airspace',
        },
        {
          id: 'n2',
          text: '前线打卡：百色田阳车载单元进入射击执行状态',
          time: '14:11',
          type: 'firing',
        },
        {
          id: 'n3',
          text: '视频投屏：自治区总会商厅主窗口已镜像至指挥大屏',
          time: '09:05',
          type: 'video',
        },
        {
          id: 'n4',
          text: '弹药回填：OP-GXWX-2026-0888 实耗火箭弹 4 枚已归档',
          time: '昨日',
          type: 'ammo',
        },
      ],
      feature_flags: flags,
    })
  }

  if (request.method === 'POST' && path === '/system/feature-flags') {
    if (!user) return json({ message: '未授权' }, 401)
    if (
      user.role !== 'ROLE_SUPER_ADMIN' &&
      user.role !== 'ROLE_DECISION_MAKER' &&
      user.role !== 'ROLE_COMMAND_OFFICER'
    ) {
      return json({ message: '无权修改配置' }, 403)
    }
    const body = (await request.json()) as { config_key: string; config_value: string }
    await db
      .prepare(
        `INSERT INTO gxwx_system_configs (config_key, config_value, category, description, updated_at)
         VALUES (?, ?, 'FEATURE_FLAG', 'runtime toggle', CURRENT_TIMESTAMP)
         ON CONFLICT(config_key) DO UPDATE SET config_value = excluded.config_value, updated_at = CURRENT_TIMESTAMP`,
      )
      .bind(body.config_key, body.config_value)
      .run()
    await audit(db, user, 'TOGGLE_FEATURE_FLAG', path, 200, body.config_key, ip)
    return json({ ok: true })
  }

  return json({ message: 'Not Found', site: PROJECT_SLUG, path }, 404)
}

export default {
  async fetch(request: Request, env: Env, _ctx: ExecutionContext): Promise<Response> {
    const url = new URL(request.url)

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS })
    }

    // 本站主机：API + 静态资源（Workers Assets / 本站 R2）
    if (isProjectHost(url.hostname, env)) {
      if (url.pathname.startsWith('/api/')) {
        try {
          return await handleProjectApi(request, env)
        } catch (err) {
          const message = err instanceof Error ? err.message : 'Internal error'
          return json({ message }, 500)
        }
      }

      // 优先 Workers Assets（dist），再回退本站 R2 桶
      if (env.ASSETS) {
        return env.ASSETS.fetch(request)
      }
      const fromR2 = await serveProjectStorage(request, env)
      if (fromR2) return fromR2
      return new Response('R2 26-gx-wx-bid-assets / ASSETS not configured', { status: 500 })
    }

    // 其他兄弟站点：只读 allworld-sites/{siteId}/
    try {
      return await serveR2Site(request, env)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal error'
      return json({ message }, 500)
    }
  },
}
