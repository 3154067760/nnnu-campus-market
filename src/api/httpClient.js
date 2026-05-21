const SESSION_KEY = 'nnnu_session'

export function getApiBase() {
  if (import.meta.env.VITE_API_BASE) {
    return String(import.meta.env.VITE_API_BASE).replace(/\/$/, '')
  }
  // 生产环境网页与 API 同端口，走相对路径
  if (import.meta.env.PROD && typeof window !== 'undefined') {
    return '/api'
  }
  if (typeof window !== 'undefined') {
    return `http://${window.location.hostname}:3000/api`
  }
  return 'http://localhost:3000/api'
}

export function getSessionUserId() {
  try {
    const raw = localStorage.getItem(SESSION_KEY)
    if (!raw) return null
    return JSON.parse(raw).userId || null
  } catch {
    return null
  }
}

export function setSessionUserId(userId) {
  if (userId) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId }))
  } else {
    localStorage.removeItem(SESSION_KEY)
  }
}

export async function api(path, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  if (body != null) headers['Content-Type'] = 'application/json'
  const userId = getSessionUserId()
  if (auth && userId) headers['X-User-Id'] = userId

  let res
  try {
    res = await fetch(`${getApiBase()}${path}`, {
      method,
      headers,
      body: body != null ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    })
  } catch {
    throw new Error('无法连接服务器，请确认电脑已运行 npm run server')
  }

  const contentType = res.headers.get('content-type') || ''
  if (!contentType.includes('application/json')) {
    throw new Error('接口异常（可能未启动数据服务），请运行 npm run server 后刷新页面')
  }

  let data
  try {
    data = await res.json()
  } catch {
    throw new Error('服务器返回数据无法解析，请刷新重试')
  }

  if (!res.ok) {
    throw new Error(data.message || `请求失败 (${res.status})`)
  }
  return data
}

export async function checkApiHealth() {
  try {
    await api('/health')
    return true
  } catch {
    return false
  }
}

export async function fetchMeta() {
  return api('/meta')
}
