<script setup lang="ts">
const store = useAuditStore()

onMounted(() => {
  store.hydrateFromStorage()
})
</script>

<template>
  <VitePwaManifest />
  <UApp>
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </UApp>
</template>
