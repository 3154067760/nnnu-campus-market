import { onMounted, onUnmounted } from 'vue'

/**
 * 定时轮询；切回页面时立即刷新一次。标签页隐藏时暂停请求。
 */
export function usePolling(fn, intervalMs = 3000, { immediate = false } = {}) {
  let timer = null

  async function tick() {
    if (document.visibilityState === 'hidden') return
    try {
      await fn()
    } catch {
      /* 轮询失败不打断后续 */
    }
  }

  function start() {
    stop()
    if (immediate) tick()
    timer = setInterval(tick, intervalMs)
  }

  function stop() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  function onVisible() {
    if (document.visibilityState === 'visible') tick()
  }

  onMounted(() => {
    document.addEventListener('visibilitychange', onVisible)
    start()
  })

  onUnmounted(() => {
    document.removeEventListener('visibilitychange', onVisible)
    stop()
  })

  return { start, stop, refreshNow: tick }
}
