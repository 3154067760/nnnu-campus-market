import { api } from './httpClient'

export async function getProducts({ categoryId, keyword, sort } = {}) {
  const params = new URLSearchParams()
  if (categoryId && categoryId !== 'all') params.set('categoryId', categoryId)
  if (keyword?.trim()) params.set('keyword', keyword.trim())
  if (sort) params.set('sort', sort)
  const q = params.toString()
  return api(`/products${q ? `?${q}` : ''}`)
}

export async function getProductById(id) {
  const pid = String(id || '').trim()
  if (!pid || pid === 'undefined') return null
  try {
    const data = await api(`/products/${encodeURIComponent(pid)}`)
    if (!data || typeof data !== 'object') return null
    if (!data.id) data.id = pid
    return data.title != null || data.price != null ? data : null
  } catch (e) {
    if (e.message.includes('不存在')) return null
    throw e
  }
}

export async function getMyProducts() {
  return api('/products/mine', { auth: true })
}

export async function createProduct(payload) {
  return api('/products', { method: 'POST', body: payload, auth: true })
}

export async function updateProduct(id, payload) {
  return api(`/products/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: payload,
    auth: true,
  })
}

export async function markProductSold(id) {
  return api(`/products/${id}/sold`, { method: 'PATCH', auth: true })
}

export async function deleteProduct(id) {
  return api(`/products/${id}`, { method: 'DELETE', auth: true })
}
