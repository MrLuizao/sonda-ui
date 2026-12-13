<script setup lang="ts">
import type { ResponsibleRole, ScoreValue, UrgencyLevel, VisitType } from '~~/shared/types/audit'
import { calculateItemPoints } from '~~/shared/utils/scoring'
import { canAuditAndReview, canDeleteAudit } from '~~/shared/utils/permissions'

const route = useRoute()
const router = useRouter()
const store = useAuditStore()
const pdf = usePdfReports()
const { isLoading } = useViewReady()

const auditId = computed(() => String(route.params.id))
const audit = computed(() => store.getAuditById(auditId.value))
const actionItems = computed(() => store.getActionItemsByAudit(auditId.value))

const activeTab = ref<string>(audit.value?.templateSnapshot.areas[0]?.id ?? 'summary')
const showSignatureModal = ref(false)
const showExportMenu = ref(false)
const showEditMetaModal = ref(false)
const showDeleteAuditModal = ref(false)
const onlyIssuesFilter = ref(false)

const editMetaForm = reactive({
  auditDate: '',
  period: '',
  visitType: 'MENSUAL' as VisitType,
  auditorId: ''
})

const canRemoveCurrentAudit = computed(() =>
  audit.value
    ? canDeleteAudit(store.currentUser.role, audit.value.status, store.currentUser.id, audit.value.auditorId)
    : false
)

const auditorOptions = computed(() =>
  store.users
    .filter(u => u.role === 'auditor' || u.role === 'org_admin' || u.role === 'super_admin')
    .map(u => ({ label: u.name, value: u.id }))
)

function openEditMetaModal() {
  if (!audit.value) return
  editMetaForm.auditDate = audit.value.auditDate
  editMetaForm.period = audit.value.period
  editMetaForm.visitType = audit.value.visitType
  editMetaForm.auditorId = audit.value.auditorId
  showEditMetaModal.value = true
}

function handleSaveMeta() {
  if (!audit.value) return
  store.updateAuditMeta(audit.value.id, {
    auditDate: editMetaForm.auditDate,
    period: editMetaForm.period,
    visitType: editMetaForm.visitType,
    auditorId: editMetaForm.auditorId
  })
  showEditMetaModal.value = false
}

function handleDeleteCurrentAudit() {
  if (!audit.value) return
  store.deleteAudit(audit.value.id)
  router.push('/audits')
}

function goBack() {
  if (import.meta.client && window.history.state?.back && window.history.state.back !== '/login') {
    router.back()
  } else {
    router.push('/audits')
  }
}

watch(
  () => audit.value?.id,
  () => {
    const firstAreaId = audit.value?.templateSnapshot.areas[0]?.id
    if (!firstAreaId) return
    const validIds = new Set([
      ...audit.value!.templateSnapshot.areas.map(a => a.id),
      'penalties',
      'summary'
    ])
    if (!validIds.has(activeTab.value)) {
      activeTab.value = firstAreaId
    }
  },
  { immediate: true }
)

const mobileSectionItems = computed(() => {
  if (!audit.value) return []
  const areas = audit.value.summary.areaBreakdown.map(area => ({
    label: `${area.code}. ${area.name} (${area.answeredCount}/${area.totalCount})`,
    value: area.areaId
  }))
  return [
    ...areas,
    {
      label: `Penalizaciones críticas (${audit.value.appliedPenalties.length})`,
      value: 'penalties'
    },
    {
      label: 'Cierre y Firma del Gerente',
      value: 'summary'
    }
  ]
})

const canEdit = computed(() =>
  canAuditAndReview(store.currentUser.role)
)

const currentArea = computed(() =>
  audit.value?.templateSnapshot.areas.find(a => a.id === activeTab.value)
)

const groupedItems = computed(() => {
  if (!currentArea.value || !audit.value) return []
  const map = new Map<string, typeof currentArea.value.items>()
  for (const item of currentArea.value.items) {
    const resp = audit.value.responses[item.id]
    if (onlyIssuesFilter.value && (resp?.score === 5 || resp?.score === 'NA' || resp?.score === null)) {
      continue
    }
    const list = map.get(item.subcategory) ?? []
    list.push(item)
    map.set(item.subcategory, list)
  }
  return Array.from(map.entries())
})

