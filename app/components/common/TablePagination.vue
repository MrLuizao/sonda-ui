<script setup lang="ts">
const props = withDefaults(defineProps<{
  page: number
  pageSize: number
  totalItems: number
  totalPages: number
  rangeStart: number
  rangeEnd: number
  pageSizeOptions?: number[]
}>(), {
  pageSizeOptions: () => [5, 10, 20, 50]
})

const emit = defineEmits<{
  'update:page': [value: number]
  'update:pageSize': [value: number]
}>()

const currentPage = computed({
  get: () => props.page,
  set: (val: number) => emit('update:page', val)
})

const selectedSize = computed({
  get: () => props.pageSize,
  set: (val: number) => {
    emit('update:pageSize', Number(val))
    emit('update:page', 1)
  }
})

const sizeItems = computed(() =>
  props.pageSizeOptions.map(n => ({ label: `${n} / pág.`, value: n }))
)
</script>

<template>
  <div
    v-if="totalItems > 0"
    class="px-5 py-3 border-t border-[#EFEFEF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
  >
    <p class="text-[#8C8C8C] tabular-nums">
      Mostrando <strong class="text-[#111111] font-medium">{{ rangeStart }}–{{ rangeEnd }}</strong> de
      <strong class="text-[#111111] font-medium">{{ totalItems }}</strong>
    </p>

    <div class="flex flex-wrap items-center justify-between sm:justify-end gap-3">
      <USelect
        v-model="selectedSize"
        :items="sizeItems"
        value-key="value"
        size="xs"
        color="neutral"
        variant="ghost"
        class="w-24"
        :ui="{ base: 'rounded-full bg-[#F7F5F5] dark:bg-[#232328] hover:bg-[#EFEFEF] dark:hover:bg-[#2E2E35] text-[#555555] dark:text-[#D4D4D8] font-medium cursor-pointer ring-0' }"
      />

      <UPagination
        v-model:page="currentPage"
        :total="totalItems"
        :items-per-page="pageSize"
        :sibling-count="1"
        :show-controls="true"
        size="xs"
        color="neutral"
        variant="ghost"
        active-color="neutral"
        active-variant="soft"
        :ui="{
          list: 'flex items-center gap-0.5',
          item: 'rounded-full min-w-[28px] h-7 text-[#666666] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F4] dark:hover:bg-[#232328] data-[selected]:bg-[#EFEFEF] dark:data-[selected]:bg-[#2A2A30] data-[selected]:text-[#111111] dark:data-[selected]:text-white data-[selected]:font-semibold',
          first: 'hidden',
          last: 'hidden',
          prev: 'rounded-full w-7 h-7 text-[#666666] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F4] dark:hover:bg-[#232328]',
          next: 'rounded-full w-7 h-7 text-[#666666] dark:text-[#A1A1AA] hover:text-[#111111] dark:hover:text-white hover:bg-[#F5F4F4] dark:hover:bg-[#232328]'
        }"
      />
    </div>
  </div>
</template>
