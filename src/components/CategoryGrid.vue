<template>
  <div class="category-grid">
    <router-link
      v-for="cat in categories"
      :key="cat.id"
      :to="`/market?category=${cat.id}`"
      class="category-grid__item"
    >
      <span class="category-grid__icon">{{ cat.icon }}</span>
      <span class="category-grid__name">{{ cat.name }}</span>
    </router-link>
  </div>
</template>

<script setup>
import { CATEGORIES } from '@/constants/categories'

const categories = CATEGORIES
</script>

<style scoped>
.category-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 12px 8px;
}

.category-grid__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 10px 4px;
  background: var(--color-surface);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-card);
  transition: transform 0.15s;
}

.category-grid__item:active {
  transform: scale(0.96);
}

.category-grid__icon {
  font-size: 26px;
  line-height: 1;
}

.category-grid__name {
  font-size: 11px;
  color: var(--color-text);
  text-align: center;
  line-height: 1.2;
}
</style>
