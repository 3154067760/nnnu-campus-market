<template>
  <div class="page page--full msg-list-page">
    <header class="msg-list-header">
      <button type="button" class="msg-list-header__back" @click="goBack">‹ 返回</button>
      <h1>我的私信</h1>
    </header>

    <div v-if="conversations.length" class="msg-list">
      <router-link
        v-for="c in conversations"
        :key="c.id"
        :to="`/chat/${c.id}`"
        class="msg-item"
      >
        <div class="msg-item__cover">
          <img v-if="c.refCover" :src="c.refCover" alt="" />
          <span v-else class="msg-item__icon">{{ c.type === 'product' ? '🛒' : '💬' }}</span>
        </div>
        <div class="msg-item__body">
          <div class="msg-item__top">
            <span class="msg-item__peer">{{ c.peer?.nickname }}</span>
            <div class="msg-item__top-right">
              <UnreadBadge :count="c.unreadCount || 0" />
              <time v-if="c.lastMessageAt">{{ formatTime(c.lastMessageAt) }}</time>
            </div>
          </div>
          <p class="msg-item__ref">{{ c.refTitle }}</p>
          <p class="msg-item__preview">{{ c.lastMessage || '点击开始聊天' }}</p>
        </div>
      </router-link>
    </div>

    <div v-else class="msg-empty">
      <p>暂无私信</p>
      <p class="msg-empty__hint">在商品详情或求购圈点击「联系」即可发起对话</p>
      <router-link to="/market" class="btn btn--primary">去逛逛</router-link>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { usePolling } from '@/composables/usePolling'
import { usePageRefresh } from '@/composables/usePageRefresh'
import { getMyConversations } from '@/api/message'
import { formatRelativeTime } from '@/utils/time'
import { isLoggedIn } from '@/api/auth'
import { useRouter } from 'vue-router'
import UnreadBadge from '@/components/UnreadBadge.vue'
import { useUnread } from '@/composables/useUnread'

const { refresh: refreshUnread } = useUnread()

const router = useRouter()
const conversations = ref([])

function formatTime(ts) {
  return formatRelativeTime(ts)
}

function goBack() {
  router.push('/mine')
}

async function refresh() {
  if (!isLoggedIn()) {
    router.replace({ name: 'login', query: { redirect: '/messages' } })
    return
  }
  try {
    conversations.value = await getMyConversations()
    await refreshUnread()
  } catch {
    conversations.value = []
  }
}

onMounted(refresh)
onActivated(refresh)
usePolling(refresh, 5000)
usePageRefresh(refresh)
</script>

<style scoped>
.msg-list-page {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--color-bg);
}

.msg-list-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 16px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.msg-list-header__back {
  flex-shrink: 0;
  font-size: 15px;
  color: var(--color-primary);
  padding: 4px 0;
}

.msg-list-header h1 {
  flex: 1;
  font-size: 17px;
  font-weight: 600;
}

.msg-list-page .msg-list,
.msg-list-page .msg-empty {
  padding: 16px;
}

.msg-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.msg-item {
  display: flex;
  gap: 12px;
  padding: 14px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.msg-item:active {
  transform: scale(0.99);
}

.msg-item__cover {
  width: 52px;
  height: 52px;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg);
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.msg-item__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.msg-item__icon {
  font-size: 24px;
}

.msg-item__body {
  flex: 1;
  min-width: 0;
}

.msg-item__top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.msg-item__peer {
  font-weight: 600;
  font-size: 15px;
}

.msg-item__top-right {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-shrink: 0;
}

.msg-item__top-right time {
  font-size: 11px;
  color: var(--color-text-secondary);
}

.msg-item__ref {
  font-size: 12px;
  color: var(--color-primary);
  margin-top: 2px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.msg-item__preview {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.msg-empty {
  text-align: center;
  padding: 48px 20px;
  color: var(--color-text-secondary);
}

.msg-empty__hint {
  font-size: 13px;
  margin: 8px 0 20px;
  line-height: 1.5;
}

.msg-empty .btn {
  display: inline-block;
}
</style>
