<template>
  <div class="page market-page">
    <header class="market-header">
      <h1>二手市场</h1>
      <div class="market-search">
        <input
          v-model="keyword"
          type="search"
          placeholder="搜索商品"
          @input="refresh"
        />
      </div>
    </header>

    <section class="market-categories">
      <h2 class="section-label">分类浏览 <span class="required-tag">必选</span></h2>
      <CategoryTabs v-model="activeCategory" @update:modelValue="onCategoryChange" />
    </section>

    <div class="market-toolbar">
      <span class="market-count">共 {{ products.length }} 件</span>
      <select v-model="sort" class="market-sort" @change="refresh">
        <option value="newest">最新发布</option>
        <option value="price_asc">价格从低到高</option>
        <option value="price_desc">价格从高到低</option>
      </select>
    </div>

    <div v-if="products.length" class="product-grid">
      <ProductCard v-for="p in products" :key="p.id" :product="p" />
    </div>

    <div v-else class="market-empty">
      <p>{{ emptyHint }}</p>
      <router-link to="/product/publish" class="btn btn--primary">去发布</router-link>
    </div>

    <router-link to="/product/publish" class="fab" aria-label="发布商品">
      <span class="fab__icon">+</span>
      <span class="fab__text">卖闲置</span>
    </router-link>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onActivated, watch } from 'vue'
import { usePageRefresh } from '@/composables/usePageRefresh'
import { useRoute } from 'vue-router'
import CategoryTabs from '@/components/CategoryTabs.vue'
import ProductCard from '@/components/ProductCard.vue'
import { getProducts } from '@/api/product'

const route = useRoute()
const activeCategory = ref('all')
const keyword = ref('')
const sort = ref('newest')
const products = ref([])

const emptyHint = computed(() => {
  if (keyword.value.trim()) {
    return `未找到与「${keyword.value.trim()}」相关的商品，试试「高等数学」「耳机」等关键词`
  }
  if (activeCategory.value !== 'all') {
    return '该分类下暂无商品'
  }
  return '暂无商品，快来发布第一件吧'
})

async function refresh() {
  try {
    products.value = await getProducts({
      categoryId: activeCategory.value,
      keyword: keyword.value,
      sort: sort.value,
    })
  } catch {
    products.value = []
  }
}

function onCategoryChange() {
  refresh()
}

function syncFromQuery() {
  const cat = route.query.category
  if (cat && typeof cat === 'string') {
    activeCategory.value = cat
  }
}

watch(() => route.query.category, syncFromQuery)

onMounted(() => {
  syncFromQuery()
  refresh()
})

onActivated(() => {
  syncFromQuery()
  refresh()
})

usePageRefresh(refresh)
</script>

<style scoped>
.market-page {
  max-width: 480px;
  margin: 0 auto;
  padding: 16px 16px 88px;
}

.market-header h1 {
  font-size: 22px;
  font-weight: 700;
}

.market-search {
  margin-top: 12px;
}

.market-search input {
  width: 100%;
  padding: 10px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 15px;
  background: var(--color-surface);
  outline: none;
}

.market-search input:focus {
  border-color: var(--color-primary);
}

.market-categories {
  margin-top: 16px;
}

.section-label {
  font-size: 14px;
  font-weight: 600;
  margin-bottom: 8px;
  display: flex;
  align-items: center;
  gap: 6px;
}

.required-tag {
  font-size: 10px;
  font-weight: 500;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 2px 6px;
  border-radius: 4px;
}

.market-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 12px 0;
  font-size: 13px;
  color: var(--color-text-secondary);
}

.market-sort {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  padding: 6px 8px;
  font-size: 12px;
  background: var(--color-surface);
  color: var(--color-text);
}

.product-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 10px;
}

.market-empty {
  text-align: center;
  padding: 40px 20px;
  color: var(--color-text-secondary);
}

.market-empty .btn {
  margin-top: 16px;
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
}

.fab:active {
  transform: scale(0.96);
}

.fab__icon {
  font-size: 20px;
}
</style>
