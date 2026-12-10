export function useViewReady(delayMs = 220) {
  const store = useAuditStore()
  const isLoading = ref(true)
  let timer: ReturnType<typeof setTimeout> | null = null

  function triggerLoading() {
    if (timer) clearTimeout(timer)
    isLoading.value = true
    timer = setTimeout(() => {
      isLoading.value = false
    }, delayMs)
  }

  onMounted(() => {
    triggerLoading()
  })

  watch(() => store.activeWorkspaceId, () => {
    triggerLoading()
  })

  onUnmounted(() => {
    if (timer) clearTimeout(timer)
  })

  return { isLoading }
}
