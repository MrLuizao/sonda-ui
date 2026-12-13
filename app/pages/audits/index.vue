<script setup lang="ts">
import type { Audit, VisitType } from '~~/shared/types/audit'
import { canAuditAndReview, canDeleteAudit } from '~~/shared/utils/permissions'

const store = useAuditStore()
const router = useRouter()
const { isLoading } = useViewReady()

const searchQuery = ref('')
const statusFilter = ref<'ALL' | 'IN_PROGRESS' | 'SIGNED'>('ALL')
const showNewModal = ref(false)
const auditToDelete = ref<Audit | null>(null)
const showDeleteModal = ref(false)

function canRemoveAudit(audit: Audit): boolean {
  return canDeleteAudit(store.currentUser.role, audit.status, store.currentUser.id, audit.auditorId)
}

function promptDeleteAudit(audit: Audit) {
  auditToDelete.value = audit
  showDeleteModal.value = true
}

function confirmDeleteAudit() {
  if (!auditToDelete.value) return
  store.deleteAudit(auditToDelete.value.id)
  auditToDelete.value = null
}

const newForm = reactive({
  branchId: store.visibleBranches[0]?.id ?? '',
  period: '2026-12',
  visitType: 'MENSUAL' as VisitType,
  auditDate: new Date().toISOString().slice(0, 10)
})

const canCreateAudit = computed(() =>
  canAuditAndReview(store.currentUser.role)
)

const filteredAudits = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.visibleAudits.filter((audit) => {
    if (statusFilter.value !== 'ALL' && audit.status !== statusFilter.value) return false
    if (!q) return true
    return (
      audit.branchSnapshot.name.toLowerCase().includes(q)
      || audit.folio.toLowerCase().includes(q)
      || audit.auditorName.toLowerCase().includes(q)
      || audit.branchSnapshot.city.toLowerCase().includes(q)
    )
  })
})

const pagination = usePagination(filteredAudits, 5)
watch([searchQuery, statusFilter], () => pagination.resetPage())

const selectedBranch = computed(() =>
  store.branches.find(b => b.id === newForm.branchId)
)

const branchSelectOptions = computed(() =>
  store.visibleBranches.map(b => ({
    label: `${b.name} — ${b.city} (${b.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor'})`,
    value: b.id
  }))
)

watch(() => store.visibleBranches, (list) => {
  if (!list.some(b => b.id === newForm.branchId)) {
    newForm.branchId = list[0]?.id ?? ''
  }
}, { immediate: true })