const scoreButtons: Array<{ value: ScoreValue; label: string }> = [
  { value: 5, label: '5' },
  { value: 4, label: '4' },
  { value: 3, label: '3' },
  { value: 2, label: '2' },
  { value: 1, label: '1' },
  { value: 0, label: '0' },
  { value: 'NA', label: 'N/A' }
]

function setScore(itemId: string, score: ScoreValue) {
  if (!audit.value || !canEdit.value) return
  store.updateItemResponse(audit.value.id, itemId, { score })
}

function markUnansweredAreaAsFive() {
  if (!audit.value || !currentArea.value || !canEdit.value) return
  for (const item of currentArea.value.items) {
    const resp = audit.value.responses[item.id]
    if (!resp || resp.score === null || resp.score === undefined) {
      store.updateItemResponse(audit.value.id, item.id, { score: 5 })
    }
  }
}

function isPenaltyApplied(penaltyId: string): boolean {
  return Boolean(audit.value?.appliedPenalties.some(p => p.penaltyId === penaltyId))
}

function getAppliedPenalty(penaltyId: string) {
  return audit.value?.appliedPenalties.find(p => p.penaltyId === penaltyId)
}

function getScoreBtnClass(current: ScoreValue | null | undefined, option: ScoreValue) {
  if (current !== option) {
    return 'bg-[#F7F5F5] border-transparent text-[#555555] hover:bg-[#EAE8E8] hover:text-[#111111]'
  }
  if (option === 5) return 'bg-[#10B981] border-[#10B981] text-white'
  if (option === 4) return 'bg-[#FE6233] border-[#FE6233] text-white'
  if (option === 3 || option === 2) return 'bg-[#F59E0B] border-[#F59E0B] text-[#111111]'
  if (option === 1 || option === 0) return 'bg-[#E11D48] border-[#E11D48] text-white'
  return 'bg-[#555555] border-[#555555] text-white'
}

const strengthsText = computed({
  get: () => audit.value?.strengths.join('\n') ?? '',
  set: (val: string) => {
    if (!audit.value) return
    store.updateAuditNotes(audit.value.id, {
      strengths: val.split('\n').map(s => s.trim()).filter(Boolean)
    })
  }
})

