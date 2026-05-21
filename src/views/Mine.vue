<template>
  <div class="page mine-page">
    <template v-if="loggedIn && user">
      <header class="mine-profile">
        <div class="mine-profile__avatar">{{ avatarLetter }}</div>
        <div>
          <div class="mine-profile__name">{{ user.nickname }}</div>
          <div class="mine-profile__email">{{ user.email }}</div>
          <div class="mine-profile__campus">{{ user.campus }}</div>
        </div>
      </header>

      <router-link to="/messages" class="mine-entry">
        <span class="mine-entry__icon">✉️</span>
        <span class="mine-entry__text">我的私信</span>
        <UnreadBadge :count="unread.messages" />
        <span class="mine-entry__arrow">›</span>
      </router-link>

      <section class="mine-section">
        <div class="mine-section__head">
          <h2 class="mine-section__title">
            我的闲置
            <UnreadBadge :count="unread.productComments" />
          </h2>
          <router-link to="/product/publish" class="mine-link">+ 发布</router-link>
        </div>
        <div v-if="myProducts.length" class="mine-list">
          <div v-for="p in myProducts" :key="p.id" class="mine-product">
            <router-link :to="`/product/${p.id}`" class="mine-product__main">
              <span class="mine-product__cat">{{ getCatName(p.categoryId) }}</span>
              <p class="mine-product__title">{{ p.title }}</p>
              <span class="mine-product__price">¥{{ p.price }}</span>
              <PublishTime :timestamp="getPublishedAt(p)" label="发布" />
            </router-link>
            <div class="mine-product__aside">
              <UnreadBadge v-if="p.unreadCommentCount" :count="p.unreadCommentCount" />
              <span v-if="p.status === 'sold'" class="mine-product__sold">已售</span>
              <router-link :to="`/product/edit/${p.id}`" class="mine-product__edit">编辑</router-link>
            </div>
          </div>
        </div>
        <p v-else class="mine-empty">还没有发布过商品</p>
      </section>

      <section class="mine-section">
        <div class="mine-section__head">
          <h2 class="mine-section__title">
            我的求购
            <UnreadBadge :count="unread.wantedComments" />
          </h2>
          <router-link to="/wanted/publish" class="mine-link">+ 发布</router-link>
        </div>
        <div v-if="myPosts.length" class="mine-list">
          <div v-for="post in myPosts" :key="post.id" class="mine-item">
            <p class="mine-item__text">{{ post.content }}</p>
            <div class="mine-item__meta">
              <PublishTime :timestamp="getPublishedAt(post)" />
              <button type="button" class="btn btn--danger" @click="removeWanted(post.id)">删除</button>
            </div>
          </div>
        </div>
        <p v-else class="mine-empty">还没有发布过求购</p>
      </section>

      <button type="button" class="btn btn--ghost mine-logout" @click="onLogout">退出登录</button>
    </template>

    <template v-else>
      <div class="mine-guest">
        <div class="mine-guest__icon">👤</div>
        <h2>登录后使用完整功能</h2>
        <p>发布闲置、求购、留言评论需要登录账号</p>
        <router-link to="/login" class="btn btn--primary mine-guest__btn">邮箱登录</router-link>
        <router-link to="/register" class="btn btn--ghost mine-guest__btn">邮箱注册</router-link>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import { getCurrentUser } from '@/api/user'
import { logout, isLoggedIn, fetchMe } from '@/api/auth'
import { getMyWantedPosts, deleteWantedPost } from '@/api/wanted'
import { getMyProducts } from '@/api/product'
import { getCategoryName } from '@/constants/categories'
import { getPublishedAt } from '@/utils/time'
import PublishTime from '@/components/PublishTime.vue'
import UnreadBadge from '@/components/UnreadBadge.vue'
import { useUnread } from '@/composables/useUnread'

const { unread, refresh: refreshUnread, stopPolling } = useUnread()

