<template>
  <div class="page home-page">
    <header class="home-hero">
      <h1>南师闲转</h1>
      <p>南宁师范大学 · 校园二手</p>
    </header>

    <section class="home-block">
      <div class="home-block__head">
        <h2>商品分类</h2>
        <router-link to="/market" class="home-link">全部 ›</router-link>
      </div>
      <CategoryGrid />
    </section>

    <section class="home-block">
      <div class="home-block__head">
        <h2>最新闲置</h2>
        <router-link to="/market" class="home-link">逛市场 ›</router-link>
      </div>
      <div v-if="latest.length" class="home-products">
        <ProductCard v-for="p in latest" :key="p.id" :product="p" />
      </div>
      <p v-else class="home-empty">暂无商品，快来发布第一件吧</p>
    </section>

    <router-link to="/wanted" class="shortcut-card shortcut-card--wanted">
      <div class="shortcut-card__icon">💬</div>
      <div>
        <div class="shortcut-card__title">求购圈</div>
        <div class="shortcut-card__desc">纯文字发需求</div>
      </div>
      <span class="shortcut-card__arrow">›</span>
    </router-link>
  </div>
</template>

<script setup>
import { ref, onMounted, onActivated } from 'vue'
import { usePageRefresh } from '@/composables/usePageRefresh'
import CategoryGrid from '@/components/CategoryGrid.vue'
import ProductCard from '@/components/ProductCard.vue'
import { getProducts } from '@/api/product'

const latest = ref([])

async function refresh() {
  try {
    const list = await getProducts({ sort: 'newest' })
    latest.value = list.slice(0, 4)
  } catch {
    latest.value = []
  }
}

onMounted(refresh)
onActivated(refresh)
usePageRefresh(refresh)
</script>

<style scoped>
.home-page {
  max-width: 480px;
  margin: 0 auto;
  padding: 20px 16px;
}

.home-hero {
  background: linear-gradient(135deg, var(--color-primary) 0%, #2d9a88 100%);
  color: #fff;
  border-radius: var(--radius-lg);
  padding: 28px 20px;
  margin-bottom: 20px;
}

.home-hero h1 {
  font-size: 24px;
  font-weight: 700;
}

.home-hero p {
  font-size: 14px;
  opacity: 0.9;
  margin-top: 6px;
}

.home-block {
  margin-bottom: 20px;
}

.home-block__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.home-block__head h2 {
  font-size: 16px;
  font-weight: 600;
}

.home-link {
  font-size: 13px;
  color: var(--color-primary);
}

.home-products {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.home-empty {
  font-size: 14px;
  color: var(--color-text-secondary);
  text-align: center;
  padding: 24px;
}

.shortcut-card {
  display: flex;
  align-items: center;
  gap: 14px;
  background: var(--color-surface);
  padding: 16px;
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-card);
}

.shortcut-card--wanted:active {
  transform: scale(0.99);
}

.shortcut-card__icon {
  font-size: 28px;
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-primary-light);
  border-radius: var(--radius-md);
}

.shortcut-card__title {
  font-size: 16px;
  font-weight: 600;
}

.shortcut-card__desc {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 2px;
}

.shortcut-card__arrow {
  margin-left: auto;
  font-size: 22px;
  color: var(--color-primary);
}
</style>
