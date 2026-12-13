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

// Inline creator for new checklist item (no modal, with Accept ✓ / Cancel ✕)
const showNewItemRow = ref(false)
const newItemCustomSub = ref(false)
const customSubcategoryIds = ref<Record<string, boolean>>({})
const newItemDraft = reactive({
  subcategory: 'General',
  title: '',
  maxPoints: 1.0
})

// Inline creator for new critical penalty (no modal, with Accept ✓ / Cancel ✕)
const showNewPenaltyRow = ref(false)
const newPenaltyDraft = reactive({
  title: '',
  points: -10
})

// Confirmation modal state for deleting any item or penalty
const showDeleteModal = ref(false)
const pendingDelete = ref<{ type: 'item' | 'penalty'; id: string; label: string } | null>(null)

watch(() => store.activeWorkspaceId, () => {
  draft.value = cloneTemplate(store.activeTemplate)
  selectedAreaId.value = draft.value.areas[0]?.id ?? ''
  showNewItemRow.value = false
  showNewPenaltyRow.value = false
})

watch(selectedAreaId, () => {
  showNewItemRow.value = false
  newItemCustomSub.value = false
  customSubcategoryIds.value = {}
})

const currentArea = computed(() =>
  draft.value.areas.find(a => a.id === selectedAreaId.value)
)

const areaSubcategoryOptions = computed(() => {
  const unique = new Set<string>()
  for (const item of currentArea.value?.items ?? []) {
    const val = item.subcategory.trim()
    if (val) unique.add(val)
  }
  const list = Array.from(unique).map(s => ({ label: s, value: s }))
  return [
    ...list,
    { label: '+ Nueva subcategoría...', value: '__NEW__' }
  ]
})

function onNewItemSubcategorySelect(val: string) {
  if (val === '__NEW__') {
    newItemCustomSub.value = true
    newItemDraft.subcategory = ''
  } else {
    newItemDraft.subcategory = val
  }
}

function onExistingItemSubcategorySelect(item: { id: string; subcategory: string }, val: string) {
  if (val === '__NEW__') {
    customSubcategoryIds.value[item.id] = true
    item.subcategory = ''
  } else {
    item.subcategory = val
  }
}

const totalPoints = computed(() =>
  draft.value.areas.reduce(
    (sum, area) => sum + area.items.reduce((s, item) => s + Number(item.maxPoints || 0), 0),
    0
  )
)

const totalItems = computed(() =>
  draft.value.areas.reduce((sum, area) => sum + area.items.length, 0)
)

function openNewItemRow() {
  const firstSub = currentArea.value?.items[0]?.subcategory?.trim() || ''
  newItemCustomSub.value = !firstSub
  newItemDraft.subcategory = firstSub
  newItemDraft.title = ''
  newItemDraft.maxPoints = 1.0
  showNewItemRow.value = true
}

function confirmNewItem() {
  if (!currentArea.value || !newItemDraft.title.trim()) return
  currentArea.value.items.unshift({
    id: `custom-${Date.now()}`,
    order: currentArea.value.items.length + 1,
    subcategory: newItemDraft.subcategory.trim() || 'General',
    title: newItemDraft.title.trim(),
    maxPoints: Math.max(0.5, Number(newItemDraft.maxPoints) || 1.0),
    allowNA: true
  })
  showNewItemRow.value = false
}

function promptRemoveItem(itemId: string, title: string) {
  pendingDelete.value = { type: 'item', id: itemId, label: title || 'este punto' }
  showDeleteModal.value = true
}

function openNewPenaltyRow() {
  newPenaltyDraft.title = ''
  newPenaltyDraft.points = -10
  showNewPenaltyRow.value = true
}

function confirmNewPenalty() {
  if (!newPenaltyDraft.title.trim()) return
  const pts = Number(newPenaltyDraft.points) || -10
  draft.value.criticalPenalties.unshift({
    id: `pen-${Date.now()}`,
    title: newPenaltyDraft.title.trim(),
    points: pts > 0 ? -pts : pts,
    active: true
  })
  showNewPenaltyRow.value = false
}

function promptRemovePenalty(penaltyId: string, title: string) {
  pendingDelete.value = { type: 'penalty', id: penaltyId, label: title || 'esta penalización' }
  showDeleteModal.value = true
}

