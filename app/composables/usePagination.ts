import type { ComputedRef, Ref } from 'vue'

export function usePagination<T>(
  source: ComputedRef<T[]> | Ref<T[]>,
  initialPageSize = 5
) {
  const page = ref(1)
  const pageSize = ref(initialPageSize)

  const totalItems = computed(() => source.value.length)
  const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / pageSize.value)))

  watch([totalItems, pageSize], () => {
    if (page.value > totalPages.value) {
      page.value = 1
    }
  })

  const paginatedItems = computed<T[]>(() => {
    const start = (page.value - 1) * pageSize.value
    return source.value.slice(start, start + pageSize.value)
  })

  const rangeStart = computed(() => (totalItems.value === 0 ? 0 : (page.value - 1) * pageSize.value + 1))
  const rangeEnd = computed(() => Math.min(totalItems.value, page.value * pageSize.value))

  function nextPage() {
    if (page.value < totalPages.value) page.value += 1
  }

  function prevPage() {
    if (page.value > 1) page.value -= 1
  }

  function resetPage() {
    page.value = 1
  }

  return {
    page,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    rangeStart,
    rangeEnd,
    nextPage,
    prevPage,
    resetPage
  }
}
