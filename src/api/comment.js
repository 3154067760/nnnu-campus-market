import { api } from './httpClient'

export const MAX_LENGTH = 200

export async function getCommentsByProductId(productId) {
  return api(`/products/${productId}/comments`)
}

export async function createComment(productId, content) {
  return api(`/products/${productId}/comments`, {
    method: 'POST',
    body: { content },
    auth: true,
  })
}

export async function deleteComment(id) {
  return api(`/comments/${id}`, { method: 'DELETE', auth: true })
}
