<script setup lang="ts">
import type { ActionItem, ActionItemStatus, PhotoEvidence } from '~~/shared/types/audit'
import { canAuditAndReview, canUploadAfterEvidence } from '~~/shared/utils/permissions'

const store = useAuditStore()
const { isLoading } = useViewReady()

const statusFilter = ref<'ALL' | ActionItemStatus>('ALL')
const searchQuery = ref('')

const drafts = reactive<Record<string, { photosAfter: PhotoEvidence[]; managerNotes: string; reviewNotes: string }>>({})

function getDraft(item: ActionItem) {
  if (!drafts[item.id]) {
    drafts[item.id] = {
      photosAfter: [...item.photosAfter],
      managerNotes: item.managerNotes ?? '',
      reviewNotes: item.auditorReviewNotes ?? ''
    }
  }
  return drafts[item.id]!
}

const canUploadAfter = computed(() =>
  canUploadAfterEvidence(store.currentUser.role)
)

const canReview = computed(() =>
  canAuditAndReview(store.currentUser.role)
)

const filteredItems = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.visibleActionItems.filter((item) => {
    if (statusFilter.value !== 'ALL' && item.status !== statusFilter.value) return false
    if (!q) return true
    return (
      item.branchName.toLowerCase().includes(q)
      || item.itemTitle.toLowerCase().includes(q)
      || item.correctiveAction.toLowerCase().includes(q)
    )
  })
})

const pagination = usePagination(filteredItems, 5)
watch([searchQuery, statusFilter], () => pagination.resetPage())

const stats = computed(() => {
  const all = store.visibleActionItems
  return {
    total: all.length,
    open: all.filter(i => i.status === 'OPEN' || i.status === 'REJECTED').length,
    submitted: all.filter(i => i.status === 'SUBMITTED').length,
    approved: all.filter(i => i.status === 'APPROVED').length
  }
})

function submitEvidence(item: ActionItem) {
  const draft = getDraft(item)
  store.submitActionItemEvidence(item.id, {
    photosAfter: draft.photosAfter,
    managerNotes: draft.managerNotes || 'Corrección realizada en sucursal.'
  })
}

