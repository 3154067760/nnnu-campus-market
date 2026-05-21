<template>
  <router-link :to="`/product/${product.id}`" class="product-card">
    <div class="product-card__cover">
      <img v-if="coverSrc" :src="coverSrc" :alt="product.title" class="product-card__img" />
      <div v-else class="product-card__placeholder" :style="coverStyle">
        <span class="product-card__emoji">{{ categoryIcon }}</span>
      </div>
    </div>
    <div class="product-card__body">
      <span class="product-card__cat">{{ categoryName }}</span>
      <h3 class="product-card__title">{{ product.title }}</h3>
      <PublishTime class="product-card__time" :timestamp="publishedAt" />
      <div class="product-card__foot">
        <span class="product-card__price">¥{{ product.price }}</span>
        <span class="product-card__campus">{{ product.campus }}</span>
      </div>
    </div>
  </router-link>
</template>

<script setup>
import { computed } from 'vue'
import { getCategoryById } from '@/constants/categories'
import { getProductCover } from '@/utils/image'
import { getPublishedAt } from '@/utils/time'
import PublishTime from '@/components/PublishTime.vue'

const props = defineProps({
  product: { type: Object, required: true },
})

const cat = computed(() => getCategoryById(props.product.categoryId))
const categoryName = computed(() => cat.value?.name ?? '其他')
const categoryIcon = computed(() => cat.value?.icon ?? '📦')
const coverSrc = computed(() => getProductCover(props.product))
const publishedAt = computed(() => getPublishedAt(props.product))

const coverColors = ['#e8f5f2', '#dbeafe', '#fce7f3', '#fef3c7', '#ede9fe']
const coverStyle = computed(() => {
  const idx = (props.product.categoryId || '').length % coverColors.length
  return { background: coverColors[idx] }
})
</script>

<style scoped>
.product-card {
  display: block;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-card);
  transition: transform 0.15s;
}

.product-card:active {
  transform: scale(0.98);
}

.product-card__cover {
  aspect-ratio: 1;
  background: var(--color-bg);
}

.product-card__img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.product-card__placeholder {
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.product-card__emoji {
  font-size: 40px;
}

.product-card__body {
  padding: 10px 12px 12px;
}

.product-card__cat {
  font-size: 10px;
  color: var(--color-primary);
  background: var(--color-primary-light);
  padding: 2px 6px;
  border-radius: 4px;
  font-weight: 500;
}

.product-card__title {
  font-size: 14px;
  font-weight: 500;
  margin-top: 6px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.product-card__time {
  display: block;
  margin-top: 6px;
}

.product-card__foot {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-top: 4px;
}

.product-card__price {
  font-size: 16px;
  font-weight: 700;
  color: #e5484d;
}

.product-card__campus {
  font-size: 11px;
  color: var(--color-text-secondary);
}
</style>
