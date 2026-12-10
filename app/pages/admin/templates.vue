<script setup lang="ts">
import type { AuditTemplate } from '~~/shared/types/audit'

function cloneTemplate(tpl: AuditTemplate): AuditTemplate {
  return JSON.parse(JSON.stringify(tpl))
}

const store = useAuditStore()
const { isLoading } = useViewReady()
const draft = ref<AuditTemplate>(cloneTemplate(store.activeTemplate))
const selectedAreaId = ref(draft.value.areas[0]?.id ?? '')
const savedNotice = ref(false)

watch(() => store.activeWorkspaceId, () => {
  draft.value = cloneTemplate(store.activeTemplate)
  selectedAreaId.value = draft.value.areas[0]?.id ?? ''
})

const currentArea = computed(() =>
  draft.value.areas.find(a => a.id === selectedAreaId.value)
)

const totalPoints = computed(() =>
  draft.value.areas.reduce(
    (sum, area) => sum + area.items.reduce((s, item) => s + Number(item.maxPoints || 0), 0),
    0
  )
)

const totalItems = computed(() =>
  draft.value.areas.reduce((sum, area) => sum + area.items.length, 0)
)

function addNewItem() {
  if (!currentArea.value) return
  currentArea.value.items.push({
    id: `custom-${Date.now()}`,
    order: currentArea.value.items.length + 1,
    subcategory: 'General',
    title: 'Nuevo criterio operativo',
    maxPoints: 1.0,
    allowNA: true
  })
}

function removeItem(itemId: string) {
  if (!currentArea.value) return
  currentArea.value.items = currentArea.value.items.filter(i => i.id !== itemId)
}

function handleSaveTemplate() {
  store.saveTemplate(cloneTemplate(draft.value))
  draft.value = cloneTemplate(store.activeTemplate)
  savedNotice.value = true
  setTimeout(() => { savedNotice.value = false }, 3000)
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="settings" />
  <div v-else class="space-y-6">
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
          Editor de Plantillas SaaS
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          Personaliza áreas, pesos y penalizaciones críticas con versionado automático.
        </p>
      </div>

      <button
        type="button"
        class="h-11 px-5 rounded-full bg-[#111111] hover:bg-[#87EC1F] hover:text-[#111111] text-white text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer"
        @click="handleSaveTemplate"
      >
        <UIcon name="i-lucide-save" class="w-4 h-4" />
        Guardar versión v{{ draft.version + 1 }}
      </button>
    </div>

    <div v-if="savedNotice" class="bg-[#87EC1F] rounded-full px-5 py-2.5 text-xs font-semibold text-[#111111] flex items-center gap-2">
      <UIcon name="i-lucide-check-circle-2" class="w-4 h-4" />
      Plantilla guardada como versión v{{ draft.version }}. Se aplicará en las nuevas auditorías.
    </div>

    <div class="nodus-card p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
      <div class="md:col-span-2">
        <label class="block text-xs font-medium text-[#8C8C8C] mb-1.5">Nombre de la plantilla</label>
        <input
          v-model="draft.name"
          type="text"
          class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-sm font-medium text-[#111111]"
        >
      </div>
      <div class="flex items-center justify-around bg-[#F7F5F5] rounded-2xl p-3">
        <div class="text-center">
          <p class="text-[11px] text-[#8C8C8C]">Puntos</p>
          <p class="text-2xl font-light text-[#111111] tabular-nums">{{ totalItems }}</p>
        </div>
        <div class="text-center">
          <p class="text-[11px] text-[#8C8C8C]">Puntaje Máx</p>
          <p class="text-2xl font-light text-[#111111] tabular-nums">{{ totalPoints.toFixed(1) }}</p>
        </div>
        <div class="text-center">
          <p class="text-[11px] text-[#8C8C8C]">Versión</p>
          <p class="text-2xl font-light text-[#111111] tabular-nums">v{{ draft.version }}</p>
        </div>
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-5">
      <div class="space-y-2">
        <p class="text-xs font-medium text-[#8C8C8C] px-2 mb-2">Áreas de evaluación</p>
        <button
          v-for="area in draft.areas"
          :key="area.id"
          type="button"
          class="w-full text-left px-4 py-3 rounded-2xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
          :class="selectedAreaId === area.id ? 'bg-[#111111] border-[#111111] text-white' : 'bg-white border-[#ECEAEA] text-[#555555] hover:text-[#111111]'"
          @click="selectedAreaId = area.id"
        >
          <span>{{ area.code }}. {{ area.name }}</span>
          <span
            class="font-mono px-2 py-0.5 rounded-full text-[11px] tabular-nums"
            :class="selectedAreaId === area.id ? 'bg-[#87EC1F] text-[#111111] font-semibold' : 'bg-[#F1F0F0] text-[#111111]'"
          >
            {{ area.items.length }}
          </span>
        </button>
      </div>

      <div v-if="currentArea" class="lg:col-span-3 nodus-card p-5 space-y-3.5">
        <div class="flex items-center justify-between">
          <h2 class="text-base font-medium text-[#111111]">{{ currentArea.code }}. {{ currentArea.name }}</h2>
          <button
            type="button"
            class="h-9 px-4 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
            @click="addNewItem"
          >
            <UIcon name="i-lucide-plus" class="w-3.5 h-3.5" />
            Agregar punto
          </button>
        </div>

        <div class="space-y-2.5">
          <div
            v-for="item in currentArea.items"
            :key="item.id"
            class="grid grid-cols-12 gap-2 items-center p-2.5 rounded-2xl bg-[#F7F5F5]"
          >
            <input
              v-model="item.subcategory"
              placeholder="Subcategoría"
              class="col-span-12 sm:col-span-3 h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs"
            >
            <input
              v-model="item.title"
              placeholder="Descripción del punto"
              class="col-span-12 sm:col-span-6 h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-medium"
            >
            <input
              v-model.number="item.maxPoints"
              type="number"
              step="0.5"
              min="0.5"
              class="col-span-6 sm:col-span-2 h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-mono text-right"
            >
            <button
              type="button"
              class="col-span-6 sm:col-span-1 h-9 rounded-full hover:bg-[#FFEBE5] text-[#8C8C8C] hover:text-[#FE6233] flex items-center justify-center cursor-pointer"
              aria-label="Eliminar punto"
              @click="removeItem(item.id)"
            >
              <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>

    <div class="nodus-card p-6 space-y-3.5">
      <h2 class="text-base font-medium text-[#111111]">Penalizaciones Críticas ({{ draft.criticalPenalties.length }})</h2>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <label
          v-for="pen in draft.criticalPenalties"
          :key="pen.id"
          class="flex items-start gap-3 p-3.5 rounded-2xl border cursor-pointer transition-colors"
          :class="pen.active ? 'bg-white border-[#ECEAEA]' : 'bg-[#F7F5F5] border-transparent opacity-60'"
        >
          <input v-model="pen.active" type="checkbox" class="mt-0.5 w-4 h-4 accent-[#FE6233]">
          <div class="flex-1 min-w-0">
            <p class="text-xs font-medium text-[#111111]">{{ pen.title }}</p>
            <span class="inline-block mt-1 px-2 py-0.5 rounded-full bg-[#FFEBE5] text-[#FE6233] text-[11px] font-semibold tabular-nums">
              {{ pen.points }} pts
            </span>
          </div>
        </label>
      </div>
    </div>
  </div>
</template>
