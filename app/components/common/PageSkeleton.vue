<script setup lang="ts">
withDefaults(defineProps<{
  variant?: 'dashboard' | 'table' | 'cards' | 'audit' | 'settings'
}>(), {
  variant: 'table'
})
</script>

<template>
  <div class="space-y-6" aria-busy="true" aria-label="Cargando vista...">
    <!-- Header Skeleton -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div class="space-y-2.5">
        <USkeleton class="h-8 w-56 rounded-full" />
        <USkeleton class="h-3.5 w-80 max-w-full rounded-full" />
      </div>
      <USkeleton class="h-10 w-40 rounded-full" />
    </div>

    <!-- Dashboard Bento Variant -->
    <template v-if="variant === 'dashboard'">
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-6 nodus-card p-6 h-72 flex flex-col justify-between">
          <div class="flex justify-between">
            <div class="space-y-2">
              <USkeleton class="h-4 w-36 rounded-full" />
              <USkeleton class="h-3 w-48 rounded-full" />
            </div>
            <USkeleton class="h-14 w-28 rounded-2xl" />
          </div>
          <USkeleton class="h-32 w-full rounded-2xl" />
        </div>
        <div class="lg:col-span-3 nodus-card p-6 h-72 flex flex-col justify-between">
          <USkeleton class="h-4 w-28 rounded-full" />
          <USkeleton class="h-11 w-24 rounded-full" />
          <div class="grid grid-cols-2 gap-2.5">
            <USkeleton class="h-16 rounded-2xl" />
            <USkeleton class="h-16 rounded-2xl" />
          </div>
        </div>
        <div class="lg:col-span-3 nodus-card p-6 h-72 flex flex-col justify-between">
          <USkeleton class="h-4 w-24 rounded-full" />
          <USkeleton class="h-11 w-20 rounded-full" />
          <div class="grid grid-cols-2 gap-2.5">
            <USkeleton class="h-16 rounded-2xl" />
            <USkeleton class="h-16 rounded-2xl" />
          </div>
        </div>
      </div>

      <div class="nodus-card p-5 space-y-3">
        <USkeleton v-for="n in 5" :key="n" class="h-12 w-full rounded-2xl" />
      </div>
    </template>

    <!-- Table Variant -->
    <template v-else-if="variant === 'table'">
      <USkeleton class="h-10 w-80 max-w-full rounded-full" />
      <div class="nodus-card p-5 space-y-3">
        <USkeleton class="h-8 w-full rounded-xl" />
        <USkeleton v-for="n in 5" :key="n" class="h-12 w-full rounded-2xl" />
      </div>
    </template>

    <!-- Cards Variant -->
    <template v-else-if="variant === 'cards'">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div v-for="n in 4" :key="n" class="nodus-card p-6 space-y-4">
          <div class="flex justify-between">
            <div class="space-y-2">
              <USkeleton class="h-3 w-28 rounded-full" />
              <USkeleton class="h-5 w-44 rounded-full" />
            </div>
            <USkeleton class="h-10 w-16 rounded-2xl" />
          </div>
          <USkeleton class="h-16 w-full rounded-2xl" />
          <USkeleton class="h-9 w-full rounded-full" />
        </div>
      </div>
    </template>

    <!-- Audit Execution Variant -->
    <template v-else-if="variant === 'audit'">
      <div class="nodus-card p-6 space-y-4">
        <div class="flex justify-between items-center">
          <div class="space-y-2">
            <USkeleton class="h-6 w-52 rounded-full" />
            <USkeleton class="h-3 w-64 rounded-full" />
          </div>
          <USkeleton class="h-14 w-32 rounded-2xl" />
        </div>
        <USkeleton class="h-11 w-full rounded-full" />
      </div>
      <div v-for="n in 4" :key="n" class="nodus-card p-5 flex items-center justify-between gap-4">
        <div class="space-y-2 flex-1">
          <USkeleton class="h-4 w-3/4 rounded-full" />
          <USkeleton class="h-3 w-36 rounded-full" />
        </div>
        <div class="flex gap-1.5">
          <USkeleton v-for="b in 5" :key="b" class="w-10 h-10 rounded-full" />
        </div>
      </div>
    </template>

    <!-- Settings / Editor Variant -->
    <template v-else>
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div class="lg:col-span-5 nodus-card p-6 h-60 space-y-3">
          <USkeleton class="h-4 w-44 rounded-full" />
          <USkeleton class="h-10 w-full rounded-full" />
          <USkeleton class="h-10 w-full rounded-full" />
        </div>
        <div class="lg:col-span-7 nodus-card p-6 h-60 space-y-3">
          <USkeleton class="h-4 w-56 rounded-full" />
          <div class="grid grid-cols-3 gap-3">
            <USkeleton class="h-24 rounded-2xl" />
            <USkeleton class="h-24 rounded-2xl" />
            <USkeleton class="h-24 rounded-2xl" />
          </div>
        </div>
      </div>
    </template>
  </div>
</template>