function handleReview(item: ActionItem, decision: 'APPROVED' | 'REJECTED') {
  const draft = getDraft(item)
  store.reviewActionItem(
    item.id,
    decision,
    draft.reviewNotes || (decision === 'APPROVED' ? 'Evidencia validada.' : 'Requiere evidencia más clara.')
  )
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="cards" />
  <div v-else class="space-y-6">
    <div>
      <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
        Compromisos y Subsanación
      </h1>
      <p class="text-sm text-[#8C8C8C] mt-1">
        Seguimiento de áreas de oportunidad con comparativa fotográfica del Antes y Después.
      </p>
    </div>

    <!-- Nodus KPI Bento Strip -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="nodus-card p-5">
        <p class="text-xs text-[#8C8C8C]">Total compromisos</p>
        <p class="text-[36px] font-light text-[#111111] tabular-nums leading-none mt-2">{{ stats.total }}</p>
      </div>
      <div class="nodus-card p-5">
        <div class="flex items-center justify-between">
          <p class="text-xs text-[#8C8C8C]">Pendientes sucursal</p>
          <span class="w-2.5 h-2.5 rounded-full bg-[#FFE11B]" />
        </div>
        <p class="text-[36px] font-light text-[#111111] tabular-nums leading-none mt-2">{{ stats.open }}</p>
      </div>
      <div class="nodus-card p-5">
        <div class="flex items-center justify-between">
          <p class="text-xs text-[#8C8C8C]">Por validar auditor</p>
          <span class="w-2.5 h-2.5 rounded-full bg-[#111111]" />
        </div>
        <p class="text-[36px] font-light text-[#111111] tabular-nums leading-none mt-2">{{ stats.submitted }}</p>
      </div>
      <div class="nodus-card p-5">
        <div class="flex items-center justify-between">
          <p class="text-xs text-[#8C8C8C]">Subsanados</p>
          <span class="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
        </div>
        <p class="text-[36px] font-light text-[#111111] tabular-nums leading-none mt-2">{{ stats.approved }}</p>
      </div>
    </div>

    <!-- Pill Filters + Search -->
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <div class="nodus-pill-bar inline-flex items-center gap-1 overflow-x-auto self-start">
        <button
          v-for="tab in [
            { value: 'ALL', label: 'Todos' },
            { value: 'OPEN', label: 'Pendientes' },
            { value: 'SUBMITTED', label: 'Por validar' },
            { value: 'APPROVED', label: 'Aprobados' }
          ]"
          :key="tab.value"
          type="button"
          class="px-4 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all cursor-pointer"
          :class="statusFilter === tab.value
            ? 'bg-white text-[#111111] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
            : 'text-[#666666] hover:text-[#111111]'"
          @click="statusFilter = tab.value as any"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="relative flex-1 max-w-md">
        <UIcon name="i-lucide-search" class="w-4 h-4 text-[#8C8C8C] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Buscar por sucursal, punto o acción correctiva..."
          class="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-[#E8E6E6] text-xs text-[#111111] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#111111]"
        >
      </div>
    </div>

    <!-- Commitments List -->
    <div v-if="filteredItems.length > 0" class="space-y-4">
      <div
        v-for="item in pagination.paginatedItems.value"
        :key="item.id"
        class="nodus-card p-5 sm:p-6 space-y-4"
      >
        <div class="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="text-xs font-medium px-3 py-1 rounded-full bg-[#111111] text-white">
                {{ item.branchName }}
              </span>
              <span
                class="text-xs font-medium px-3 py-1 rounded-full"
                :class="item.urgency === 'ALTA' ? 'bg-[#FFEBE5] text-[#FE6233]' : item.urgency === 'MEDIA' ? 'bg-[#FFF7CC] text-[#111111]' : 'bg-[#F1F0F0] text-[#555555]'"
              >
                Urgencia {{ item.urgency }}
              </span>
              <CommonHealthBadge :action-status="item.status" size="sm" />
            </div>
            <h2 class="text-lg font-medium text-[#111111] mt-2">{{ item.itemTitle }}</h2>
            <p class="text-xs text-[#8C8C8C]">{{ item.category }}</p>
          </div>

          <div class="text-xs text-[#8C8C8C] sm:text-right shrink-0">
            <p>Responsable: <strong class="text-[#111111] font-medium">{{ item.responsibleRole }}</strong></p>
            <p class="mt-0.5">Fecha límite: <strong class="text-[#111111] font-medium tabular-nums">{{ item.dueDate }}</strong></p>
          </div>
        </div>

        <div class="bg-[#F7F5F5] rounded-2xl p-3.5 text-xs text-[#111111]">
          <span class="text-[11px] font-medium text-[#8C8C8C] block mb-1">Acción correctiva solicitada</span>
          {{ item.correctiveAction }}
        </div>

        <!-- Before vs After Photo Comparison -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div class="border border-[#FE6233]/25 bg-[#FFF8F6] rounded-2xl p-4 space-y-2.5">
            <p class="text-xs font-medium text-[#111111] flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-[#FE6233] text-white flex items-center justify-center">
                <UIcon name="i-lucide-image" class="w-3 h-3" />
              </span>
              Evidencia ANTES (Hallazgo en auditoría)
            </p>
            <AuditPhotoUploadStrip
              v-if="item.photosBefore.length > 0"
              :photos="item.photosBefore"
              badge-text="ANTES"
              readonly
            />
            <p v-else class="text-xs text-[#8C8C8C] italic py-3">Sin fotografía adjunta en el hallazgo.</p>
          </div>

          <div class="border border-[#10B981]/40 bg-[#ECFDF5] rounded-2xl p-4 space-y-2.5">
            <p class="text-xs font-medium text-[#111111] flex items-center gap-2">
              <span class="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center">
                <UIcon name="i-lucide-check" class="w-3 h-3" />
              </span>
              Evidencia DESPUÉS (Subsanación)
            </p>

            <AuditPhotoUploadStrip
              :photos="getDraft(item).photosAfter"
              label="Foto Después"
              badge-text="DESPUÉS"
              :branch-name="item.branchName"
              :readonly="!canUploadAfter || item.status === 'APPROVED'"
              @update:photos="getDraft(item).photosAfter = $event"
            />

            <div v-if="canUploadAfter && item.status !== 'APPROVED'" class="space-y-2.5 pt-1">
              <textarea
                v-model="getDraft(item).managerNotes"
                rows="2"
                placeholder="Comentario del gerente sobre la corrección..."
                class="w-full min-h-[72px] px-3.5 py-2.5 rounded-2xl border border-[#DCE5C6] bg-white text-sm text-[#111111] placeholder:text-[#8C8C8C] focus:outline-none focus:border-[#111111]"
              />
              <button
                type="button"
                class="h-10 px-4 rounded-full bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                @click="submitEvidence(item)"
              >
                <UIcon name="i-lucide-upload" class="w-3.5 h-3.5" />
                {{ item.status === 'SUBMITTED' ? 'Actualizar evidencia enviada' : 'Enviar evidencia del Después' }}
              </button>
            </div>

            <p v-else-if="item.managerNotes" class="text-xs text-[#111111] bg-white rounded-xl p-2.5 border border-[#E8E6E6]">
              <strong class="text-[#555555]">Nota sucursal:</strong> {{ item.managerNotes }}
            </p>
          </div>
        </div>

        <!-- Auditor Validation Bar -->
        <div
          v-if="canReview && item.status === 'SUBMITTED'"
          class="bg-[#F7F5F5] border border-[#E8E6E6] rounded-2xl p-4 space-y-3"
        >
          <textarea
            v-model="getDraft(item).reviewNotes"
            rows="2"
            placeholder="Comentario de validación del auditor (opcional)..."
            class="w-full min-h-[72px] px-3.5 py-2.5 rounded-2xl border border-[#E8E6E6] bg-white text-sm text-[#111111] placeholder:text-[#8C8C8C] focus:outline-none focus:border-[#111111]"
          />
          <div class="flex items-center justify-end gap-2">
            <button
              type="button"
              class="h-10 px-4 rounded-full bg-white border border-[#FE6233] text-[#FE6233] hover:bg-[#FE6233] hover:text-white text-xs font-bold flex items-center justify-center transition-colors cursor-pointer"
              @click="handleReview(item, 'REJECTED')"
            >
              Rechazar
            </button>
            <button
              type="button"
              class="h-10 px-5 rounded-full bg-[#10B981] hover:bg-[#059669] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
              @click="handleReview(item, 'APPROVED')"
            >
              <UIcon name="i-lucide-check" class="w-3.5 h-3.5" />
              Aprobar subsanación
            </button>
          </div>
        </div>

        <p v-else-if="item.auditorReviewNotes" class="text-xs text-[#555555]">
          <strong class="text-[#111111]">Validación auditor:</strong> {{ item.auditorReviewNotes }}
        </p>
      </div>

      <div class="nodus-card overflow-hidden">
        <CommonTablePagination
          v-model:page="pagination.page.value"
          v-model:page-size="pagination.pageSize.value"
          :total-items="pagination.totalItems.value"
          :total-pages="pagination.totalPages.value"
          :range-start="pagination.rangeStart.value"
          :range-end="pagination.rangeEnd.value"
        />
      </div>
    </div>

    <div v-else class="nodus-card p-12 text-center">
      <span class="w-12 h-12 rounded-full bg-[#10B981] text-white flex items-center justify-center mx-auto mb-3">
        <UIcon name="i-lucide-check" class="w-6 h-6" />
      </span>
      <p class="text-sm font-medium text-[#111111]">Sin compromisos en esta vista</p>
      <p class="text-xs text-[#8C8C8C] mt-1">Todos los puntos filtrados están al corriente.</p>
    </div>
  </div>
</template>
