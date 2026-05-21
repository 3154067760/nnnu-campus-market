import { api, setSessionUserId, getSessionUserId } from './httpClient'
import { setCurrentUser, clearCurrentUser, getCurrentUser } from './user'

export function isLoggedIn() {
  return !!getSessionUserId()
}

export function getSessionUser() {
  return getCurrentUser()
}

export function requireUser() {
  const user = getCurrentUser()
  if (!user) throw new Error('请先登录')
  return user
}

export async function fetchMe() {
  if (!getSessionUserId()) return null
  try {
    const user = await api('/auth/me', { auth: true })
    setCurrentUser(user)
    return user
  } catch {
    logout()
    return null
  }
}

export async function register(payload) {
  const user = await api('/auth/register', { method: 'POST', body: payload })
  setSessionUserId(user.id)
  setCurrentUser(user)
  return user
}

export async function login(payload) {
  const user = await api('/auth/login', { method: 'POST', body: payload })
  setSessionUserId(user.id)
  setCurrentUser(user)
  return user
}

export function logout() {
  setSessionUserId(null)
  clearCurrentUser()
}
