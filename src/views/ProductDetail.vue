<template>
  <div v-if="loading" class="page detail-missing">
    <p>加载中…</p>
  </div>
  <div v-else-if="product" class="page page--full detail-page">
    <header class="detail-nav">
      <button type="button" class="btn btn--text" @click="router.back()">‹ 返回</button>
    </header>

    <div class="detail-gallery">
      <div
        v-if="productImages.length"
        ref="galleryRef"
        class="detail-gallery__scroll"
        @scroll="onGalleryScroll"
      >
        <img
          v-for="(src, i) in productImages"
          :key="i"
          :src="src"
          :alt="`${product.title} ${i + 1}`"
          class="detail-gallery__img"
        />
      </div>
      <div v-else class="detail-gallery__placeholder" :style="coverStyle">
        <span class="detail-gallery__emoji">{{ categoryIcon }}</span>
      </div>
      <div v-if="productImages.length > 1" class="detail-gallery__dots">
        <span
          v-for="(_, i) in productImages"
          :key="i"
          class="detail-gallery__dot"
          :class="{ 'detail-gallery__dot--active': activeImage === i }"
        />
      </div>
      <span v-if="productImages.length > 1" class="detail-gallery__counter">
        {{ activeImage + 1 }} / {{ productImages.length }}
      </span>
    </div>

    <div class="detail-main">
      <div class="detail-tags">
        <span class="detail-tag detail-tag--cat">{{ categoryName }}</span>
        <span class="detail-tag">{{ product.condition }}</span>
        <span class="detail-tag">{{ product.campus }}</span>
      </div>
      <h1 class="detail-title">{{ product.title }}</h1>
      <p class="detail-price">¥{{ product.price }}</p>
      <p v-if="product.description" class="detail-desc">{{ product.description }}</p>
      <PublishTime
        class="detail-published"
        :timestamp="publishedAt"
        label="发布时间"
        show-absolute
        block
      />
      <div class="detail-seller">
        <div class="detail-seller__avatar">{{ sellerLetter }}</div>
        <div>
          <div class="detail-seller__name">{{ product.nickname }}</div>
          <div class="detail-seller__campus">{{ product.campus }}</div>
        </div>
      </div>

      <ProductComments
        :comments="comments"
        :current-user-id="user?.id || ''"
        @delete="onDeleteComment"
      />
    </div>

    <div v-if="loggedIn" class="detail-compose">
      <input
        v-model="commentText"
        type="text"
        class="detail-compose__input"
        :placeholder="`说点什么…（${commentMax}字内）`"
        :maxlength="commentMax"
        @keyup.enter="submitComment"
      />
      <button
        type="button"
        class="btn btn--primary detail-compose__btn"
        :disabled="!commentText.trim() || submitting"
        @click="submitComment"
      >
        发表
      </button>
    </div>
    <div v-else class="detail-compose detail-compose--guest">
      <router-link
        :to="{ name: 'login', query: { redirect: route.fullPath } }"
        class="btn btn--primary detail-compose__login"
      >
        登录后发表评论
      </router-link>
    </div>

    <footer class="detail-footer">
      <button type="button" class="btn btn--primary detail-footer__btn" @click="onContact">
        联系卖家
      </button>
      <template v-if="isMine">
        <router-link
          :to="`/product/edit/${product.id}`"
          class="btn btn--ghost detail-footer__btn"
        >
          编辑
        </router-link>
        <button
          v-if="product.status !== 'sold'"
          type="button"
          class="btn btn--ghost"
          @click="onMarkSold"
        >
          标记已售
        </button>
        <button type="button" class="btn btn--danger" @click="onDelete">删除</button>
      </template>
    </footer>

    <div v-if="toast" class="toast">{{ toast }}</div>
  </div>
  <div v-else class="page detail-missing">
    <p>{{ loadError || '商品不存在或已下架' }}</p>
    <p v-if="loadError" class="detail-missing__hint">请确认已运行 npm run server，且两个账号都通过同一地址访问（电脑 IP:5173）</p>
    <button type="button" class="btn btn--primary" @click="router.push('/market')">回市场</button>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getProductById, markProductSold, deleteProduct } from '@/api/product'
