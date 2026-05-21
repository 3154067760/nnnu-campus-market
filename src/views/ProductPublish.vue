<template>
  <div class="page page--full publish-page">
    <header class="publish-header">
      <button type="button" class="btn btn--text" @click="router.back()">取消</button>
      <h1>{{ isEdit ? '编辑商品' : '发布闲置' }}</h1>
      <button
        type="button"
        class="btn btn--primary publish-submit"
        :disabled="!canSubmit || submitting || loading"
        @click="submit"
      >
        {{ submitting ? '保存中' : isEdit ? '保存' : '发布' }}
      </button>
    </header>

    <p v-if="loading" class="publish-loading">加载商品信息…</p>

    <template v-else>
      <section class="publish-section publish-section--required">
        <h2>商品图片 <span class="required">*</span></h2>
        <p class="publish-hint">至少 1 张，最多 3 张，首张为封面</p>
        <ImageUploader v-model="form.images" :max="maxImages" />
        <p v-if="touched && !form.images.length" class="field-error">请上传商品图片</p>
      </section>

      <section class="publish-section publish-section--required">
        <h2>商品分类 <span class="required">*</span></h2>
        <p class="publish-hint">发布前必须选择分类，便于同学按类浏览</p>
        <div class="category-picker">
          <button
            v-for="cat in categories"
            :key="cat.id"
            type="button"
            class="category-picker__item"
            :class="{ 'category-picker__item--active': form.categoryId === cat.id }"
            @click="form.categoryId = cat.id"
          >
            <span class="category-picker__icon">{{ cat.icon }}</span>
            <span>{{ cat.name }}</span>
          </button>
        </div>
        <p v-if="touched && !form.categoryId" class="field-error">请选择分类</p>
      </section>

      <section class="publish-section">
        <label class="field-label">商品标题 <span class="required">*</span></label>
        <input v-model="form.title" type="text" maxlength="60" placeholder="简要描述商品，如：高等数学教材" />
      </section>

      <section class="publish-section">
        <label class="field-label">价格（元） <span class="required">*</span></label>
        <input v-model.number="form.price" type="number" min="0" step="0.01" placeholder="0" />
      </section>

      <section class="publish-section">
        <label class="field-label">成色</label>
        <select v-model="form.condition">
          <option value="全新">全新</option>
          <option value="九成新">九成新</option>
          <option value="八成新">八成新</option>
          <option value="七成新">七成新</option>
          <option value="有使用痕迹">有使用痕迹</option>
        </select>
      </section>

      <section class="publish-section">
        <label class="field-label">校区</label>
        <select v-model="form.campus">
          <option value="五合校区">五合校区</option>
          <option value="明秀校区">明秀校区</option>
          <option value="长岗校区">长岗校区</option>
        </select>
      </section>

      <section class="publish-section">
        <label class="field-label">详细描述</label>
        <textarea
          v-model="form.description"
          rows="4"
          maxlength="500"
          placeholder="补充品相、交易方式等"
        />
      </section>

      <p class="publish-note">
        {{ isEdit ? '保存后保留原发布时间' : '发布时间将在点击发布后自动记录为当前时间' }}
      </p>
      <p v-if="error" class="publish-error">{{ error }}</p>
    </template>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { CATEGORIES } from '@/constants/categories'
import { MAX_PRODUCT_IMAGES } from '@/constants/product'
import { createProduct, getProductById, updateProduct } from '@/api/product'
import { getCurrentUserOrThrow } from '@/api/user'
import { getProductImages } from '@/utils/image'
import ImageUploader from '@/components/ImageUploader.vue'

const route = useRoute()
const router = useRouter()
const user = getCurrentUserOrThrow()
const categories = CATEGORIES
const maxImages = MAX_PRODUCT_IMAGES
const touched = ref(false)
const submitting = ref(false)
const loading = ref(false)
const error = ref('')

const isEdit = computed(() => route.name === 'product-edit')
const editId = computed(() => (isEdit.value ? String(route.params.id || '') : ''))

