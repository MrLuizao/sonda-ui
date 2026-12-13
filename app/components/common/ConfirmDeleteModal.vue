<script setup lang="ts">
const open = defineModel<boolean>('open', { default: false })

withDefaults(defineProps<{
  title: string
  description: string
  confirmLabel?: string
}>(), {
  confirmLabel: 'Eliminar'
})

const emit = defineEmits<{
  confirm: []
}>()

function handleConfirm() {
  emit('confirm')
  open.value = false
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
    :dismissible="false"
    :close="false"
    :ui="{ content: 'sm:max-w-md rounded-3xl', footer: 'justify-end gap-2' }"
  >
    <template #footer>
      <UButton
        color="neutral"
        variant="soft"
        label="Cancelar"
        class="cursor-pointer"
        @click="open = false"
      />
      <UButton
        color="error"
        variant="solid"
        icon="i-lucide-trash-2"
        :label="confirmLabel"
        class="font-bold cursor-pointer"
        @click="handleConfirm"
      />
    </template>
  </UModal>
</template>
