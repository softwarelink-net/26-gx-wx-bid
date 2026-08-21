#!/usr/bin/env node
/**
 * Upload dist/ ONLY to:
 *   1) R2 26-gx-wx-bid-assets  （根路径 + allworld-sites/26-gx-wx-bid/ 前缀）
 *   2) R2 allworld-sites/26-gx-wx-bid/
 * Never writes outside the site prefix — sibling sites stay intact.
 */
import { execSync } from 'node:child_process'
import { existsSync, readdirSync, statSync } from 'node:fs'
import { extname, join, relative } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(fileURLToPath(import.meta.url), '..', '..')
const dist = join(root, 'dist')
const siteId = process.argv[2] || '26-gx-wx-bid'
const projectBucket = '26-gx-wx-bid-assets'
const sitesBucket = 'allworld-sites'
const projectPrefix = `allworld-sites/${siteId}/`

if (siteId !== '26-gx-wx-bid') {
  console.error('[upload:r2] SAFETY ABORT: siteId must be 26-gx-wx-bid')
  process.exit(1)
}

const mime = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml; charset=utf-8',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.map': 'application/json',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === '.assetsignore' || name === '.DS_Store') continue
    const p = join(dir, name)
    if (statSync(p).isDirectory()) walk(p, out)
    else out.push(p)
  }
  return out
}

function put(bucket, key, file, ct, attempt = 1) {
  if (bucket === sitesBucket && !key.startsWith(`${siteId}/`)) {
    throw new Error(`SAFETY: refusing write outside ${siteId}/ → ${key}`)
  }
  if (
    bucket === projectBucket &&
    key.includes('/') &&
    !key.startsWith(projectPrefix) &&
    key.includes('allworld-sites/')
  ) {
    throw new Error(`SAFETY: refusing write outside ${projectPrefix} → ${key}`)
  }
  console.log(`PUT ${bucket}/${key}${attempt > 1 ? ` (retry ${attempt})` : ''}`)
  try {
    execSync(
      `npx wrangler r2 object put ${bucket}/${key} --file=${JSON.stringify(file)} --content-type=${JSON.stringify(ct)}`,
      { stdio: 'inherit', cwd: root, shell: true },
    )
  } catch (err) {
    if (attempt >= 4) throw err
    const wait = attempt * 1500
    console.warn(`  retry after ${wait}ms…`)
    Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, wait)
    return put(bucket, key, file, ct, attempt + 1)
  }
}

if (!existsSync(dist)) {
  console.error('dist/ missing. Run npm run build first.')
  process.exit(1)
}

const files = walk(dist)
if (!files.length) {
  console.error('dist/ is empty. Run npm run build first.')
  process.exit(1)
}

let i = 0
for (const file of files) {
  i += 1
  const rel = relative(dist, file).replace(/\\/g, '/')
  const ct = mime[extname(file).toLowerCase()] || 'application/octet-stream'
  console.log(`[${i}/${files.length}] ${rel}`)
  // 1) 项目专属桶根路径（Workers 直读）
  put(projectBucket, rel, file, ct)
  // 2) 项目专属桶隔离前缀 allworld-sites/26-gx-wx-bid/
  put(projectBucket, `${projectPrefix}${rel}`, file, ct)
  // 3) 共享站点桶 allworld-sites / 26-gx-wx-bid/
  put(sitesBucket, `${siteId}/${rel}`, file, ct)
}

console.log(`\nUploaded ${files.length} files (prefix-isolated)`)
console.log(`→ Host: https://${siteId}.softwarelink.net/`)
console.log(`→ R2:   ${projectBucket}/ + ${projectBucket}/${projectPrefix} + ${sitesBucket}/${siteId}/`)
console.log('→ Sibling prefixes under allworld-sites/ were NOT modified.')