const form = reactive({
  images: [],
  categoryId: '',
  title: '',
  price: null,
  condition: '九成新',
  campus: user.campus || '五合校区',
  description: '',
})

const canSubmit = computed(
  () =>
    form.images.length > 0 &&
    form.categoryId &&
    form.title.trim() &&
    form.price != null &&
    form.price >= 0
)

function fillForm(product) {
  form.images = getProductImages(product)
  form.categoryId = product.categoryId || ''
  form.title = product.title || ''
  form.price = product.price
  form.condition = product.condition || '九成新'
  form.campus = product.campus || user.campus || '五合校区'
  form.description = product.description || ''
}

async function loadForEdit() {
  if (!isEdit.value || !editId.value) return
  loading.value = true
  error.value = ''
  try {
    const product = await getProductById(editId.value)
    if (!product) {
      error.value = '商品不存在'
      return
    }
    if (product.userId !== user.id) {
      router.replace(`/product/${product.id}`)
      return
    }
    fillForm(product)
  } catch (e) {
    error.value = e.message
  } finally {
    loading.value = false
  }
}

async function submit() {
  touched.value = true
  error.value = ''
  if (!canSubmit.value) {
    error.value = '请完善必填项（图片、分类、标题、价格）'
    return
  }
  submitting.value = true
  try {
    const payload = {
      images: form.images,
      categoryId: form.categoryId,
      title: form.title,
      price: form.price,
      condition: form.condition,
      campus: form.campus,
      description: form.description,
    }
    const product = isEdit.value
      ? await updateProduct(editId.value, payload)
      : await createProduct(payload)
    router.replace(`/product/${product.id}`)
  } catch (e) {
    error.value = e.message
  } finally {
    submitting.value = false
  }
}

onMounted(loadForEdit)
</script>

<style scoped>
.publish-page {
  max-width: 480px;
  margin: 0 auto;
  min-height: 100vh;
  background: var(--color-bg);
  padding-bottom: 32px;
}

.publish-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 16px;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  position: sticky;
  top: 0;
  z-index: 10;
}

.publish-header h1 {
  font-size: 17px;
  font-weight: 600;
}

.publish-submit {
  padding: 8px 16px;
  font-size: 14px;
}

.publish-loading {
  text-align: center;
  padding: 48px 16px;
  color: var(--color-text-secondary);
}

.publish-section {
  margin: 12px 16px;
  background: var(--color-surface);
  border-radius: var(--radius-lg);
  padding: 16px;
  box-shadow: var(--shadow-card);
}

.publish-section--required {
  border: 1.5px solid var(--color-primary-light);
}

.publish-section h2 {
  font-size: 15px;
  font-weight: 600;
}

.required {
  color: #e5484d;
}

.publish-hint {
  font-size: 12px;
  color: var(--color-text-secondary);
  margin-top: 4px;
}

.category-picker {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 8px;
  margin-top: 12px;
}

.category-picker__item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 10px 4px;
  font-size: 11px;
  border-radius: var(--radius-md);
  border: 1.5px solid var(--color-border);
  background: var(--color-bg);
  color: var(--color-text);
  transition: border-color 0.2s, background 0.2s;
}

.category-picker__item--active {
  border-color: var(--color-primary);
  background: var(--color-primary-light);
  color: var(--color-primary);
  font-weight: 600;
}

.category-picker__icon {
  font-size: 22px;
}

.field-label {
  display: block;
  font-size: 14px;
  font-weight: 500;
  margin-bottom: 8px;
}

.publish-section input,
.publish-section select,
.publish-section textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  font-size: 15px;
  outline: none;
}

.publish-section input:focus,
.publish-section textarea:focus,
.publish-section select:focus {
  border-color: var(--color-primary);
}

.field-error,
.publish-error {
  color: var(--color-danger);
  font-size: 13px;
  margin-top: 8px;
}

.publish-note {
  margin: 8px 16px 0;
  font-size: 12px;
  color: var(--color-text-secondary);
  text-align: center;
}

.publish-error {
  margin: 0 16px;
}
</style>
