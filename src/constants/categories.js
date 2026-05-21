/** 二手商品分类（发布时必选，列表可筛选） */
export const CATEGORIES = [
  { id: 'books', name: '教材书籍', icon: '📚' },
  { id: 'digital', name: '数码电子', icon: '📱' },
  { id: 'daily', name: '生活用品', icon: '🏠' },
  { id: 'clothes', name: '衣鞋箱包', icon: '👕' },
  { id: 'sports', name: '运动代步', icon: '🚲' },
  { id: 'beauty', name: '美妆护肤', icon: '💄' },
  { id: 'ticket', name: '票券卡类', icon: '🎫' },
  { id: 'other', name: '其他闲置', icon: '📦' },
]

export function getCategoryById(id) {
  return CATEGORIES.find((c) => c.id === id) || null
}

export function getCategoryName(id) {
  return getCategoryById(id)?.name ?? '未分类'
}
