<template>
  <div class="app-shell">
    <div v-if="apiOnline" class="sync-bar">
      已连接共享数据 · 在售 {{ meta?.onSaleCount ?? '—' }} 件
      <span v-if="meta?.revision != null" class="sync-bar__rev">#{{ meta.revision }}</span>
    </div>
    <div v-else-if="apiChecked" class="sync-bar sync-bar--warn">
      未连接数据服务：请先运行 npm run server，并用 npm run dev 打开网站
    </div>
    <router-view />
    <nav v-if="showTabBar" class="tab-bar">
      <router-link to="/" class="tab-item" active-class="tab-item--active">
        <span class="tab-icon">🏠</span>
        <span>首页</span>
      </router-link>
      <router-link to="/market" class="tab-item" active-class="tab-item--active">
        <span class="tab-icon">🛒</span>
        <span>二手</span>
      </router-link>
      <router-link to="/wanted" class="tab-item" active-class="tab-item--active">
        <span class="tab-icon">💬</span>
        <span>求购</span>
      </router-link>
      <router-link to="/mine" class="tab-item tab-item--mine" active-class="tab-item--active">
        <span class="tab-icon-wrap">
          <span class="tab-icon">👤</span>
          <UnreadBadge v-if="loggedIn" class="tab-badge" :count="unread.total" />
        </span>
        <span>我的</span>
      </router-link>
    </nav>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { useRoute } from 'vue-router'
import { checkApiHealth, fetchMeta } from '@/api/httpClient'
import { fetchMe, isLoggedIn } from '@/api/auth'
import { useUnread } from '@/composables/useUnread'
import UnreadBadge from '@/components/UnreadBadge.vue'

const route = useRoute()
const showTabBar = computed(() => !route.meta?.hideTabBar)
const apiOnline = ref(false)
const apiChecked = ref(false)
const meta = ref(null)
const loggedIn = computed(() => isLoggedIn())
const { unread, startPolling, stopPolling, refresh } = useUnread()

async function refreshSyncStatus() {
  apiOnline.value = await checkApiHealth()
  apiChecked.value = true
  if (apiOnline.value) {
    try {
      meta.value = await fetchMeta()
    } catch {
      meta.value = null
    }
  } else {
    meta.value = null
  }
}

onMounted(async () => {
  await refreshSyncStatus()
  if (apiOnline.value && isLoggedIn()) {
    await fetchMe()
    startPolling()
  }
})

watch(loggedIn, (v) => {
  if (v && apiOnline.value) {
    startPolling()
  } else {
    stopPolling()
    refresh()
  }
})

watch(
  () => route.path,
  async () => {
    if (apiOnline.value) await refreshSyncStatus()
    if (loggedIn.value && apiOnline.value) refresh()
  }
)

onUnmounted(stopPolling)
</script>

<style scoped>
.sync-bar {
  position: sticky;
  top: 0;
  z-index: 200;
  text-align: center;
  font-size: 12px;
  padding: 6px 12px;
  background: var(--color-primary-light);
  color: var(--color-primary-dark);
}

.sync-bar--warn {
  background: #fef3c7;
  color: #b45309;
}

.sync-bar__rev {
  opacity: 0.75;
  margin-left: 4px;
  font-size: 11px;
}

.tab-icon-wrap {
  position: relative;
  display: inline-flex;
  line-height: 1;
}

.tab-badge {
  position: absolute;
  top: -6px;
  right: -10px;
}
</style>
