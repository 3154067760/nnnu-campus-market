import { api } from './httpClient'
import { getProductCover } from '@/utils/image'

export const MAX_MSG_LEN = 500

function snippet(text, max = 40) {
  const t = (text || '').trim()
  return t.length > max ? `${t.slice(0, max)}…` : t
}

export async function startConversation(payload) {
  return api('/conversations', { method: 'POST', body: payload, auth: true })
}

export async function startProductConversation(product) {
  return startConversation({
    type: 'product',
    refId: product.id,
    peerUserId: product.userId,
    refTitle: product.title,
    refCover: getProductCover(product),
    peerNickname: product.nickname,
    peerCampus: product.campus,
  })
}

export async function startWantedConversation(post) {
  return startConversation({
    type: 'wanted',
    refId: post.id,
    peerUserId: post.userId,
    refTitle: snippet(post.content, 36),
    refCover: '',
    peerNickname: post.nickname,
    peerCampus: post.campus,
  })
}

export async function getMyConversations() {
  return api('/conversations', { auth: true })
}

export async function getConversationById(id) {
  try {
    return await api(`/conversations/${id}`, { auth: true })
  } catch {
    return null
  }
}

export async function getMessages(conversationId) {
  return api(`/conversations/${conversationId}/messages`, { auth: true })
}

export async function sendMessage(conversationId, content) {
  return api(`/conversations/${conversationId}/messages`, {
    method: 'POST',
    body: { content },
    auth: true,
  })
}
