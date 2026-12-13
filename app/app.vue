<script setup lang="ts">
const store = useAuditStore()

onMounted(() => {
  store.hydrateFromStorage()
  if (store.isAuthenticated) {
    void store.initCloudSync()
  }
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