function handleCreateAudit() {
  if (!newForm.branchId) return
  const created = store.createAudit({
    branchId: newForm.branchId,
    period: newForm.period,
    visitType: newForm.visitType,
    auditDate: newForm.auditDate
  })
  showNewModal.value = false
  router.push(`/audits/${created.id}`)
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="cards" />
  <div v-else class="space-y-6">
    <!-- Nodus Header -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
      <div>
        <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
          Auditorías Operativas
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          Evaluaciones mensuales en piso con evidencias antes/después, firma táctil y exportación PDF.
        </p>
      </div>

      <button
        v-if="canCreateAudit"
        type="button"
        class="h-11 px-5 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer shrink-0"
        @click="showNewModal = true"
      >
        <UIcon name="i-lucide-plus" class="w-4 h-4" />
        <span>Nueva Auditoría</span>
      </button>
    </div>

    <!-- Centered Pill Tabs + Pill Search -->
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      <div class="nodus-pill-bar inline-flex items-center gap-1 self-start">
        <button
          v-for="opt in [
            { value: 'ALL', label: 'Todas' },
            { value: 'IN_PROGRESS', label: 'En curso' },
            { value: 'SIGNED', label: 'Firmadas' }
          ]"
          :key="opt.value"
          type="button"
          class="px-4 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer"
          :class="statusFilter === opt.value
            ? 'bg-white text-[#111111] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
            : 'text-[#666666] hover:text-[#111111]'"
          @click="statusFilter = opt.value as any"
        >
          {{ opt.label }}
        </button>
      </div>

      <div class="relative flex-1 max-w-md">
        <UIcon name="i-lucide-search" class="w-4 h-4 text-[#8C8C8C] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Buscar por sucursal, folio, ciudad o auditor..."
          class="w-full h-10 pl-10 pr-4 rounded-full bg-white border border-[#E8E6E6] text-xs text-[#111111] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#111111]"
        >
      </div>
    </div>

    <!-- Nodus Bento Audit Cards -->
    <div v-if="filteredAudits.length > 0" class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <NuxtLink
          v-for="audit in pagination.paginatedItems.value"
          :key="audit.id"
          :to="`/audits/${audit.id}`"
          class="nodus-card p-6 hover:border-[#111111]/30 flex flex-col justify-between gap-5 transition-all cursor-pointer group"
        >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <div class="flex items-center gap-2 flex-wrap">
              <span class="font-mono text-[11px] text-[#8C8C8C]">{{ audit.folio }}</span>
              <span class="text-[11px] px-2.5 py-0.5 rounded-full bg-[#F1F0F0] text-[#555555] font-medium">
                {{ audit.branchSnapshot.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }}
              </span>
              <span
                v-if="audit.summary.requiresEscalation"
                class="text-[11px] px-2.5 py-0.5 rounded-full bg-[#FE6233] text-white font-medium flex items-center gap-1"
              >
                <UIcon name="i-lucide-alert-triangle" class="w-3 h-3" />
                Escalamiento
              </span>
            </div>
            <h2 class="text-xl font-medium text-[#111111] mt-2 truncate">{{ audit.branchSnapshot.name }}</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">
              {{ audit.branchSnapshot.city }} · Gerente: {{ audit.branchSnapshot.managerName }}
            </p>
          </div>

          <div class="flex items-start gap-2.5 shrink-0">
            <div class="text-right">
              <p class="text-[32px] font-light text-[#111111] tabular-nums leading-none">
                {{ audit.summary.finalPercentage.toFixed(1) }}<span class="text-base text-[#8C8C8C] ml-0.5">%</span>
              </p>
              <div class="mt-2 flex justify-end">
                <CommonHealthBadge :health="audit.summary.healthStatus" size="sm" />
              </div>
            </div>
            <span class="w-9 h-9 rounded-full bg-[#F5F4F4] group-hover:bg-[#111111] group-hover:text-white flex items-center justify-center text-[#111111] transition-colors">
              <UIcon name="i-lucide-arrow-up-right" class="w-4 h-4" />
            </span>
          </div>
        </div>

        <!-- Progress Strip -->
        <div class="space-y-2">
          <div class="flex items-center justify-between text-xs text-[#8C8C8C]">
            <span>Checklist: <strong class="text-[#111111] font-medium tabular-nums">{{ audit.summary.answeredItems }}/{{ audit.summary.totalItems }}</strong></span>
            <span>Subsanado: <strong class="text-[#111111] font-medium tabular-nums">{{ audit.remediation.percentage.toFixed(0) }}%</strong></span>
          </div>
          <div class="h-2 w-full rounded-full bg-[#F1F0F0] overflow-hidden">
            <div
              class="h-full rounded-full transition-all"
              :class="audit.summary.finalPercentage >= 95 ? 'bg-[#10B981]' : audit.summary.finalPercentage >= 80 ? 'bg-[#FE6233]' : audit.summary.finalPercentage >= 70 ? 'bg-[#F59E0B]' : 'bg-[#E11D48]'"
              :style="{ width: `${Math.min(100, audit.summary.finalPercentage)}%` }"
            />
          </div>
        </div>

        <div class="pt-3 border-t border-[#F1F0F0] flex items-center justify-between gap-2 text-xs text-[#8C8C8C]">
          <span class="truncate">{{ audit.auditorName }} · {{ audit.auditDate }}</span>
          <div class="flex items-center gap-2 shrink-0">
            <span class="inline-flex items-center gap-1.5 font-medium text-[#111111]">
              <span
                class="w-2 h-2 rounded-full"
                :class="audit.managerSignature ? 'bg-[#10B981]' : 'bg-[#F59E0B]'"
              />
              {{ audit.managerSignature ? 'Firmada' : 'Pendiente firma' }}
            </span>
            <button
              v-if="canRemoveAudit(audit)"
              type="button"
              class="w-8 h-8 rounded-full hover:bg-[#FFF1F2] dark:hover:bg-[#E11D48]/15 text-[#8C8C8C] hover:text-[#E11D48] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="Eliminar auditoría"
              title="Eliminar auditoría"
              @click.prevent.stop="promptDeleteAudit(audit)"
            >
              <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
            </button>
          </div>
        </div>
      </NuxtLink>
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
      <UIcon name="i-lucide-clipboard-x" class="w-10 h-10 text-[#CCCCCC] mx-auto mb-3" />
      <p class="text-sm font-medium text-[#111111]">No se encontraron auditorías con este filtro</p>
      <p class="text-xs text-[#8C8C8C] mt-1">Ajusta la búsqueda o inicia una nueva evaluación operativa.</p>
    </div>

    <!-- Modal: New Audit (Nuxt UI) -->
    <UModal
      v-model:open="showNewModal"
      title="Iniciar Nueva Auditoría"
      :description="`${store.activeTemplate.name} (v${store.activeTemplate.version})`"
      :dismissible="false"
      :close="false"
    >
      <template #body>
        <form id="create-audit-form" class="space-y-4" @submit.prevent="handleCreateAudit">
          <UFormField label="Sucursal" required>
            <USelect
              v-model="newForm.branchId"
              :items="branchSelectOptions"
              value-key="value"
              size="md"
              class="w-full"
            />
            <template v-if="selectedBranch?.type === 'FOOD_COURT'" #hint>
              Food Court: Exterior y Sanitarios se pre-marcan en N/A.
            </template>
          </UFormField>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <UFormField label="Periodo (Mes)" required>
              <UInput v-model="newForm.period" type="month" required size="md" class="w-full" />
            </UFormField>
            <UFormField label="Fecha de visita" required>
              <UInput v-model="newForm.auditDate" type="date" required size="md" class="w-full" />
            </UFormField>
          </div>

          <UFormField label="Tipo de visita">
            <div class="nodus-pill-bar grid grid-cols-3 gap-1">
              <button
                v-for="vt in (['MENSUAL', 'REVISITA', 'EXTRAORDINARIA'] as VisitType[])"
                :key="vt"
                type="button"
                class="h-9 rounded-full text-xs font-medium transition-all cursor-pointer"
                :class="newForm.visitType === vt ? 'bg-white text-[#111111]' : 'text-[#666666]'"
                @click="newForm.visitType = vt"
              >
                {{ vt }}
              </button>
            </div>
          </UFormField>
        </form>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2.5 w-full">
          <UButton color="neutral" variant="soft" label="Cancelar" @click="showNewModal = false" />
          <UButton type="submit" form="create-audit-form" color="primary" class="font-bold !text-white" label="Comenzar evaluación" />
        </div>
      </template>
    </UModal>

    <CommonConfirmDeleteModal
      v-model:open="showDeleteModal"
      title="Eliminar auditoría"
      :description="auditToDelete ? `Se eliminará la auditoría ${auditToDelete.folio} (${auditToDelete.branchSnapshot.name}) y sus ${store.getActionItemsByAudit(auditToDelete.id).length} compromisos asociados en la nube.` : ''"
      confirm-label="Eliminar auditoría"
      @confirm="confirmDeleteAudit"
    />
  </div>
</template>
