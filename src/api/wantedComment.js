import { api } from './httpClient'

export const MAX_LENGTH = 200

export async function getWantedComments(wantedId) {
  return api(`/wanted/${wantedId}/comments`)
}

export async function createWantedComment(wantedId, content) {
  return api(`/wanted/${wantedId}/comments`, {
    method: 'POST',
    body: { content },
    auth: true,
  })
}

export async function deleteWantedComment(id) {
  return api(`/wanted/comments/${id}`, { method: 'DELETE', auth: true })
}
