import { api } from './httpClient'
import { getCurrentUserOrThrow } from './user'

export const MAX_LENGTH = 500

export async function getWantedPosts() {
  return api('/wanted')
}

export async function getMyWantedPosts() {
  const user = getCurrentUserOrThrow()
  const list = await getWantedPosts()
  return list.filter((p) => p.userId === user.id)
}

export async function createWantedPost(content) {
  return api('/wanted', { method: 'POST', body: { content }, auth: true })
}

export async function deleteWantedPost(id) {
  return api(`/wanted/${id}`, { method: 'DELETE', auth: true })
}