const opportunitiesText = computed({
  get: () => audit.value?.opportunities.join('\n') ?? '',
  set: (val: string) => {
    if (!audit.value) return
    store.updateAuditNotes(audit.value.id, {
      opportunities: val.split('\n').map(s => s.trim()).filter(Boolean)
    })
  }
})
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="audit" />
  <div v-else-if="audit" class="space-y-6">
    <!-- Nodus Audit Header Card -->
    <div class="nodus-card p-5 sm:p-6 space-y-5">
      <div class="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div class="min-w-0">
          <div class="flex items-center gap-2 text-xs text-[#8C8C8C] mb-1.5">
            <button
              type="button"
              class="hover:text-[#111111] flex items-center gap-1 font-medium cursor-pointer"
              @click="goBack"
            >
              <UIcon name="i-lucide-arrow-left" class="w-3.5 h-3.5" />
              <span>Volver</span>
            </button>
            <span>/</span>
            <span class="font-mono">{{ audit.folio }}</span>
            <span>·</span>
            <span>{{ audit.auditDate }}</span>
          </div>
          <div class="flex items-center gap-3 flex-wrap">
            <h1 class="text-2xl sm:text-3xl font-normal tracking-tight text-[#111111]">{{ audit.branchSnapshot.name }}</h1>
            <CommonHealthBadge :health="audit.summary.healthStatus" />
          </div>
          <p class="text-xs text-[#8C8C8C] mt-1">
            {{ audit.branchSnapshot.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }} ·
            Gerente: {{ audit.branchSnapshot.managerName }} ·
            Franquiciatario: {{ audit.branchSnapshot.franchiseeName }}
          </p>
        </div>

        <!-- Live Luminous Score + Export Menu -->
        <div class="flex items-center justify-between md:justify-end gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-[#F1F0F0]">
          <div class="nodus-lime-callout rounded-2xl px-4 py-2 text-right">
            <p class="text-[28px] font-normal text-[#111111] tabular-nums leading-none">
              {{ audit.summary.finalPercentage.toFixed(1) }}<span class="text-sm text-[#FE6233] ml-0.5">%</span>
            </p>
            <p class="text-[10px] font-medium text-[#8C8C8C] tabular-nums mt-1">
              {{ audit.summary.finalPoints.toFixed(1) }} / {{ audit.summary.baseMaxApplicable.toFixed(1) }} pts
              <span v-if="audit.summary.penaltiesTotal < 0" class="text-[#E11D48] font-bold">
                ({{ audit.summary.penaltiesTotal }})
              </span>
            </p>
          </div>

          <div class="flex items-center gap-2">
            <button
              v-if="canEdit"
              type="button"
              class="w-10 h-10 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Editar datos de auditoría"
              title="Editar datos de auditoría"
              @click="openEditMetaModal"
            >
              <UIcon name="i-lucide-pencil" class="w-4 h-4" />
            </button>

            <button
              v-if="canRemoveCurrentAudit"
              type="button"
              class="w-10 h-10 rounded-full bg-[#F5F4F4] hover:bg-[#E11D48] hover:text-white text-[#E11D48] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              aria-label="Eliminar auditoría"
              title="Eliminar auditoría"
              @click="showDeleteAuditModal = true"
            >
              <UIcon name="i-lucide-trash-2" class="w-4 h-4" />
            </button>

            <div class="relative">
              <button
                type="button"
                class="h-11 px-4 rounded-full bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
                @click="showExportMenu = !showExportMenu"
              >
                <UIcon name="i-lucide-file-down" class="w-4 h-4" />
                <span>PDF / Enviar</span>
              </button>

            <div
              v-if="showExportMenu"
              class="fixed inset-0 z-30"
              @click="showExportMenu = false"
            />

            <div
              v-if="showExportMenu"
              class="absolute right-0 top-13 w-68 bg-white border border-[#E8E6E6] rounded-3xl p-2 z-40 shadow-xl space-y-1"
            >
              <button
                type="button"
                class="w-full text-left px-3.5 py-2.5 rounded-2xl hover:bg-[#F7F5F5] text-xs text-[#111111] flex items-center gap-3 cursor-pointer"
                @click="showExportMenu = false; pdf.downloadCommitmentsPdf(audit, actionItems)"
              >
                <span class="w-8 h-8 rounded-full bg-[#FFE11B] flex items-center justify-center shrink-0">
                  <UIcon name="i-lucide-file-check-2" class="w-4 h-4 text-[#111111]" />
                </span>
                <div>
                  <p class="font-medium">PDF Compromisos</p>
                  <p class="text-[11px] text-[#8C8C8C]">Fotos Antes/Después y firma</p>
                </div>
              </button>

              <button
                type="button"
                class="w-full text-left px-3.5 py-2.5 rounded-2xl hover:bg-[#F7F5F5] text-xs text-[#111111] flex items-center gap-3 cursor-pointer"
                @click="showExportMenu = false; pdf.downloadFullChecklistPdf(audit)"
              >
                <span class="w-8 h-8 rounded-full bg-[#FE6233] flex items-center justify-center shrink-0">
                  <UIcon name="i-lucide-list-checks" class="w-4 h-4 text-white" />
                </span>
                <div>
                  <p class="font-medium">PDF Listado de Puntos</p>
                  <p class="text-[11px] text-[#8C8C8C]">75 puntos para franquiciatarios</p>
                </div>
              </button>

              <button
                type="button"
                class="w-full text-left px-3.5 py-2.5 rounded-2xl hover:bg-[#F7F5F5] text-xs text-[#111111] flex items-center gap-3 cursor-pointer"
                @click="showExportMenu = false; pdf.downloadComplianceNoticePdf(audit, actionItems)"
              >
                <span class="w-8 h-8 rounded-full bg-[#FE6233] flex items-center justify-center shrink-0">
                  <UIcon name="i-lucide-file-warning" class="w-4 h-4 text-white" />
                </span>
                <div>
                  <p class="font-medium">PDF Oficio Incumplimiento</p>
                  <p class="text-[11px] text-[#8C8C8C]">Carta formal de evidencias</p>
                </div>
              </button>

              <div class="border-t border-[#F1F0F0] my-1" />

              <button
                type="button"
                class="w-full text-left px-3.5 py-2.5 rounded-2xl hover:bg-[#ECFCD8] text-xs font-medium text-[#111111] flex items-center gap-3 cursor-pointer"
                @click="showExportMenu = false; pdf.shareOpportunitiesWhatsApp(audit, actionItems)"
              >
                <UIcon name="i-lucide-send" class="w-4 h-4 text-[#111111] shrink-0" />
                <span>Enviar áreas por WhatsApp</span>
              </button>
            </div>
          </div>
          </div>
        </div>
      </div>

      <!-- Escalation Alert -->
      <div
        v-if="audit.summary.requiresEscalation"
        class="bg-[#FFEBE5] border border-[#FE6233]/40 rounded-2xl px-4 py-3 flex items-start gap-3 text-xs text-[#111111]"
      >
        <span class="w-6 h-6 rounded-full bg-[#FE6233] text-white flex items-center justify-center shrink-0 mt-0.5">
          <UIcon name="i-lucide-alert-triangle" class="w-3.5 h-3.5" />
        </span>
        <div>
          <p class="font-semibold">Escalamiento inmediato a Dirección y Gerencia de Franquicias</p>
          <p class="text-[#555555] mt-0.5">Las penalizaciones críticas acumuladas ({{ audit.summary.penaltiesTotal }} pts) alcanzaron el umbral de -20 puntos.</p>
        </div>
      </div>

      <!-- Mobile Section Selector (Nuxt UI Select + Quick Jump Buttons) -->
      <div class="md:hidden space-y-2.5">
        <div class="space-y-1">
          <label class="block text-[11px] font-medium text-[#8C8C8C] px-1">
            Sección de auditoría
          </label>
          <USelect
            v-model="activeTab"
            :items="mobileSectionItems"
            value-key="value"
            size="lg"
            icon="i-lucide-layers"
            class="w-full"
          />
        </div>

        <div class="grid grid-cols-2 gap-2">
          <button
            type="button"
            class="h-10 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            :class="activeTab === 'penalties'
              ? 'bg-[#FE6233] border-[#FE6233] text-white'
              : 'bg-[#F7F5F5] border-[#E8E6E6] text-[#FE6233]'"
            @click="activeTab = 'penalties'"
          >
            <UIcon name="i-lucide-alert-octagon" class="w-3.5 h-3.5 shrink-0" />
            <span>Penalizaciones</span>
            <span
              v-if="audit.appliedPenalties.length > 0"
              class="px-1.5 py-0.5 rounded-full text-[10px] font-bold tabular-nums"
              :class="activeTab === 'penalties' ? 'bg-white text-[#FE6233]' : 'bg-[#FE6233] text-white'"
            >
              {{ audit.appliedPenalties.length }}
            </span>
          </button>

          <button
            type="button"
            class="h-10 px-3 rounded-2xl border text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            :class="activeTab === 'summary'
              ? 'bg-[#111111] border-[#111111] text-white'
              : 'bg-[#F7F5F5] border-[#E8E6E6] text-[#111111]'"
            @click="activeTab = 'summary'"
          >
            <UIcon name="i-lucide-file-signature" class="w-3.5 h-3.5 shrink-0" />
            <span>Cierre y Firma</span>
          </button>
        </div>
      </div>

      <!-- Desktop Nodus Pill Area Navigation -->
      <div class="hidden md:flex nodus-pill-bar items-center gap-1 overflow-x-auto">
        <button
          v-for="area in audit.summary.areaBreakdown"
          :key="area.areaId"
          type="button"
          class="h-9 px-3.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-2 transition-all cursor-pointer shrink-0"
          :class="activeTab === area.areaId
            ? 'bg-white text-[#111111] shadow-[0_1px_4px_rgba(0,0,0,0.06)]'
            : 'text-[#666666] hover:text-[#111111]'"
          @click="activeTab = area.areaId"
        >
          <span>{{ area.code }}. {{ area.name }}</span>
          <span
            class="px-1.5 py-0.5 rounded-full text-[10px] tabular-nums"
            :class="activeTab === area.areaId ? 'bg-[#FE6233] text-white font-semibold' : 'bg-[#E5E3E3] text-[#555555]'"
          >
            {{ area.answeredCount }}/{{ area.totalCount }}
          </span>
        </button>

        <button
          type="button"
          class="h-9 px-3.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          :class="activeTab === 'penalties'
            ? 'bg-[#FE6233] text-white'
            : 'text-[#FE6233] hover:bg-white/70'"
          @click="activeTab = 'penalties'"
        >
          <UIcon name="i-lucide-alert-octagon" class="w-3.5 h-3.5" />
          <span>Penalizaciones</span>
          <span v-if="audit.appliedPenalties.length > 0" class="px-1.5 py-0.5 rounded-full bg-white text-[#FE6233] text-[10px] font-bold tabular-nums">
            {{ audit.appliedPenalties.length }}
          </span>
        </button>

        <button
          type="button"
          class="h-9 px-3.5 rounded-full text-xs font-medium whitespace-nowrap flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          :class="activeTab === 'summary'
            ? 'bg-[#111111] text-white'
            : 'text-[#666666] hover:text-[#111111]'"
          @click="activeTab = 'summary'"
        >
          <UIcon name="i-lucide-file-signature" class="w-3.5 h-3.5" />
          <span>Cierre y Firma</span>
        </button>
      </div>
    </div>

    <!-- Checklist Area Panel -->
    <div v-if="currentArea" class="space-y-4">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="text-xl font-medium text-[#111111]">{{ currentArea.code }}. {{ currentArea.name }}</h2>
          <p class="text-xs text-[#8C8C8C]">
            Califica de 0 a 5 o N/A. Cualquier punto menor a 5 genera un compromiso automático.
          </p>
        </div>

        <div class="flex items-center gap-2">
          <button
            type="button"
            class="h-9 px-4 rounded-full border text-xs font-medium transition-colors cursor-pointer"
            :class="onlyIssuesFilter ? 'bg-[#FFE11B] border-[#FFE11B] text-[#111111]' : 'bg-white border-[#E8E6E6] text-[#555555]'"
            @click="onlyIssuesFilter = !onlyIssuesFilter"
          >
            {{ onlyIssuesFilter ? 'Mostrando solo hallazgos' : 'Filtrar hallazgos (<5)' }}
          </button>

          <button
            v-if="canEdit"
            type="button"
            class="h-9 px-4 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold flex items-center justify-center cursor-pointer"
            @click="markUnansweredAreaAsFive"
          >
            Marcar pendientes en 5
          </button>
        </div>
      </div>

      <div v-for="[subcategory, items] in groupedItems" :key="subcategory" class="space-y-3">
        <h3 class="text-xs font-medium text-[#8C8C8C] px-2">
          {{ subcategory }}
        </h3>

        <div
          v-for="item in items"
          :key="item.id"
          class="nodus-card p-5 space-y-3.5 transition-all"
          :class="typeof audit.responses[item.id]?.score === 'number' && (audit.responses[item.id]?.score as number) < 5
            ? 'border-[#FE6233]/40'
            : ''"
        >
          <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div class="min-w-0 flex-1">
              <p class="text-[14px] font-medium text-[#111111] leading-snug">{{ item.title }}</p>
              <p class="text-xs text-[#8C8C8C] mt-1 tabular-nums">
                Valor máx: {{ item.maxPoints.toFixed(1) }} pts
                <template v-if="audit.responses[item.id]?.score !== null && audit.responses[item.id]?.score !== undefined">
                  · Obtenido:
                  <strong class="text-[#111111] font-medium">
                    {{ audit.responses[item.id]?.score === 'NA' ? 'N/A' : `${calculateItemPoints(audit.responses[item.id]?.score, item.maxPoints).obtained.toFixed(1)} pts` }}
                  </strong>
                </template>
              </p>
            </div>

            <!-- 44x44 Circular/Pill Touch Score Buttons -->
            <div class="flex items-center gap-1.5 flex-wrap shrink-0">
              <button
                v-for="btn in scoreButtons"
                :key="String(btn.value)"
                type="button"
                :disabled="!canEdit || (btn.value === 'NA' && !item.allowNA)"
                class="min-w-[42px] h-11 px-2.5 rounded-full border text-xs font-semibold transition-all tabular-nums"
                :class="[
                  getScoreBtnClass(audit.responses[item.id]?.score, btn.value),
                  (!canEdit || (btn.value === 'NA' && !item.allowNA)) ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'
                ]"
                @click="setScore(item.id, btn.value)"
              >
                {{ btn.label }}
              </button>
            </div>
          </div>

          <!-- Inline Action Item / Before Photo Drawer -->
          <div
            v-if="typeof audit.responses[item.id]?.score === 'number' && (audit.responses[item.id]?.score as number) < 5"
            class="bg-[#FAF8F7] border border-[#EFECEB] rounded-2xl p-4 space-y-3"
          >
            <div class="flex items-center justify-between gap-2 flex-wrap">
              <span class="text-xs font-semibold text-[#111111] flex items-center gap-2 min-w-0">
                <span class="w-5 h-5 rounded-full bg-[#FE6233] text-white flex items-center justify-center shrink-0">
                  <UIcon name="i-lucide-camera" class="w-3 h-3" />
                </span>
                <span class="leading-snug">Área de oportunidad y evidencia</span>
              </span>
              <span class="text-[11px] px-3 py-1 rounded-full bg-[#FFE11B] text-[#111111] font-semibold whitespace-nowrap shrink-0">
                Plan de Acción
              </span>
            </div>

            <textarea
              :value="audit.responses[item.id]?.observation ?? ''"
              :disabled="!canEdit"
              rows="2"
              placeholder="Describe el hallazgo y la acción correctiva requerida..."
              class="w-full px-3.5 py-2.5 rounded-2xl border border-[#E8E6E6] bg-white text-xs text-[#111111] focus:outline-none focus:border-[#111111]"
              @input="store.updateItemResponse(audit.id, item.id, { observation: ($event.target as HTMLTextAreaElement).value })"
            />

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label class="block text-[11px] font-medium text-[#8C8C8C] mb-1">Responsable</label>
                <select
                  :value="audit.responses[item.id]?.responsibleRole ?? 'GERENTE'"
                  :disabled="!canEdit"
                  class="w-full h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-medium"
                  @change="store.updateItemResponse(audit.id, item.id, { responsibleRole: ($event.target as HTMLSelectElement).value as ResponsibleRole })"
                >
                  <option value="GERENTE">Gerente</option>
                  <option value="COCINA">Cocina</option>
                  <option value="CAJA">Caja / Mostrador</option>
                  <option value="MKT">Marketing</option>
                  <option value="FRANQUICIATARIO">Franquiciatario</option>
                </select>
              </div>

              <div>
                <label class="block text-[11px] font-medium text-[#8C8C8C] mb-1">Urgencia</label>
                <select
                  :value="audit.responses[item.id]?.urgency ?? 'MEDIA'"
                  :disabled="!canEdit"
                  class="w-full h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-medium"
                  @change="store.updateItemResponse(audit.id, item.id, { urgency: ($event.target as HTMLSelectElement).value as UrgencyLevel })"
                >
                  <option value="ALTA">Alta</option>
                  <option value="MEDIA">Media</option>
                  <option value="BAJA">Baja</option>
                </select>
              </div>

              <div>
                <label class="block text-[11px] font-medium text-[#8C8C8C] mb-1">Fecha compromiso</label>
                <input
                  type="date"
                  :value="audit.responses[item.id]?.dueDate ?? ''"
                  :disabled="!canEdit"
                  class="w-full h-9 px-3 rounded-full border border-[#E8E6E6] bg-white text-xs font-medium"
                  @change="store.updateItemResponse(audit.id, item.id, { dueDate: ($event.target as HTMLInputElement).value })"
                >
              </div>
            </div>

            <AuditPhotoUploadStrip
              :photos="audit.responses[item.id]?.photosBefore ?? []"
              label="Foto Antes"
              badge-text="ANTES"
              :branch-name="audit.branchSnapshot.name"
              :readonly="!canEdit"
              @update:photos="store.updateItemResponse(audit.id, item.id, { photosBefore: $event })"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Critical Penalties Tab -->
    <div v-else-if="activeTab === 'penalties'" class="space-y-4">
      <div>
        <h2 class="text-xl font-medium text-[#111111]">Penalizaciones Críticas</h2>
        <p class="text-xs text-[#8C8C8C]">
          Acumulables. Al alcanzar -20 puntos se activa escalamiento inmediato a Dirección.
        </p>
      </div>

      <div class="space-y-3">
        <div
          v-for="pen in audit.templateSnapshot.criticalPenalties.filter(p => p.active)"
          :key="pen.id"
          class="nodus-card p-5 space-y-3"
          :class="isPenaltyApplied(pen.id) ? 'border-[#FE6233]' : ''"
        >
          <div class="flex items-start justify-between gap-3">
            <label class="flex items-start gap-3 cursor-pointer flex-1">
              <input
                type="checkbox"
                :checked="isPenaltyApplied(pen.id)"
                :disabled="!canEdit"
                class="mt-1 w-5 h-5 rounded-md border-[#E8E6E6] accent-[#FE6233] cursor-pointer"
                @change="store.toggleCriticalPenalty(audit.id, pen.id)"
              >
              <div>
                <p class="text-sm font-medium text-[#111111]">{{ pen.title }}</p>
                <span class="inline-block mt-1 px-2.5 py-0.5 rounded-full bg-[#FFEBE5] text-[#FE6233] text-xs font-semibold tabular-nums">
                  {{ pen.points }} puntos
                </span>
              </div>
            </label>
          </div>

          <div v-if="isPenaltyApplied(pen.id)" class="pl-8 space-y-3">
            <textarea
              :value="getAppliedPenalty(pen.id)?.observation ?? ''"
              :disabled="!canEdit"
              rows="2"
              placeholder="Detalla la evidencia y acción correctiva inmediata..."
              class="w-full px-3.5 py-2.5 rounded-2xl border border-[#E8E6E6] bg-[#FAF8F7] text-xs"
              @input="store.updateAppliedPenalty(audit.id, pen.id, { observation: ($event.target as HTMLTextAreaElement).value })"
            />
            <AuditPhotoUploadStrip
              :photos="getAppliedPenalty(pen.id)?.photosBefore ?? []"
              label="Foto Crítica"
              badge-text="CRÍTICA"
              :branch-name="audit.branchSnapshot.name"
              :readonly="!canEdit"
              @update:photos="store.updateAppliedPenalty(audit.id, pen.id, { photosBefore: $event })"
            />
          </div>
        </div>
      </div>
    </div>

    <!-- Summary & Signature Tab -->
    <div v-else-if="activeTab === 'summary'" class="space-y-5">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div class="nodus-card p-6 space-y-4">
          <h2 class="text-base font-medium text-[#111111]">Desglose por Área</h2>
          <div class="space-y-3.5">
            <div v-for="bd in audit.summary.areaBreakdown" :key="bd.areaId" class="space-y-1.5">
              <div class="flex items-center justify-between text-xs">
                <span class="font-medium text-[#111111]">{{ bd.code }}. {{ bd.name }}</span>
                <span class="font-mono text-[#555555] tabular-nums">
                  {{ bd.obtained.toFixed(1) }} / {{ bd.maxApplicable.toFixed(1) }} pts ({{ bd.percentage.toFixed(1) }}%)
                </span>
              </div>
              <div class="h-2.5 rounded-full bg-[#F1F0F0] overflow-hidden">
                <div
                  class="h-full rounded-full"
                  :class="bd.percentage >= 90 ? 'bg-[#10B981]' : bd.percentage >= 75 ? 'bg-[#F59E0B]' : 'bg-[#E11D48]'"
                  :style="{ width: `${Math.min(100, bd.percentage)}%` }"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="nodus-card p-6 flex flex-col justify-between gap-4">
          <div>
            <h2 class="text-base font-medium text-[#111111]">Firma Digital del Gerente</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">
              Confirma la revisión de los resultados y los {{ actionItems.length }} compromisos generados.
            </p>
          </div>

          <div
            v-if="audit.managerSignature"
            class="border border-[#10B981]/50 bg-[#ECFDF5] rounded-2xl p-4 space-y-2"
          >
            <img
              :src="audit.managerSignature.dataUrl"
              alt="Firma digital del gerente"
              class="h-24 mx-auto object-contain bg-white rounded-xl border border-[#ECEAEA] px-3"
            >
            <div class="text-center">
              <p class="text-sm font-medium text-[#111111]">{{ audit.managerSignature.name }}</p>
              <p class="text-xs text-[#555555]">
                {{ audit.managerSignature.role }} · {{ audit.managerSignature.signedAt.slice(0, 16).replace('T', ' ') }}
              </p>
            </div>
          </div>

          <div v-else class="border-2 border-dashed border-[#E8E6E6] rounded-2xl p-6 text-center">
            <UIcon name="i-lucide-pen-tool" class="w-8 h-8 text-[#CCCCCC] mx-auto mb-2" />
            <p class="text-xs text-[#8C8C8C]">Aún no se ha recabado la firma del gerente</p>
          </div>

          <button
            type="button"
            class="w-full h-11 rounded-full bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
            @click="showSignatureModal = true"
          >
            <UIcon name="i-lucide-file-signature" class="w-4 h-4" />
            {{ audit.managerSignature ? 'Actualizar firma del gerente' : 'Recabar firma del gerente' }}
          </button>
        </div>
      </div>

      <div class="nodus-card p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-xs font-medium text-[#555555] mb-1.5">Fortalezas principales (una por línea)</label>
          <textarea
            v-model="strengthsText"
            :disabled="!canEdit"
            rows="3"
            placeholder="Ej. Excelente atención en mostrador..."
            class="w-full px-3.5 py-2.5 rounded-2xl border border-[#E8E6E6] bg-[#FAF8F7] text-xs"
          />
        </div>
        <div>
          <label class="block text-xs font-medium text-[#555555] mb-1.5">Oportunidades prioritarias (una por línea)</label>
          <textarea
            v-model="opportunitiesText"
            :disabled="!canEdit"
            rows="3"
            placeholder="Ej. Reforzar limpieza de mesa fría..."
            class="w-full px-3.5 py-2.5 rounded-2xl border border-[#E8E6E6] bg-[#FAF8F7] text-xs"
          />
        </div>
      </div>
    </div>

    <AuditSignaturePadModal
      v-model:open="showSignatureModal"
      :default-name="audit.branchSnapshot.managerName"
      @save="store.saveManagerSignature(audit.id, $event)"
    />

    <!-- Edit Audit Metadata Modal -->
    <UModal
      v-model:open="showEditMetaModal"
      title="Editar datos de la auditoría"
      :description="`${audit.folio} · ${audit.branchSnapshot.name}`"
      :dismissible="false"
      :close="false"
    >
      <template #body>
        <form id="edit-audit-meta-form" class="space-y-4" @submit.prevent="handleSaveMeta">
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <UFormField label="Periodo" required>
              <UInput v-model="editMetaForm.period" type="month" class="w-full" />
            </UFormField>
            <UFormField label="Fecha de visita" required>
              <UInput v-model="editMetaForm.auditDate" type="date" class="w-full" />
            </UFormField>
          </div>

          <UFormField label="Supervisor / Evaluador">
            <USelect
              v-model="editMetaForm.auditorId"
              :items="auditorOptions"
              value-key="value"
              class="w-full"
            />
          </UFormField>

          <UFormField label="Tipo de visita">
            <div class="nodus-pill-bar grid grid-cols-3 gap-1">
              <button
                v-for="vt in (['MENSUAL', 'REVISITA', 'EXTRAORDINARIA'] as VisitType[])"
                :key="vt"
                type="button"
                class="h-9 rounded-full text-xs font-medium transition-all cursor-pointer"
                :class="editMetaForm.visitType === vt ? 'bg-white text-[#111111]' : 'text-[#666666]'"
                @click="editMetaForm.visitType = vt"
              >
                {{ vt }}
              </button>
            </div>
          </UFormField>
        </form>
      </template>

      <template #footer>
        <div class="flex justify-end gap-2.5 w-full">
          <UButton color="neutral" variant="soft" label="Cancelar" @click="showEditMetaModal = false" />
          <UButton type="submit" form="edit-audit-meta-form" color="primary" class="font-bold !text-white" label="Guardar cambios" />
        </div>
      </template>
    </UModal>

    <CommonConfirmDeleteModal
      v-model:open="showDeleteAuditModal"
      title="Eliminar auditoría"
      :description="`Se eliminará permanentemente la auditoría ${audit.folio} (${audit.branchSnapshot.name}) y sus ${actionItems.length} compromisos asociados en Firestore.`"
      confirm-label="Eliminar auditoría"
      @confirm="handleDeleteCurrentAudit"
    />
  </div>

  <div v-else class="nodus-card p-12 text-center">
    <p class="text-sm font-medium text-[#111111]">Auditoría no encontrada</p>
    <NuxtLink to="/audits" class="inline-block mt-3 text-xs font-medium text-[#FE6233] hover:underline">
      Volver al listado
    </NuxtLink>
  </div>
</template>
