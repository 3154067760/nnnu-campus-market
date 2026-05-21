<template>
  <article class="wanted-card">
    <header class="wanted-card__head">
      <div class="wanted-card__avatar" :style="avatarStyle">
        {{ avatarLetter }}
      </div>
      <div class="wanted-card__meta">
        <div class="wanted-card__name">{{ post.nickname }}</div>
        <div class="wanted-card__sub">
          <span class="wanted-card__campus">{{ post.campus }}</span>
          <span class="wanted-card__dot">·</span>
          <time>{{ timeText }}</time>
        </div>
      </div>
      <span v-if="isMine" class="wanted-card__tag">我的</span>
    </header>

    <p class="wanted-card__content">{{ post.content }}</p>

    <footer class="wanted-card__foot">
      <div class="wanted-card__left">
        <span class="wanted-card__badge">求购</span>
        <button type="button" class="wanted-card__comment-btn" @click="toggleComments">
          评论 {{ commentCount > 0 ? commentCount : '' }}
        </button>
      </div>
      <div class="wanted-card__actions">
        <button v-if="isMine" type="button" class="btn btn--danger" @click="$emit('delete', post.id)">
          删除
        </button>
        <button v-else type="button" class="btn btn--ghost wanted-card__contact" @click="$emit('contact', post)">
          联系 TA
        </button>
      </div>
    </footer>

    <section v-if="showComments" class="wanted-card__comments">
      <ProductComments
        compact
        title="评论"
        empty-text="暂无评论，有货的同学来回复吧"
        :comments="comments"
        :current-user-id="currentUser?.id || ''"
        @delete="onDeleteComment"
      />

      <div v-if="loggedIn" class="wanted-card__compose">
        <input
          v-model="commentText"
          type="text"
          class="wanted-card__input"
          placeholder="回复这条求购…"
          :maxlength="maxLen"
          @keyup.enter="submitComment"
        />
        <button
          type="button"
          class="btn btn--primary wanted-card__send"
          :disabled="!commentText.trim() || submitting"
          @click="submitComment"
        >
          发
        </button>
      </div>
      <router-link
        v-else
        :to="{ name: 'login', query: { redirect: '/wanted' } }"
        class="wanted-card__login-hint"
      >
        登录后发表评论
      </router-link>
    </section>
  </article>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { formatRelativeTime, getPublishedAt } from '@/utils/time'
import { getCurrentUser } from '@/api/user'
import { isLoggedIn } from '@/api/auth'
import ProductComments from '@/components/ProductComments.vue'
import {
  getWantedComments,
  createWantedComment,
  deleteWantedComment,
  MAX_LENGTH as maxLen,
} from '@/api/wantedComment'
import { markWantedCommentsRead } from '@/api/unread'
import { useUnread } from '@/composables/useUnread'

const { refresh: refreshUnread } = useUnread()

const props = defineProps({
  post: { type: Object, required: true },
})

const emit = defineEmits(['delete', 'contact', 'toast'])

const currentUser = getCurrentUser()
const loggedIn = computed(() => isLoggedIn())
const isMine = computed(() => currentUser && props.post.userId === currentUser.id)
const timeText = computed(() => formatRelativeTime(getPublishedAt(props.post)))
const avatarLetter = computed(() => (props.post.nickname || '?').charAt(0))
const avatarStyle = computed(() => {
  const colors = ['#1a7f6e', '#3b82f6', '#8b5cf6', '#f59e0b', '#ec4899']
  const idx = (props.post.nickname || '').charCodeAt(0) % colors.length
  return { background: colors[idx] }
})

const showComments = ref(false)
const comments = ref([])
const commentText = ref('')
const submitting = ref(false)
const commentCount = computed(() => comments.value.length)

async function loadComments() {
  try {
    comments.value = await getWantedComments(props.post.id)
  } catch {
    comments.value = []
  }
}

async function toggleComments() {
  showComments.value = !showComments.value
  if (showComments.value) {
    if (!comments.value.length) await loadComments()
    if (isMine.value) {
      await markWantedCommentsRead(props.post.id)
      await refreshUnread()
    }
  }
}

async function submitComment() {
  if (!commentText.value.trim() || submitting.value) return
  submitting.value = true
  try {
    await createWantedComment(props.post.id, commentText.value)
    commentText.value = ''
    await loadComments()
    emit('toast', '评论已发布')
  } catch (e) {
    emit('toast', e.message)
  } finally {
    submitting.value = false
  }
}

async function onDeleteComment(id) {
  if (!confirm('确定删除这条评论？')) return
  try {
    await deleteWantedComment(id)
    await loadComments()
  } catch (e) {
    emit('toast', e.message)
  }
}

watch(
  () => props.post.id,
  () => {
    showComments.value = false
    comments.value = []
    commentText.value = ''
  }
)
</script>

<style scoped>
.wanted-card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: var(--shadow-card);
}

.wanted-card__head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 12px;
}

.wanted-card__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 600;
  font-size: 16px;
  flex-shrink: 0;
}

.wanted-card__meta {
  flex: 1;
  min-width: 0;
}

.wanted-card__name {
  font-size: 15px;
  font-weight: 600;
}

.wanted-card__sub {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.wanted-card__dot {
  margin: 0 4px;
}

.wanted-card__tag {
  font-size: 11px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 2px 8px;
  border-radius: 999px;
}

.wanted-card__content {
  font-size: 15px;
  line-height: 1.65;
  white-space: pre-wrap;
  word-break: break-word;
  color: var(--color-text);
}

.wanted-card__foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--color-border);
  flex-wrap: wrap;
  gap: 8px;
}

.wanted-card__left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.wanted-card__badge {
  font-size: 11px;
  font-weight: 600;
  color: #b45309;
  background: #fef3c7;
  padding: 3px 10px;
  border-radius: 999px;
}

.wanted-card__comment-btn {
  font-size: 13px;
  color: var(--color-primary);
  font-weight: 500;
  padding: 4px 8px;
  border-radius: var(--radius-sm);
  background: var(--color-primary-light);
}

.wanted-card__contact {
  padding: 6px 14px;
  font-size: 13px;
}

.wanted-card__actions {
  display: flex;
  gap: 8px;
}

.wanted-card__comments {
  margin-top: 4px;
}

.wanted-card__comments :deep(.comments) {
  margin-top: 12px;
  padding-top: 12px;
}

.wanted-card__compose {
  display: flex;
  gap: 8px;
  margin-top: 12px;
}

.wanted-card__input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 14px;
  outline: none;
}

.wanted-card__input:focus {
  border-color: var(--color-primary);
}

.wanted-card__send {
  flex-shrink: 0;
  padding: 10px 16px;
  font-size: 14px;
}

.wanted-card__login-hint {
  display: block;
  margin-top: 12px;
  font-size: 13px;
  color: var(--color-primary);
  text-align: center;
}
</style>
