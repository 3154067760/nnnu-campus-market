<template>
  <span v-if="count > 0" class="unread-badge" :class="{ 'unread-badge--dot': dot && count < 10 }">
    <template v-if="!dot || count >= 10">{{ display }}</template>
  </span>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  count: { type: Number, default: 0 },
  dot: { type: Boolean, default: false },
})

const display = computed(() => (props.count > 99 ? '99+' : String(props.count)))
</script>

<style scoped>
.unread-badge {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 5px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  color: #fff;
  background: #e5484d;
  border-radius: 999px;
  border: 2px solid var(--color-surface, #fff);
  box-sizing: content-box;
}

.unread-badge--dot {
  min-width: 10px;
  width: 10px;
  height: 10px;
  padding: 0;
  font-size: 0;
}
</style>