import {
  getCommentsByProductId,
  createComment,
  deleteComment,
  MAX_LENGTH as commentMax,
} from '@/api/comment'
import { getCurrentUser } from '@/api/user'
import { isLoggedIn } from '@/api/auth'
import { getCategoryById } from '@/constants/categories'
import { getPublishedAt } from '@/utils/time'
import { getProductImages } from '@/utils/image'
import PublishTime from '@/components/PublishTime.vue'
import ProductComments from '@/components/ProductComments.vue'
import { startProductConversation } from '@/api/message'
import { markProductCommentsRead } from '@/api/unread'
import { useUnread } from '@/composables/useUnread'

const { refresh: refreshUnread } = useUnread()

const route = useRoute()
const router = useRouter()
const product = ref(null)
const galleryRef = ref(null)
const activeImage = ref(0)
const comments = ref([])
const commentText = ref('')
const submitting = ref(false)
const toast = ref('')
const loadError = ref('')
const loading = ref(true)
let loadSeq = 0

const user = ref(getCurrentUser())
const loggedIn = computed(() => isLoggedIn())
const isMine = computed(() => loggedIn.value && product.value?.userId === user.value?.id)
const cat = computed(() => (product.value ? getCategoryById(product.value.categoryId) : null))
const categoryName = computed(() => cat.value?.name ?? '未分类')
const categoryIcon = computed(() => cat.value?.icon ?? '📦')
const sellerLetter = computed(() => (product.value?.nickname || '?').charAt(0))
const publishedAt = computed(() => getPublishedAt(product.value))

const productImages = computed(() => getProductImages(product.value))

const coverColors = ['#e8f5f2', '#dbeafe', '#fce7f3']
const coverStyle = computed(() => ({
  background: coverColors[(product.value?.categoryId?.length ?? 0) % coverColors.length],
}))

function onGalleryScroll() {
  const el = galleryRef.value
  if (!el || !el.clientWidth) return
  activeImage.value = Math.round(el.scrollLeft / el.clientWidth)
}

async function loadComments() {
  if (product.value) {
    try {
      comments.value = await getCommentsByProductId(product.value.id)
    } catch {
      comments.value = []
    }
  }
}

function showToast(msg) {
  toast.value = msg
  setTimeout(() => { toast.value = '' }, 2200)
}

async function submitComment() {
  if (!commentText.value.trim() || submitting.value) return
  submitting.value = true
  try {
    await createComment(product.value.id, commentText.value)
    commentText.value = ''
    await loadComments()
    showToast('评论已发布')
  } catch (e) {
    showToast(e.message)
  } finally {
    submitting.value = false
  }
}

async function onDeleteComment(id) {
  if (!confirm('确定删除这条评论？')) return
  try {
    await deleteComment(id)
    await loadComments()
  } catch (e) {
    showToast(e.message)
  }
}

async function onContact() {
  if (!loggedIn.value) {
    router.push({ name: 'login', query: { redirect: route.fullPath } })
    return
  }
  if (isMine.value) {
    showToast('这是你自己发布的商品')
    return
  }
  try {
    const conv = await startProductConversation(product.value)
    router.push(`/chat/${conv.id}`)
  } catch (e) {
    showToast(e.message)
  }
}

async function onMarkSold() {
  try {
    await markProductSold(product.value.id)
    product.value = await getProductById(product.value.id)
    showToast('已标记为售出')
  } catch (e) {
    showToast(e.message)
  }
}

async function onDelete() {
  if (!confirm('确定删除该商品？')) return
  try {
    await deleteProduct(product.value.id)
    router.replace('/mine')
  } catch (e) {
    showToast(e.message)
  }
}

async function loadProduct() {
  const seq = ++loadSeq
  loading.value = true
  loadError.value = ''
  product.value = null

  const rawId = route.params.id
  const pid = (Array.isArray(rawId) ? rawId[0] : rawId) || ''
  const id = String(pid).trim()
  if (!id || id === 'undefined') {
    loading.value = false
    loadError.value = '无效的商品链接'
    return
  }

  try {
    const data = await getProductById(id)
    if (seq !== loadSeq) return
    if (!data) {
      loadError.value = '商品不存在或已下架'
      return
    }
    product.value = data
    await loadComments()
    if (seq !== loadSeq) return
    if (loggedIn.value && product.value?.userId === user.value?.id) {
      try {
        await markProductCommentsRead(product.value.id)
        await refreshUnread()
      } catch {
        /* 已读标记失败不影响详情展示 */
      }
    }
  } catch (e) {
    if (seq !== loadSeq) return
    loadError.value = e.message || '加载失败'
  } finally {
    if (seq === loadSeq) loading.value = false
  }
}

