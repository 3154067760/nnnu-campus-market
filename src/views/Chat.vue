<template>
  <div v-if="conversation" class="page page--full chat-page">
    <header class="chat-header">
      <button type="button" class="btn btn--text" @click="router.back()">‹ 返回</button>
      <div class="chat-header__info">
        <div class="chat-header__name">{{ conversation.peer?.nickname }}</div>
        <div class="chat-header__campus">{{ conversation.peer?.campus }}</div>
      </div>
      <router-link
        v-if="conversation.type === 'product'"
        :to="`/product/${conversation.refId}`"
        class="chat-header__link"
      >
        看商品
      </router-link>
    </header>

    <div class="chat-ref" @click="goRef">
      <div class="chat-ref__cover">
        <img v-if="conversation.refCover" :src="conversation.refCover" alt="" />
        <span v-else>{{ conversation.type === 'product' ? '🛒' : '💬' }}</span>
      </div>
      <p class="chat-ref__title">{{ conversation.refTitle }}</p>
    </div>

    <div ref="listRef" class="chat-messages">
      <p v-if="!messages.length" class="chat-messages__empty">打个招呼吧～</p>
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="chat-bubble"
        :class="{ 'chat-bubble--mine': msg.isMine }"
      >
        <p class="chat-bubble__text">{{ msg.content }}</p>
        <time class="chat-bubble__time">{{ formatTime(msg.createdAt) }}</time>
      </div>
    </div>

    <footer class="chat-compose">
      <input
        v-model="text"
        type="text"
        class="chat-compose__input"
        placeholder="输入消息…"
        :maxlength="maxLen"
        @keyup.enter="send"
      />
      <button type="button" class="btn btn--primary" :disabled="!text.trim() || sending" @click="send">
        发送
      </button>
    </footer>
  </div>
  <div v-else class="page chat-missing">
    <p>会话不存在</p>
    <router-link to="/messages" class="btn btn--primary">返回私信列表</router-link>
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, watch } from 'vue'
import { usePolling } from '@/composables/usePolling'
import { useRoute, useRouter } from 'vue-router'
import {
  getConversationById,
  getMessages,
  sendMessage,
  MAX_MSG_LEN,
} from '@/api/message'
import { formatRelativeTime } from '@/utils/time'
import { isLoggedIn } from '@/api/auth'
import { useUnread } from '@/composables/useUnread'

const { refresh: refreshUnread } = useUnread()

const route = useRoute()
const router = useRouter()
const conversation = ref(null)
const messages = ref([])
const text = ref('')
const sending = ref(false)
const listRef = ref(null)
const maxLen = MAX_MSG_LEN

function formatTime(ts) {
  return formatRelativeTime(ts)
}

function scrollBottom() {
  nextTick(() => {
    const el = listRef.value
    if (el) el.scrollTop = el.scrollHeight
  })
}

function isNearBottom() {
  const el = listRef.value
  if (!el) return true
  return el.scrollHeight - el.scrollTop - el.clientHeight < 100
}

async function refreshMessages(forceScroll = false) {
  const convId = route.params.id
  if (!convId || !conversation.value) return
  const prevLastId = messages.value[messages.value.length - 1]?.id
  const near = isNearBottom()
  const list = await getMessages(convId)
  const newLast = list[list.length - 1]
  const hasNew =
    list.length !== messages.value.length || newLast?.id !== prevLastId
  messages.value = list
  if (hasNew && (forceScroll || near || newLast?.isMine)) {
    scrollBottom()
  }
  await refreshUnread()
}

async function load() {
  if (!isLoggedIn()) {
    router.replace({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  conversation.value = await getConversationById(route.params.id)
  if (!conversation.value) return
  await refreshMessages(true)
}

function goRef() {
  if (conversation.value?.type === 'product') {
    router.push(`/product/${conversation.value.refId}`)
  }
}

async function send() {
  if (!text.value.trim() || sending.value) return
  sending.value = true
  try {
    await sendMessage(route.params.id, text.value)
    text.value = ''
    conversation.value = await getConversationById(route.params.id)
    await refreshMessages(true)
  } catch (e) {
    alert(e.message)
  } finally {
    sending.value = false
  }
}

usePolling(() => refreshMessages(), 3000)

watch(
  () => route.params.id,
  () => load()
)

onMounted(load)
</script>

<style scoped>
.chat-page {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg);
  padding-bottom: 0;
}

.chat-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.chat-header__info {
  flex: 1;
  min-width: 0;
}

.chat-header__name {
  font-weight: 600;
  font-size: 16px;
}

.chat-header__campus {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.chat-header__link {
  font-size: 13px;
  color: var(--color-primary);
  flex-shrink: 0;
}

.chat-ref {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 16px;
  background: var(--color-primary-light);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.chat-ref__cover {
  width: 44px;
  height: 44px;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--color-surface);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
}

.chat-ref__cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.chat-ref__title {
  flex: 1;
  font-size: 13px;
  font-weight: 500;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.chat-messages {
  flex: 1;
  overflow-y: auto;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.chat-messages__empty {
  text-align: center;
  color: var(--color-text-secondary);
  font-size: 14px;
  margin-top: 40px;
}

.chat-bubble {
  max-width: 78%;
  align-self: flex-start;
  background: var(--color-surface);
  padding: 10px 12px;
  border-radius: 12px 12px 12px 4px;
  box-shadow: var(--shadow-card);
}

.chat-bubble--mine {
  align-self: flex-end;
  background: var(--color-primary);
  color: #fff;
  border-radius: 12px 12px 4px 12px;
}

.chat-bubble--mine .chat-bubble__time {
  color: rgba(255, 255, 255, 0.75);
}

.chat-bubble__text {
  font-size: 15px;
  line-height: 1.5;
  word-break: break-word;
  white-space: pre-wrap;
}

.chat-bubble__time {
  display: block;
  font-size: 10px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  text-align: right;
}

.chat-compose {
  display: flex;
  gap: 8px;
  padding: 10px 16px calc(10px + var(--safe-bottom));
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  flex-shrink: 0;
}

.chat-compose__input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 15px;
  outline: none;
}

.chat-compose__input:focus {
  border-color: var(--color-primary);
}

.chat-compose .btn {
  flex-shrink: 0;
  padding: 10px 16px;
}

.chat-missing {
  text-align: center;
  padding: 48px 24px;
}
</style>
