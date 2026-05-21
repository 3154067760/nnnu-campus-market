import { ref } from 'vue'
import { fetchUnread } from '@/api/unread'
import { isLoggedIn } from '@/api/auth'

const unread = ref({
  messages: 0,
  comments: 0,
  productComments: 0,
  wantedComments: 0,
  total: 0,
})
let timer = null

export function useUnread() {
  async function refresh() {
    if (!isLoggedIn()) {
      unread.value = {
        messages: 0,
        comments: 0,
        productComments: 0,
        wantedComments: 0,
        total: 0,
      }
      return unread.value
    }
    try {
      unread.value = await fetchUnread()
    } catch {
      unread.value = {
        messages: 0,
        comments: 0,
        productComments: 0,
        wantedComments: 0,
        total: 0,
      }
    }
    return unread.value
  }

  function startPolling(intervalMs = 8000) {
    stopPolling()
    refresh()
    timer = setInterval(refresh, intervalMs)
  }

  function stopPolling() {
    if (timer) {
      clearInterval(timer)
      timer = null
    }
  }

  return { unread, refresh, startPolling, stopPolling }
}
