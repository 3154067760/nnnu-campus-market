<template>
  <section class="comments" :class="{ 'comments--compact': compact }">
    <h3 class="comments__title">{{ title }} <span class="comments__count">{{ comments.length }}</span></h3>

    <div v-if="comments.length" class="comments__list">
      <article v-for="item in comments" :key="item.id" class="comment-item">
        <div class="comment-item__avatar" :style="avatarStyle(item)">
          {{ (item.nickname || '?').charAt(0) }}
        </div>
        <div class="comment-item__body">
          <div class="comment-item__head">
            <span class="comment-item__name">{{ item.nickname }}</span>
            <span class="comment-item__campus">{{ item.campus }}</span>
            <time class="comment-item__time">{{ formatTime(item.createdAt) }}</time>
          </div>
          <p class="comment-item__text">{{ item.content }}</p>
          <button
            v-if="item.userId === currentUserId"
            type="button"
            class="comment-item__delete"
            @click="$emit('delete', item.id)"
          >
            删除
          </button>
        </div>
      </article>
    </div>

    <p v-else class="comments__empty">{{ emptyText }}</p>
  </section>
</template>

<script setup>
import { formatRelativeTime } from '@/utils/time'

defineProps({
  comments: { type: Array, default: () => [] },
  currentUserId: { type: String, default: '' },
  title: { type: String, default: '留言评论' },
  emptyText: { type: String, default: '暂无评论，快来留言吧' },
  compact: { type: Boolean, default: false },
})

defineEmits(['delete'])

const avatarColors = ['#1a7f6e', '#3b82f6', '#8b5cf6', '#f59e0b']

function avatarStyle(item) {
  const idx = (item.nickname || '').charCodeAt(0) % avatarColors.length
  return { background: avatarColors[idx] }
}

function formatTime(ts) {
  return formatRelativeTime(ts)
}
</script>

<style scoped>
.comments {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.comments--compact {
  margin-top: 12px;
  padding-top: 12px;
}

.comments--compact .comments__title {
  font-size: 14px;
}

.comments__title {
  font-size: 16px;
  font-weight: 600;
}

.comments__count {
  font-size: 14px;
  font-weight: 500;
  color: var(--color-text-secondary);
}

.comments__list {
  margin-top: 14px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.comments__empty {
  margin-top: 12px;
  font-size: 14px;
  color: var(--color-text-secondary);
}

.comment-item {
  display: flex;
  gap: 10px;
}

.comment-item__avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  color: #fff;
  font-size: 14px;
  font-weight: 600;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.comment-item__body {
  flex: 1;
  min-width: 0;
}

.comment-item__head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  font-size: 12px;
}

.comment-item__name {
  font-weight: 600;
  font-size: 14px;
  color: var(--color-text);
}

.comment-item__campus {
  color: var(--color-text-secondary);
}

.comment-item__time {
  color: var(--color-text-secondary);
  margin-left: auto;
}

.comment-item__text {
  margin-top: 6px;
  font-size: 14px;
  line-height: 1.55;
  word-break: break-word;
  white-space: pre-wrap;
}

.comment-item__delete {
  margin-top: 6px;
  font-size: 12px;
  color: var(--color-danger);
  padding: 0;
}
</style>
