<template>
  <div class="img-uploader">
    <div class="img-uploader__grid">
      <div v-for="(src, index) in modelValue" :key="index" class="img-uploader__item">
        <img :src="src" alt="商品图" />
        <button type="button" class="img-uploader__remove" aria-label="删除" @click="remove(index)">
          ×
        </button>
      </div>
      <button
        v-if="modelValue.length < max"
        type="button"
        class="img-uploader__add"
        :disabled="processing"
        @click="triggerPick"
      >
        <span class="img-uploader__plus">+</span>
        <span class="img-uploader__label">{{ processing ? '处理中' : '添加图片' }}</span>
      </button>
    </div>
    <input
      ref="fileRef"
      type="file"
      accept="image/*"
      class="img-uploader__input"
      @change="onFileChange"
    />
    <p class="img-uploader__hint">最多 {{ max }} 张，支持 JPG/PNG，单张 ≤ 8MB</p>
    <p v-if="localError" class="img-uploader__error">{{ localError }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { compressImageFile } from '@/utils/image'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  max: { type: Number, default: 3 },
})

const emit = defineEmits(['update:modelValue'])

const fileRef = ref(null)
const processing = ref(false)
const localError = ref('')

function triggerPick() {
  localError.value = ''
  fileRef.value?.click()
}

function remove(index) {
  const next = [...props.modelValue]
  next.splice(index, 1)
  emit('update:modelValue', next)
}

async function onFileChange(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (!file) return

  if (props.modelValue.length >= props.max) {
    localError.value = `最多上传 ${props.max} 张图片`
    return
  }

  processing.value = true
  localError.value = ''
  try {
    const dataUrl = await compressImageFile(file)
    emit('update:modelValue', [...props.modelValue, dataUrl])
  } catch (err) {
    localError.value = err.message
  } finally {
    processing.value = false
  }
}
</script>

<style scoped>
.img-uploader__grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
}

.img-uploader__item {
  position: relative;
  aspect-ratio: 1;
  border-radius: var(--radius-md);
  overflow: hidden;
  background: var(--color-bg);
}

.img-uploader__item img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.img-uploader__remove {
  position: absolute;
  top: 4px;
  right: 4px;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  background: rgba(0, 0, 0, 0.55);
  color: #fff;
  font-size: 16px;
  line-height: 1;
  display: flex;
  align-items: center;
  justify-content: center;
}

.img-uploader__add {
  aspect-ratio: 1;
  border: 1.5px dashed var(--color-border);
  border-radius: var(--radius-md);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  color: var(--color-text-secondary);
  background: var(--color-bg);
}

.img-uploader__add:disabled {
  opacity: 0.6;
}

.img-uploader__plus {
  font-size: 28px;
  color: var(--color-primary);
  line-height: 1;
}

.img-uploader__label {
  font-size: 11px;
}

.img-uploader__input {
  display: none;
}

.img-uploader__hint {
  margin-top: 8px;
  font-size: 12px;
  color: var(--color-text-secondary);
}

.img-uploader__error {
  margin-top: 6px;
  font-size: 12px;
  color: var(--color-danger);
}
</style>
