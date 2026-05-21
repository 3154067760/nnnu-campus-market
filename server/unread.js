/** 未读消息 / 评论统计 */

export function getMemberLastRead(conv, userId) {
  return conv.members?.[userId]?.lastReadAt ?? 0
}

export function countConversationUnread(db, conv, userId) {
  if (!conv.members?.[userId]) return 0
  const lastRead = getMemberLastRead(conv, userId)
  return db.messages.filter(
    (m) =>
      m.conversationId === conv.id &&
      m.senderId !== userId &&
      m.createdAt > lastRead
  ).length
}

export function countAllMessageUnread(db, userId) {
  return db.conversations
    .filter((c) => c.members?.[userId])
    .reduce((sum, c) => sum + countConversationUnread(db, c, userId), 0)
}

function isCommentUnreadForOwner(comment, ownerId) {
  if (comment.userId === ownerId) return false
  return comment.ownerRead !== true
}

export function countProductCommentUnread(db, userId) {
  const myProductIds = new Set(
    db.products.filter((p) => p.userId === userId).map((p) => p.id)
  )
  return db.comments.filter(
    (c) => myProductIds.has(c.productId) && isCommentUnreadForOwner(c, userId)
  ).length
}

export function countWantedCommentUnread(db, userId) {
  const myWantedIds = new Set(
    db.wantedPosts.filter((p) => p.userId === userId).map((p) => p.id)
  )
  return db.wantedComments.filter(
    (c) => myWantedIds.has(c.wantedId) && isCommentUnreadForOwner(c, userId)
  ).length
}

export function countAllCommentUnread(db, userId) {
  return countProductCommentUnread(db, userId) + countWantedCommentUnread(db, userId)
}

export function productUnreadCount(db, productId, ownerId) {
  return db.comments.filter(
    (c) => c.productId === productId && isCommentUnreadForOwner(c, ownerId)
  ).length
}

export function ensureMemberLastRead(conv, userId) {
  if (!conv.members[userId]) return
  if (conv.members[userId].lastReadAt == null) {
    conv.members[userId].lastReadAt = Date.now()
  }
}

export function markConversationRead(db, convId, userId) {
  const conv = db.conversations.find((c) => c.id === convId)
  if (!conv?.members?.[userId]) return
  conv.members[userId].lastReadAt = Date.now()
}

export function markProductCommentsRead(db, productId, ownerId) {
  const product = db.products.find((p) => p.id === productId)
  if (!product || product.userId !== ownerId) return
  db.comments.forEach((c) => {
    if (c.productId === productId) c.ownerRead = true
  })
}

export function markWantedCommentsRead(db, wantedId, ownerId) {
  const post = db.wantedPosts.find((p) => p.id === wantedId)
  if (!post || post.userId !== ownerId) return
  db.wantedComments.forEach((c) => {
    if (c.wantedId === wantedId) c.ownerRead = true
  })
}