onMounted(loadProduct)
watch(() => route.params.id, loadProduct)
onUnmounted(() => {
  loadSeq++
})
</script>

<style scoped>
.detail-page {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: calc(130px + var(--safe-bottom));
}

.detail-nav {
  padding: 12px 16px;
  background: var(--color-surface);
}

.detail-gallery {
  position: relative;
  background: #000;
}

.detail-gallery__scroll {
  display: flex;
  overflow-x: auto;
  scroll-snap-type: x mandatory;
  scrollbar-width: none;
  aspect-ratio: 4/3;
}

.detail-gallery__scroll::-webkit-scrollbar {
  display: none;
}

.detail-gallery__img {
  flex: 0 0 100%;
  width: 100%;
  height: 100%;
  object-fit: contain;
  scroll-snap-align: start;
  background: #111;
}

.detail-gallery__placeholder {
  aspect-ratio: 4/3;
  display: flex;
  align-items: center;
  justify-content: center;
}

.detail-gallery__emoji {
  font-size: 72px;
}

.detail-gallery__dots {
  position: absolute;
  bottom: 12px;
  left: 0;
  right: 0;
  display: flex;
  justify-content: center;
  gap: 6px;
}

.detail-gallery__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.45);
}

.detail-gallery__dot--active {
  background: #fff;
  width: 16px;
  border-radius: 3px;
}

.detail-gallery__counter {
  position: absolute;
  top: 12px;
  right: 12px;
  font-size: 12px;
  color: #fff;
  background: rgba(0, 0, 0, 0.45);
  padding: 4px 8px;
  border-radius: 999px;
}

.detail-main {
  background: var(--color-surface);
  margin-top: -12px;
  border-radius: var(--radius-lg) var(--radius-lg) 0 0;
  padding: 20px 16px 24px;
}

.detail-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.detail-tag {
  font-size: 11px;
  padding: 3px 8px;
  border-radius: 4px;
  background: var(--color-bg);
  color: var(--color-text-secondary);
}

.detail-tag--cat {
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 600;
}

.detail-title {
  font-size: 20px;
  font-weight: 700;
  margin-top: 12px;
  line-height: 1.4;
}

.detail-price {
  font-size: 28px;
  font-weight: 700;
  color: #e5484d;
  margin-top: 8px;
}

.detail-desc {
  font-size: 15px;
  line-height: 1.65;
  color: var(--color-text-secondary);
  margin-top: 16px;
}

.detail-published {
  font-size: 13px;
}

.detail-seller {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
}

.detail-seller__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: var(--color-primary);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.detail-seller__name {
  font-weight: 600;
}

.detail-seller__campus {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.detail-compose {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(56px + var(--safe-bottom));
  max-width: 480px;
  margin: 0 auto;
  display: flex;
  gap: 8px;
  padding: 10px 16px;
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  z-index: 40;
}

.detail-compose__input {
  flex: 1;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 15px;
  outline: none;
}

.detail-compose__input:focus {
  border-color: var(--color-primary);
}

.detail-compose__btn {
  flex-shrink: 0;
  padding: 10px 16px;
  font-size: 14px;
}

.detail-compose--guest {
  justify-content: center;
}

.detail-compose__login {
  width: 100%;
  text-align: center;
  padding: 12px;
}

.detail-footer {
  position: fixed;
  left: 0;
  right: 0;
  bottom: 0;
  max-width: 480px;
  margin: 0 auto;
  padding: 10px 16px calc(10px + var(--safe-bottom));
  background: var(--color-surface);
  border-top: 1px solid var(--color-border);
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  z-index: 50;
}

.detail-footer__btn {
  flex: 1;
  min-width: 120px;
}

.detail-missing {
  text-align: center;
  padding: 48px 24px;
}

.detail-missing__hint {
  margin-top: 12px;
  font-size: 13px;
  color: var(--color-text-secondary);
  line-height: 1.5;
}

.toast {
  position: fixed;
  left: 50%;
  bottom: calc(120px + var(--safe-bottom));
  transform: translateX(-50%);
  background: rgba(26, 29, 33, 0.88);
  color: #fff;
  padding: 10px 18px;
  border-radius: var(--radius-md);
  font-size: 14px;
  z-index: 200;
}
</style>
