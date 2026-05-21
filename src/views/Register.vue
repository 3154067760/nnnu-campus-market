<template>
  <div class="page page--full auth-page">
    <header class="auth-header">
      <button type="button" class="btn btn--text" @click="goBack">‹ 返回</button>
    </header>

    <div class="auth-card">
      <h1 class="auth-title">邮箱注册</h1>
      <p class="auth-sub">注册后即可发布闲置、求购与评论</p>

      <form class="auth-form" @submit.prevent="onSubmit">
        <label class="auth-field">
          <span>邮箱 <em>*</em></span>
          <input v-model="form.email" type="email" autocomplete="email" placeholder="建议使用学校邮箱" />
        </label>
        <label class="auth-field">
          <span>昵称 <em>*</em></span>
          <input v-model="form.nickname" type="text" maxlength="20" placeholder="同学如何称呼你" />
        </label>
        <label class="auth-field">
          <span>校区</span>
          <select v-model="form.campus">
            <option value="五合校区">五合校区</option>
            <option value="明秀校区">明秀校区</option>
            <option value="长岗校区">长岗校区</option>
          </select>
        </label>
        <label class="auth-field">
          <span>密码 <em>*</em></span>
          <input
            v-model="form.password"
            type="password"
            autocomplete="new-password"
            placeholder="至少 6 位"
          />
        </label>
        <label class="auth-field">
          <span>确认密码 <em>*</em></span>
          <input
            v-model="form.confirmPassword"
            type="password"
            autocomplete="new-password"
            placeholder="再次输入密码"
          />
        </label>
        <p v-if="error" class="auth-error">{{ error }}</p>
        <button type="submit" class="btn btn--primary auth-submit" :disabled="loading">
          {{ loading ? '注册中…' : '注册并登录' }}
        </button>
      </form>

      <p class="auth-switch">
        已有账号？
        <router-link :to="{ name: 'login', query: route.query }">去登录</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { register } from '@/api/auth'
import { useUnread } from '@/composables/useUnread'

const { startPolling } = useUnread()

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const error = ref('')
const form = reactive({
  email: '',
  nickname: '',
  campus: '五合校区',
  password: '',
  confirmPassword: '',
})

function goBack() {
  router.back()
}

async function onSubmit() {
  error.value = ''
  loading.value = true
  try {
    await register(form)
    startPolling()
    const redirect = route.query.redirect
    router.replace(typeof redirect === 'string' ? redirect : '/mine')
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
@import '@/styles/auth.css';
</style>
