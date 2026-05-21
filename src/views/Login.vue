<template>
  <div class="page page--full auth-page">
    <header class="auth-header">
      <button type="button" class="btn btn--text" @click="goBack">‹ 返回</button>
    </header>

    <div class="auth-card">
      <h1 class="auth-title">登录</h1>
      <p class="auth-sub">使用注册邮箱登录南师闲转</p>

      <form class="auth-form" @submit.prevent="onSubmit">
        <label class="auth-field">
          <span>邮箱</span>
          <input v-model="form.email" type="email" autocomplete="email" placeholder="name@example.com" />
        </label>
        <label class="auth-field">
          <span>密码</span>
          <input
            v-model="form.password"
            type="password"
            autocomplete="current-password"
            placeholder="至少 6 位"
          />
        </label>
        <p v-if="error" class="auth-error">{{ error }}</p>
        <button type="submit" class="btn btn--primary auth-submit" :disabled="loading">
          {{ loading ? '登录中…' : '登录' }}
        </button>
      </form>

      <p class="auth-switch">
        还没有账号？
        <router-link :to="{ name: 'register', query: route.query }">邮箱注册</router-link>
      </p>
    </div>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { login } from '@/api/auth'
import { useUnread } from '@/composables/useUnread'

const { startPolling } = useUnread()

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const error = ref('')
const form = reactive({
  email: '',
  password: '',
})

function goBack() {
  router.back()
}

async function onSubmit() {
  error.value = ''
  loading.value = true
  try {
    await login(form)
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