const router = useRouter()
const user = ref(getCurrentUser())
const loggedIn = computed(() => isLoggedIn() && !!user.value)
const myPosts = ref([])
const myProducts = ref([])
const avatarLetter = computed(() => (user.value?.nickname || '?').charAt(0))

function getCatName(id) {
  return getCategoryName(id)
}

async function refresh() {
  if (isLoggedIn()) {
    await fetchMe().catch(() => {})
  }
  user.value = getCurrentUser()
  if (!user.value) {
    myPosts.value = []
    myProducts.value = []
    return
  }
  try {
    myPosts.value = await getMyWantedPosts()
    myProducts.value = await getMyProducts()
    await refreshUnread()
  } catch {
    myPosts.value = []
    myProducts.value = []
  }
}

function removeWanted(id) {
  if (!confirm('确定删除？')) return
  try {
    deleteWantedPost(id)
    refresh()
  } catch (e) {
    alert(e.message)
  }
}

function onLogout() {
  logout()
  stopPolling()
  refreshUnread()
  user.value = null
  router.push('/login')
}

onMounted(refresh)
onActivated(refresh)
</script>

<style scoped>
.mine-page {
  max-width: 480px;
  margin: 0 auto;
  padding: 16px;
}

.mine-profile {
  display: flex;
  align-items: center;
  gap: 12px;
  background: var(--color-surface);
  padding: 20px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  margin-bottom: 16px;
}

.mine-profile__avatar {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 22px;
  font-weight: 600;
}

.mine-profile__name {
  font-size: 18px;
  font-weight: 600;
}

.mine-profile__email {
  font-size: 13px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.mine-profile__campus {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.mine-entry {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
  margin-bottom: 16px;
}

.mine-entry__icon {
  font-size: 22px;
}

.mine-entry__text {
  flex: 1;
  font-size: 15px;
  font-weight: 600;
}

.mine-entry__arrow {
  margin-left: auto;
  color: var(--color-primary);
  font-size: 20px;
}

.mine-section__title {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.mine-product__aside {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.mine-guest {
  text-align: center;
  padding: 48px 24px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.mine-guest__icon {
  font-size: 56px;
  margin-bottom: 16px;
}

.mine-guest h2 {
  font-size: 18px;
}

.mine-guest p {
  font-size: 14px;
  color: var(--color-text-secondary);
  margin-top: 8px;
  line-height: 1.5;
}

.mine-guest__btn {
  display: block;
  width: 100%;
  margin-top: 12px;
}

.mine-section {
  margin-bottom: 20px;
}

.mine-section__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.mine-section h2 {
  font-size: 15px;
}

.mine-link {
  font-size: 13px;
  color: var(--color-primary);
}

.mine-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.mine-product {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  background: var(--color-surface);
  padding: 14px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}

.mine-product__main {
  flex: 1;
  min-width: 0;
  color: inherit;
  text-decoration: none;
}

.mine-product__edit {
  font-size: 12px;
  color: var(--color-primary);
  text-decoration: none;
  padding: 4px 10px;
  border: 1px solid var(--color-primary);
  border-radius: 999px;
}

.mine-product__cat {
  font-size: 10px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 2px 6px;
  border-radius: 4px;
}

.mine-product__title {
  font-size: 14px;
  margin-top: 6px;
  font-weight: 500;
}

.mine-product__price {
  font-size: 15px;
  font-weight: 700;
  color: #e5484d;
  margin-top: 4px;
  display: block;
}

.mine-product__sold {
  font-size: 12px;
  color: var(--color-text-secondary);
  background: var(--color-bg);
  padding: 4px 10px;
  border-radius: 999px;
}

.mine-item {
  background: var(--color-surface);
  padding: 14px;
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
}

.mine-item__text {
  font-size: 14px;
  line-height: 1.55;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.mine-item__meta {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.mine-empty {
  color: var(--color-text-secondary);
  font-size: 14px;
}

.mine-logout {
  width: 100%;
  padding: 12px;
}
</style>
