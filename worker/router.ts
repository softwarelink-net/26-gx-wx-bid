/** Path helpers for shared Worker multi-tenant routing */
export function stripSitePrefix(pathname: string, slug = '26-gx-wx-bid') {
  const prefix = `/${slug}`
  if (pathname.startsWith(prefix)) {
    return pathname.slice(prefix.length) || '/'
  }
  return pathname
}

export function isApiPath(pathname: string) {
  return pathname === '/api' || pathname.startsWith('/api/')
}
