import { api } from './httpClient'

export async function fetchUnread() {
  return api('/unread', { auth: true })
}

export async function markConversationRead(conversationId) {
  return api(`/conversations/${conversationId}/read`, { method: 'PATCH', auth: true })
}

export async function markProductCommentsRead(productId) {
  return api(`/products/${productId}/comments/read`, { method: 'PATCH', auth: true })
}

export async function markWantedCommentsRead(wantedId) {
  return api(`/wanted/${wantedId}/comments/read`, { method: 'PATCH', auth: true })
}