function handleConfirmDelete() {
  if (!pendingDelete.value) return
  if (pendingDelete.value.type === 'item' && currentArea.value) {
    currentArea.value.items = currentArea.value.items.filter(i => i.id !== pendingDelete.value!.id)
  } else if (pendingDelete.value.type === 'penalty') {
    draft.value.criticalPenalties = draft.value.criticalPenalties.filter(p => p.id !== pendingDelete.value!.id)
  }
  pendingDelete.value = null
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
          Editor de Plantillas
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          Personaliza áreas, pesos y penalizaciones críticas con versionado automático.
        </p>
      </div>

      <button type="button"
        class="h-11 px-5 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        @click="handleSaveTemplate">
        <UIcon name="i-lucide-save" class="w-4 h-4" />
        Guardar versión v{{ draft.version + 1 }}
      </button>
    </div>

    <div v-if="savedNotice"
      class="bg-[#10B981] rounded-full px-5 py-2.5 text-xs font-semibold text-white flex items-center gap-2">
      <UIcon name="i-lucide-check-circle-2" class="w-4 h-4" />
      Plantilla guardada como versión v{{ draft.version }}. Se aplicará en las nuevas auditorías.
    </div>

    <div class="nodus-card p-5 grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
      <div class="md:col-span-2">
        <label class="block text-xs font-medium text-[#8C8C8C] mb-1.5">Nombre de la plantilla</label>
        <input v-model="draft.name" type="text"
          class="w-full h-10 px-4 rounded-full border border-[#E8E6E6] text-sm font-medium text-[#111111]">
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
        <button v-for="area in draft.areas" :key="area.id" type="button"
          class="w-full text-left px-4 py-3 rounded-2xl border text-xs font-medium flex items-center justify-between transition-colors cursor-pointer"
          :class="selectedAreaId === area.id ? 'bg-[#111111] border-[#111111] text-white' : 'bg-white border-[#ECEAEA] text-[#555555] hover:text-[#111111]'"
          @click="selectedAreaId = area.id">
          <span>{{ area.code }}. {{ area.name }}</span>
          <span class="font-mono px-2 py-0.5 rounded-full text-[11px] tabular-nums"
            :class="selectedAreaId === area.id ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#F1F0F0] text-[#111111]'">
            {{ area.items.length }}
          </span>
        </button>
      </div>

      <div v-if="currentArea" class="lg:col-span-3 nodus-card p-5 space-y-3.5">
        <div class="flex items-center justify-between gap-2">
          <h2 class="text-base font-medium text-[#111111]">{{ currentArea.code }}. {{ currentArea.name }}</h2>
          <button type="button"
            class="h-9 px-4 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
            @click="openNewItemRow">
            <UIcon name="i-lucide-plus" class="w-3.5 h-3.5" />
            <span>Agregar punto</span>
          </button>
        </div>

        <!-- Column Headers (Desktop) -->
        <div
          class="hidden sm:grid grid-cols-12 gap-2 px-3 pt-1 text-[11px] font-semibold uppercase tracking-wider text-[#8C8C8C]">
          <span class="col-span-3">Subcategoría</span>
          <span class="col-span-6">Criterio a evaluar</span>
          <span class="col-span-2 text-right">Puntaje máx.</span>
          <span class="col-span-1 text-center">Acción</span>
        </div>

        <!-- Inline New Item Composer (Accept ✓ / Cancel ✕, no modal) -->
        <div v-if="showNewItemRow"
          class="grid grid-cols-12 gap-2 items-center p-3 rounded-2xl bg-[#FFF4EF] dark:bg-[#FE6233]/10 border border-[#FE6233]/40">
          <div class="col-span-12 sm:col-span-3 space-y-1">
            <span
              class="sm:hidden block text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C] px-1">Subcategoría</span>
            <div v-if="newItemCustomSub" class="flex items-center gap-1">
              <input v-model="newItemDraft.subcategory" placeholder="Nueva subcategoría..."
                class="flex-1 min-w-0 h-9 px-3 rounded-full border border-[#FE6233]/50 bg-white text-xs text-[#111111] focus:outline-none focus:border-[#FE6233]"
                @keydown.enter.prevent="confirmNewItem">
              <button v-if="areaSubcategoryOptions.length > 1" type="button"
                class="h-8 w-8 rounded-full bg-white border border-[#E8E6E6] text-[#555555] flex items-center justify-center shrink-0 cursor-pointer"
                title="Elegir existente"
                @click="newItemCustomSub = false; newItemDraft.subcategory = currentArea?.items[0]?.subcategory || 'General'">
                <UIcon name="i-lucide-list" class="w-3.5 h-3.5" />
              </button>
            </div>
            <USelect v-else :model-value="newItemDraft.subcategory" :items="areaSubcategoryOptions" value-key="value"
              size="sm" class="w-full" @update:model-value="onNewItemSubcategorySelect(String($event))" />
          </div>

          <div class="col-span-12 sm:col-span-5 space-y-1">
            <span
              class="sm:hidden block text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C] px-1">Criterio a
              evaluar</span>
            <input v-model="newItemDraft.title" placeholder="Escribe el nuevo criterio operativo..." autofocus
              class="w-full h-9 px-3 rounded-full border border-[#FE6233]/50 bg-white text-xs font-medium text-[#111111] focus:outline-none focus:border-[#FE6233]"
              @keydown.enter.prevent="confirmNewItem">
          </div>

          <div class="col-span-6 sm:col-span-2 space-y-1">
            <span class="sm:hidden block text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C] px-1">Puntaje
              máx.</span>
            <input v-model.number="newItemDraft.maxPoints" type="number" step="0.5" min="0.5"
              class="w-full h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-mono text-right text-[#111111]"
              @keydown.enter.prevent="confirmNewItem">
          </div>

          <div class="col-span-6 sm:col-span-2 flex items-center justify-end gap-1.5 self-end">
            <button type="button" :disabled="!newItemDraft.title.trim()"
              class="h-9 w-9 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
              aria-label="Aceptar nuevo punto" title="Aceptar y agregar" @click="confirmNewItem">
              <UIcon name="i-lucide-check" class="w-4 h-4" />
            </button>
            <button type="button"
              class="h-9 w-9 rounded-full bg-white border border-[#E8E6E6] hover:bg-[#F5F4F4] text-[#555555] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Cancelar nuevo punto" title="Cancelar" @click="showNewItemRow = false">
              <UIcon name="i-lucide-x" class="w-4 h-4" />
            </button>
          </div>
        </div>

        <div class="space-y-2.5">
          <div v-for="item in currentArea.items" :key="item.id"
            class="grid grid-cols-12 gap-2 items-center p-2.5 rounded-2xl bg-[#F7F5F5]">
            <div class="col-span-12 sm:col-span-3 space-y-1">
              <span
                class="sm:hidden block text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C] px-1">Subcategoría</span>
              <div v-if="customSubcategoryIds[item.id]" class="flex items-center gap-1">
                <input v-model="item.subcategory" placeholder="Nueva subcategoría..."
                  class="flex-1 min-w-0 h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs text-[#111111]">
                <button type="button"
                  class="h-8 w-8 rounded-full bg-white border border-[#E8E6E6] text-[#555555] flex items-center justify-center shrink-0 cursor-pointer"
                  title="Volver al selector" @click="customSubcategoryIds[item.id] = false">
                  <UIcon name="i-lucide-list" class="w-3.5 h-3.5" />
                </button>
              </div>
              <USelect v-else :model-value="item.subcategory" :items="areaSubcategoryOptions" value-key="value"
                size="sm" class="w-full" @update:model-value="onExistingItemSubcategorySelect(item, String($event))" />
            </div>

            <div class="col-span-12 sm:col-span-6 space-y-1">
              <span
                class="sm:hidden block text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C] px-1">Criterio
                a evaluar</span>
              <input v-model="item.title" placeholder="Descripción del punto"
                class="w-full h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-medium">
            </div>

            <div class="col-span-8 sm:col-span-2 space-y-1">
              <span
                class="sm:hidden block text-[10px] font-semibold uppercase tracking-wider text-[#8C8C8C] px-1">Puntaje
                máx.</span>
              <input v-model.number="item.maxPoints" type="number" step="0.5" min="0.5"
                class="w-full h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-mono text-right">
            </div>

            <div class="col-span-4 sm:col-span-1 flex items-center justify-end sm:justify-center self-end">
              <button type="button"
                class="h-9 w-9 rounded-full hover:bg-[#FFEBE5] text-[#8C8C8C] hover:text-[#E11D48] flex items-center justify-center cursor-pointer"
                aria-label="Eliminar punto" @click="promptRemoveItem(item.id, item.title)">
                <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="nodus-card p-6 space-y-3.5">
      <div class="flex items-center justify-between gap-3">
        <h2 class="text-base font-medium text-[#111111]">Penalizaciones Críticas ({{ draft.criticalPenalties.length }})
        </h2>
        <button type="button"
          class="h-9 px-4 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          @click="openNewPenaltyRow">
          <UIcon name="i-lucide-plus" class="w-3.5 h-3.5" />
          <span>Agregar penalización</span>
        </button>
      </div>

      <!-- Inline New Penalty Composer (Accept ✓ / Cancel ✕, no modal) -->
      <div v-if="showNewPenaltyRow"
        class="flex flex-wrap sm:flex-nowrap items-center gap-2.5 p-3 rounded-2xl bg-[#FFF4EF] dark:bg-[#FE6233]/10 border border-[#FE6233]/40">
        <input v-model="newPenaltyDraft.title" placeholder="Describe la penalización crítica..." autofocus
          class="flex-1 min-w-[200px] h-9 px-3.5 rounded-full border border-[#FE6233]/50 bg-white text-xs font-medium text-[#111111] focus:outline-none focus:border-[#FE6233]"
          @keydown.enter.prevent="confirmNewPenalty">
        <input v-model.number="newPenaltyDraft.points" type="number" max="-1" step="5"
          class="w-20 h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-[#FE6233] text-xs font-mono font-bold text-right shrink-0"
          @keydown.enter.prevent="confirmNewPenalty">
        <div class="flex items-center gap-1.5 shrink-0">
          <button type="button" :disabled="!newPenaltyDraft.title.trim()"
            class="h-9 w-9 rounded-full bg-[#10B981] hover:bg-[#059669] text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40"
            aria-label="Aceptar nueva penalización" title="Aceptar y agregar" @click="confirmNewPenalty">
            <UIcon name="i-lucide-check" class="w-4 h-4" />
          </button>
          <button type="button"
            class="h-9 w-9 rounded-full bg-white border border-[#E8E6E6] hover:bg-[#F5F4F4] text-[#555555] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Cancelar nueva penalización" title="Cancelar" @click="showNewPenaltyRow = false">
            <UIcon name="i-lucide-x" class="w-4 h-4" />
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div v-for="pen in draft.criticalPenalties" :key="pen.id"
          class="flex items-center gap-2.5 p-3 rounded-2xl border transition-colors"
          :class="pen.active ? 'bg-white border-[#ECEAEA]' : 'bg-[#F7F5F5] border-transparent opacity-60'">
          <input v-model="pen.active" type="checkbox" class="w-4 h-4 accent-[#FE6233] shrink-0 cursor-pointer">
          <input v-model="pen.title" placeholder="Descripción de la penalización"
            class="flex-1 min-w-0 h-8 px-2.5 rounded-xl border border-transparent hover:border-[#E8E6E6] focus:border-[#111111] bg-transparent text-xs font-medium text-[#111111] focus:outline-none">
          <input v-model.number="pen.points" type="number" max="-1" step="5"
            class="w-16 h-8 px-2 rounded-xl border border-[#E8E6E6] bg-[#FFF1EC] text-[#FE6233] text-xs font-mono font-bold text-right shrink-0">
          <button type="button"
            class="w-8 h-8 rounded-full hover:bg-[#FFEBE5] text-[#8C8C8C] hover:text-[#E11D48] flex items-center justify-center cursor-pointer shrink-0"
            aria-label="Eliminar penalización" @click="promptRemovePenalty(pen.id, pen.title)">
            <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>

    <CommonConfirmDeleteModal v-model:open="showDeleteModal"
      :title="pendingDelete?.type === 'penalty' ? 'Eliminar penalización crítica' : 'Eliminar punto de evaluación'"
      :description="pendingDelete
        ? `Se eliminará «${pendingDelete.label}» del borrador de la plantilla. Recuerda guardar la versión para aplicar el cambio en nuevas auditorías.`
        : ''" confirm-label="Eliminar" @confirm="handleConfirmDelete" />
  </div>
</template>
