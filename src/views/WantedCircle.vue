<template>
  <div class="page wanted-page">
    <header class="wanted-header">
      <div>
        <h1 class="wanted-header__title">求购圈</h1>
        <p class="wanted-header__desc">像朋友圈一样发布纯文字求购，卖家来看圈找需求</p>
      </div>
    </header>

    <div v-if="posts.length" class="wanted-feed">
      <WantedCard
        v-for="post in posts"
        :key="post.id"
        :post="post"
        @delete="onDelete"
        @contact="onContact"
        @toast="showToast"
      />
    </div>

    <div v-else class="wanted-empty">
      <div class="wanted-empty__icon">📝</div>
      <p>还没有求购动态</p>
      <p class="wanted-empty__hint">写下你想买什么，让同学帮你找</p>
    </div>

    <router-link to="/wanted/publish" class="fab" aria-label="发布求购">
      <span class="fab__icon">+</span>
      <span class="fab__text">发求购</span>
    </router-link>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import WantedCard from '@/components/WantedCard.vue'
import { getWantedPosts, deleteWantedPost } from '@/api/wanted'
import { startWantedConversation } from '@/api/message'
import { isLoggedIn } from '@/api/auth'

const router = useRouter()
const posts = ref([])
const toast = ref('')

async function refresh() {
  try {
    posts.value = await getWantedPosts()
  } catch (e) {
    posts.value = []
    showToast(e.message)
  }
}

function showToast(msg) {
  toast.value = msg
  setTimeout(() => {
    toast.value = ''
  }, 2200)
}

async function onDelete(id) {
  if (!confirm('确定删除这条求购吗？')) return
  try {
    await deleteWantedPost(id)
    await refresh()
    showToast('已删除')
  } catch (e) {
    showToast(e.message)
  }
}

async function onContact(post) {
  if (!isLoggedIn()) {
    router.push({ name: 'login', query: { redirect: '/wanted' } })
    return
  }
  try {
    const conv = await startWantedConversation(post)
    router.push(`/chat/${conv.id}`)
  } catch (e) {
    showToast(e.message)
  }
}

onMounted(refresh)
onActivated(refresh)
</script>

<style scoped>
.wanted-page {
  max-width: 480px;
  margin: 0 auto;
  padding: 16px 16px 88px;
}

.wanted-header {
  margin-bottom: 16px;
}

.wanted-header__title {
  font-size: 22px;
  font-weight: 700;
  color: var(--color-text);
}

.wanted-header__desc {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 4px;
  line-height: 1.5;
}

.wanted-feed {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.wanted-empty {
  text-align: center;
  padding: 48px 24px;
  color: var(--color-text-secondary);
}

.wanted-empty__icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.wanted-empty__hint {
  font-size: 13px;
  margin-top: 6px;
}

.fab {
  position: fixed;
  right: 20px;
  bottom: calc(var(--tab-bar-height) + var(--safe-bottom) + 20px);
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 12px 18px;
  background: var(--color-primary);
  color: #fff;
  border-radius: 999px;
  box-shadow: 0 4px 20px rgba(26, 127, 110, 0.4);
  font-size: 15px;
  font-weight: 600;
  z-index: 50;
  transition: transform 0.15s;
}

.fab:active {
  transform: scale(0.96);
}

.fab__icon {
  font-size: 20px;
  line-height: 1;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: calc(var(--tab-bar-height) + var(--safe-bottom) + 80px);
  transform: translateX(-50%);
  background: rgba(26, 29, 33, 0.88);
  color: #fff;
  padding: 10px 18px;
  border-radius: var(--radius-md);
  font-size: 14px;
  z-index: 200;
  max-width: 80%;
  text-align: center;
}
</style>
