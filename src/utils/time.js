export function formatRelativeTime(timestamp) {
  if (!timestamp) return '未知时间'
  const diff = Date.now() - timestamp
  const minute = 60 * 1000
  const hour = 60 * minute
  const day = 24 * hour

  if (diff < minute) return '刚刚'
  if (diff < hour) return `${Math.floor(diff / minute)} 分钟前`
  if (diff < day) return `${Math.floor(diff / hour)} 小时前`
  if (diff < day * 7) return `${Math.floor(diff / day)} 天前`

  return formatDateTime(timestamp)
}

/** 完整发布时间，如 2026-05-21 14:30 */
export function formatDateTime(timestamp) {
  if (!timestamp) return ''
  const d = new Date(timestamp)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** 读取商品/求购的发布时间戳 */
export function getPublishedAt(item) {
  return item?.publishedAt ?? item?.createdAt ?? 0
}

/** 相对时间 + 完整时间（详情页用） */
export function formatPublishTime(timestamp) {
  const ts = timestamp || 0
  return {
    relative: formatRelativeTime(ts),
    absolute: formatDateTime(ts),
    iso: ts ? new Date(ts).toISOString() : '',
  }
}
