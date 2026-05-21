import { getCategoryName } from '@/constants/categories'

/** 校园常用搜索别名 → 可匹配词 */
const SEARCH_ALIASES = {
  高数: ['高等数学', '高数', '微积分'],
  大物: ['大学物理', '大物'],
  线代: ['线性代数', '线代'],
  概率: ['概率论', '数理统计'],
  四六级: ['cet4', 'cet6', '四级', '六级', '英语'],
  耳机: ['蓝牙耳机', '耳机'],
  平板: ['ipad', '平板'],
  单车: ['自行车', '山地车', '单车'],
}

function normalize(text) {
  return (text || '').toLowerCase().trim()
}

/** 子序列匹配：「高数」可命中「高等数学」 */
function subsequenceMatch(text, query) {
  if (!query || query.length < 2) return false
  let i = 0
  for (const ch of text) {
    if (ch === query[i]) i += 1
    if (i >= query.length) return true
  }
  return i >= query.length
}

function expandTerms(keyword) {
  const q = normalize(keyword)
  const terms = new Set([q])

  for (const [alias, extras] of Object.entries(SEARCH_ALIASES)) {
    const aliasNorm = alias.toLowerCase()
    if (q.includes(aliasNorm) || aliasNorm.includes(q)) {
      terms.add(aliasNorm)
      extras.forEach((e) => terms.add(e.toLowerCase()))
    }
  }

  return [...terms]
}

/**
 * 判断商品是否匹配搜索词
 */
export function productMatchesKeyword(product, keyword) {
  const q = normalize(keyword)
  if (!q) return true

  const haystack = normalize(
    [product.title, product.description, getCategoryName(product.categoryId)].join(' ')
  )

  const terms = expandTerms(q)

  if (terms.some((term) => haystack.includes(term))) {
    return true
  }

  return subsequenceMatch(haystack, q)
}
