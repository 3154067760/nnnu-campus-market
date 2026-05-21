<template>
  <time class="publish-time" :class="{ 'publish-time--block': block }" :datetime="iso" :title="absolute">
    <template v-if="label">{{ label }}：</template>{{ relative }}
    <span v-if="showAbsolute && absolute" class="publish-time__absolute">{{ absolute }}</span>
  </time>
</template>

<script setup>
import { computed } from 'vue'
import { formatPublishTime } from '@/utils/time'

const props = defineProps({
  timestamp: { type: Number, default: 0 },
  label: { type: String, default: '' },
  showAbsolute: { type: Boolean, default: false },
  block: { type: Boolean, default: false },
})

const relative = computed(() => formatPublishTime(props.timestamp).relative)
const absolute = computed(() => formatPublishTime(props.timestamp).absolute)
const iso = computed(() => formatPublishTime(props.timestamp).iso)
</script>

<style scoped>
.publish-time {
  font-size: 12px;
  color: var(--color-text-secondary);
}

.publish-time--block {
  display: block;
  margin-top: 8px;
}

.publish-time__absolute {
  margin-left: 6px;
}

.publish-time__absolute::before {
  content: '（';
}

.publish-time__absolute::after {
  content: '）';
}
</style>
