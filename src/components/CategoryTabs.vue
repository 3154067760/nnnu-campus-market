<template>
  <div class="category-tabs">
    <button
      type="button"
      class="category-tab"
      :class="{ 'category-tab--active': modelValue === 'all' }"
      @click="$emit('update:modelValue', 'all')"
    >
      <span class="category-tab__icon">全部</span>
      <span class="category-tab__name">全部</span>
    </button>
    <button
      v-for="cat in categories"
      :key="cat.id"
      type="button"
      class="category-tab"
      :class="{ 'category-tab--active': modelValue === cat.id }"
      @click="$emit('update:modelValue', cat.id)"
    >
      <span class="category-tab__icon">{{ cat.icon }}</span>
      <span class="category-tab__name">{{ cat.name }}</span>
    </button>
  </div>
</template>

<script setup>
import { CATEGORIES } from '@/constants/categories'

defineProps({
  modelValue: { type: String, default: 'all' },
})

defineEmits(['update:modelValue'])

const categories = CATEGORIES
</script>

<style scoped>
.category-tabs {
  display: flex;
  gap: 8px;
  overflow-x: auto;
  padding: 4px 0 8px;
  scrollbar-width: none;
  -webkit-overflow-scrolling: touch;
}

.category-tabs::-webkit-scrollbar {
  display: none;
}

.category-tab {
  flex-shrink: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  min-width: 64px;
  padding: 8px 10px;
  border-radius: var(--radius-md);
  background: var(--color-surface);
  border: 1.5px solid transparent;
  transition: border-color 0.2s, background 0.2s;
}

.category-tab--active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
}

.category-tab__icon {
  font-size: 22px;
  line-height: 1;
}

.category-tab--active .category-tab__name {
  color: var(--color-primary);
  font-weight: 600;
}

.category-tab__name {
  font-size: 11px;
  color: var(--color-text-secondary);
  white-space: nowrap;
}
</style>
