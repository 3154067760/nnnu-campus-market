const PROFILE_KEY = 'nnnu_user_profile'

export function getCurrentUser() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function setCurrentUser(user) {
  if (user) {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(user))
  } else {
    localStorage.removeItem(PROFILE_KEY)
  }
}

export function clearCurrentUser() {
  localStorage.removeItem(PROFILE_KEY)
}

export function getCurrentUserOrThrow() {
  const user = getCurrentUser()
  if (!user) throw new Error('请先登录')
  return user
}
