<template>
  <div class="page page--full publish-page">
    <header class="publish-header">
      <button type="button" class="btn btn--text" @click="goBack">取消</button>
      <h1>发布求购</h1>
      <button
        type="button"
        class="btn btn--primary publish-submit"
        :disabled="!canSubmit || submitting"
        @click="submit"
      >
        {{ submitting ? '发布中' : '发布' }}
      </button>
    </header>

    <div class="publish-tip">
      <span class="publish-tip__icon">ℹ️</span>
      <span>求购圈仅支持<strong>纯文字</strong>，请勿发布图片、链接或联系方式，沟通请走站内私信。</span>
    </div>

    <div class="publish-editor">
      <textarea
        v-model="content"
        class="publish-textarea"
        placeholder="例如：求高等数学教材一本，成色不限，预算 20 左右，五合面交。"
        :maxlength="maxLength"
        rows="8"
        autofocus
      />
      <div class="publish-counter" :class="{ 'publish-counter--warn': content.length > maxLength * 0.9 }">
        {{ content.length }} / {{ maxLength }}
      </div>
    </div>

    <div class="publish-preview" v-if="content.trim()">
      <div class="publish-preview__label">预览</div>
      <div class="publish-preview__card">
        <div class="publish-preview__user">
          <div class="publish-preview__avatar">{{ avatarLetter }}</div>
          <span>{{ user.nickname }} · {{ user.campus }}</span>
        </div>
        <p class="publish-preview__text">{{ content.trim() }}</p>
      </div>
    </div>

    <p class="publish-note">发布时间将在发布后自动记录</p>
    <p v-if="error" class="publish-error">{{ error }}</p>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { getCurrentUserOrThrow } from '@/api/user'
import { createWantedPost, MAX_LENGTH } from '@/api/wanted'

const router = useRouter()
const user = getCurrentUserOrThrow()
const content = ref('')
const error = ref('')
const submitting = ref(false)
const maxLength = MAX_LENGTH

const avatarLetter = computed(() => (user.nickname || '?').charAt(0))
const canSubmit = computed(() => content.value.trim().length > 0 && content.value.trim().length <= maxLength)

function goBack() {
  router.back()
}

async function submit() {
  error.value = ''
  if (!canSubmit.value) return
  submitting.value = true
  try {
    await createWantedPost(content.value)
    router.replace('/wanted')
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.publish-page {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 24px;
}

.publish-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.publish-header h1 {
  font-size: 17px;
  font-weight: 600;
}

.publish-submit {
  padding: 8px 16px;
  font-size: 14px;
}

.publish-tip {
  display: flex;
  gap: 8px;
  margin: 12px 16px 0;
  padding: 12px;
  background: var(--color-primary-light);
  border-radius: var(--radius-md);
  font-size: 13px;
  line-height: 1.55;
  color: var(--color-primary-dark);
}

.publish-tip strong {
  color: var(--color-primary);
}

.publish-editor {
  margin: 16px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: var(--shadow-card);
}

.publish-textarea {
  width: 100%;
  border: none;
  outline: none;
  resize: none;
  font-size: 16px;
  line-height: 1.65;
  color: var(--color-text);
  min-height: 180px;
}

.publish-textarea::placeholder {
  color: #9ca3af;
}

.publish-counter {
  text-align: right;
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 8px;
}

.publish-counter--warn {
  color: #d97706;
}

.publish-preview {
  margin: 0 16px;
}

.publish-preview__label {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-bottom: 8px;
}

.publish-preview__card {
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 14px;
  box-shadow: var(--shadow-card);
}

.publish-preview__user {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-bottom: 10px;
}

.publish-preview__avatar {
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
}

.publish-preview__text {
  font-size: 15px;
  line-height: 1.6;
  white-space: pre-wrap;
  word-break: break-word;
}

.publish-note {
  margin: 12px 16px 0;
  font-size: 12px;
  color: var(--color-text-secondary);
  text-align: center;
}

.publish-error {
  margin: 12px 16px 0;
  color: var(--color-danger);
  font-size: 14px;
}
</style>
