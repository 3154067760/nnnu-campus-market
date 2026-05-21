import { onMounted, onUnmounted } from 'vue'

/** 页面重新可见时自动刷新列表，减少多账号看到旧数据 */
export function usePageRefresh(refreshFn) {
  function onVisible() {
    if (document.visibilityState === 'visible') refreshFn()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisible)
  })

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', onVisible)
  })
}
