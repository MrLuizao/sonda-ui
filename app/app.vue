<script setup lang="ts">
const store = useAuditStore()

onMounted(() => {
  store.hydrateFromStorage()
})
</script>

<template>
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
