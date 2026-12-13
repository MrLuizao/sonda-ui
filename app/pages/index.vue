<script setup lang="ts">
import type { Branch } from '~~/shared/types/audit'

const store = useAuditStore()
const router = useRouter()
const { isLoading } = useViewReady()
const detailBranch = ref<Branch | null>(null)
const showBranchDetail = ref(false)

function openBranchDetail(branch: Branch) {
  detailBranch.value = branch
  showBranchDetail.value = true
}

const periodFilter = ref('2026-12')
const periodPopoverOpen = ref(false)
const pickerYear = ref(2026)

const MONTH_LABELS = [
  { short: 'Ene', full: 'Enero' },
  { short: 'Feb', full: 'Febrero' },
  { short: 'Mar', full: 'Marzo' },
  { short: 'Abr', full: 'Abril' },
  { short: 'May', full: 'Mayo' },
  { short: 'Jun', full: 'Junio' },
  { short: 'Jul', full: 'Julio' },
  { short: 'Ago', full: 'Agosto' },
  { short: 'Sep', full: 'Septiembre' },
  { short: 'Oct', full: 'Octubre' },
  { short: 'Nov', full: 'Noviembre' },
  { short: 'Dic', full: 'Diciembre' }
] as const

const formattedPeriodLabel = computed(() => {
  const [y, m] = periodFilter.value.split('-').map(Number)
  const monthName = MONTH_LABELS[(m || 1) - 1]?.full ?? 'Mes'
  return `${monthName} ${y || 2026}`
})

function selectPeriodMonth(monthIndex: number) {
  const mm = String(monthIndex + 1).padStart(2, '0')
  periodFilter.value = `${pickerYear.value}-${mm}`
  periodPopoverOpen.value = false
}

function isSelectedMonth(monthIndex: number) {
  const mm = String(monthIndex + 1).padStart(2, '0')
  return periodFilter.value === `${pickerYear.value}-${mm}`
}
const ownershipFilter = ref<'ALL' | 'FRANQUICIA' | 'PROPIA'>('ALL')
const searchQuery = ref('')
const selectedAreaIdx = ref(1)

const periodAudits = computed(() =>
  store.visibleAudits.filter(a => a.period === periodFilter.value)
)

const branchRows = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return store.visibleBranches
    .filter((b) => {
      if (ownershipFilter.value !== 'ALL' && b.ownership !== ownershipFilter.value) return false
      if (!q) return true
      return (
        b.name.toLowerCase().includes(q)
        || b.city.toLowerCase().includes(q)
        || b.assignedAuditorName.toLowerCase().includes(q)
      )
    })
    .map((branch) => {
      const audit = periodAudits.value.find(a => a.branchId === branch.id)
      return { branch, audit }
    })
    .sort((a, b) => {
      const scoreA = a.audit?.summary.finalPercentage ?? -1
      const scoreB = b.audit?.summary.finalPercentage ?? -1
      return scoreB - scoreA
    })
})

const branchesPagination = usePagination(branchRows, 5)
watch([searchQuery, ownershipFilter], () => branchesPagination.resetPage())

const globalAvg = computed(() => {
  if (periodAudits.value.length === 0) return 0
  return periodAudits.value.reduce((s, a) => s + a.summary.finalPercentage, 0) / periodAudits.value.length
})

const franchiseAvg = computed(() => {
  const list = periodAudits.value.filter(a => a.branchSnapshot.ownership === 'FRANQUICIA')
  if (list.length === 0) return 0
  return list.reduce((s, a) => s + a.summary.finalPercentage, 0) / list.length
})

const ownAvg = computed(() => {
  const list = periodAudits.value.filter(a => a.branchSnapshot.ownership === 'PROPIA')
  if (list.length === 0) return 0
  return list.reduce((s, a) => s + a.summary.finalPercentage, 0) / list.length
})

const remediationStats = computed(() => {
  const items = store.visibleActionItems
  const total = items.length
  const approved = items.filter(i => i.status === 'APPROVED').length
  const submitted = items.filter(i => i.status === 'SUBMITTED').length
  const pending = Math.max(0, total - approved - submitted)
  const pct = total === 0 ? 100 : Math.round((approved / total) * 100)
  const approvedPct = total === 0 ? 0 : (approved / total) * 100
  const submittedPct = total === 0 ? 0 : (submitted / total) * 100
  return { total, approved, submitted, pending, pct, approvedPct, submittedPct }
})

const alertsStats = computed(() => {
  const openItems = store.visibleActionItems.filter(i => i.status !== 'APPROVED')
  const escalations = periodAudits.value.filter(a => a.summary.requiresEscalation).length
  const atRisk = periodAudits.value.filter(a => a.summary.healthStatus === 'EN_RIESGO' || a.summary.healthStatus === 'CRITICA').length
  const openHigh = openItems.filter(i => i.urgency === 'ALTA').length
  const openMedium = openItems.filter(i => i.urgency === 'MEDIA').length
  const openLow = openItems.filter(i => i.urgency === 'BAJA').length
  const openTotal = openItems.length
  const highPct = openTotal === 0 ? 0 : (openHigh / openTotal) * 100
  const mediumPct = openTotal === 0 ? 0 : (openMedium / openTotal) * 100
  return { escalations, atRisk, openHigh, openMedium, openLow, openTotal, highPct, mediumPct }
})

// Dynamically aggregate average per area of the active workspace template
const areaChartPoints = computed(() => {
  const areas = store.activeTemplate.areas
  const countAreas = Math.max(1, areas.length)
  const stepX = countAreas > 1 ? 384 / (countAreas - 1) : 0

  return areas.map((area, idx) => {
    let sum = 0
    let count = 0
    for (const audit of periodAudits.value) {
      const bd = audit.summary.areaBreakdown.find(b => b.areaId === area.id || b.code === area.code)
      if (bd && bd.maxApplicable > 0) {
        sum += bd.percentage
        count += 1
      }
    }
    const avg = count > 0 ? Math.round((sum / count) * 10) / 10 : 88
    const shortLabel = area.name.split(' ')[0] || area.code
    return {
      code: area.code,
      label: shortLabel.length > 12 ? `${shortLabel.slice(0, 11)}.` : shortLabel,
      fullName: area.name,
      avg,
      x: Math.round(44 + idx * stepX),
      y: 138 - (Math.min(100, Math.max(40, avg)) - 40) * 1.85
    }
  })
})

watch(() => store.activeWorkspaceId, () => {
  selectedAreaIdx.value = 0
})

function scoreColor(pct: number): string {
  const t = store.organization.scoringConfig.healthThresholds
  if (pct >= t.healthy) return '#10B981'
  if (pct >= t.atRisk) return '#F59E0B'
  return '#E11D48'
}

const globalScoreColor = computed(() => scoreColor(globalAvg.value))

const globalCalloutClass = computed(() => {
  const t = store.organization.scoringConfig.healthThresholds
  if (globalAvg.value >= t.healthy) {
    return 'bg-[#ECFDF5] dark:bg-[#10B981]/12 border border-[#10B981]/30'
  }
  if (globalAvg.value >= t.atRisk) {
    return 'bg-[#FFFBEB] dark:bg-[#F59E0B]/12 border border-[#F59E0B]/30'
  }
  return 'bg-[#FFF1F2] dark:bg-[#E11D48]/14 border border-[#E11D48]/30'
})

const splinePath = computed(() => {
  const pts = areaChartPoints.value
  if (pts.length === 0) return ''
  let d = `M ${pts[0]!.x} ${pts[0]!.y}`
  for (let i = 1; i < pts.length; i++) {
    const prev = pts[i - 1]!
    const curr = pts[i]!
    const cx = (prev.x + curr.x) / 2
    d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`
  }
  return d
})

const areaFillPath = computed(() => {
  const pts = areaChartPoints.value
  if (pts.length === 0) return ''
  return `${splinePath.value} L ${pts[pts.length - 1]!.x} 145 L ${pts[0]!.x} 145 Z`
})

const evaluatorStats = computed(() => {
  const auditors = store.users.filter(u => u.role === 'auditor')
  return auditors.map((auditor) => {
    const assigned = store.branches.filter(b => b.assignedAuditorId === auditor.id).length
    const evaluated = periodAudits.value.filter(a => a.auditorId === auditor.id).length
    return {
      id: auditor.id,
      name: auditor.name,
      assigned,
      evaluated,
      pct: assigned > 0 ? Math.round((evaluated / assigned) * 100) : 0
    }
  })
})

// PLUS Module: Radar de Reincidencias (Top repeated failures across the chain)
const recurrenceRadar = computed(() => {
  const counts = new Map<string, { title: string; category: string; branches: Set<string>; highUrgency: number }>()
  for (const item of store.visibleActionItems) {
    const key = item.itemTitle
    const current = counts.get(key) ?? {
      title: item.itemTitle,
      category: item.category,
      branches: new Set<string>(),
      highUrgency: 0
    }
    current.branches.add(item.branchName)
    if (item.urgency === 'ALTA') current.highUrgency += 1
    counts.set(key, current)
  }

  return Array.from(counts.values())
    .map(entry => ({
      title: entry.title,
      category: entry.category,
      branchCount: entry.branches.size,
      branchNames: Array.from(entry.branches),
      highUrgency: entry.highUrgency
    }))
    .sort((a, b) => b.branchCount - a.branchCount || b.highUrgency - a.highUrgency)
    .slice(0, 4)
})

function startBranchAudit(branchId: string) {
  const created = store.createAudit({
    branchId,
    period: periodFilter.value,
    visitType: 'MENSUAL',
    auditDate: new Date().toISOString().slice(0, 10)
  })
  router.push(`/audits/${created.id}`)
}
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="dashboard" />
  <div v-else class="space-y-7">
    <!-- Nodus Page Header Row -->
    <div class="flex flex-col md:flex-row md:items-end justify-between gap-4">
      <div>
        <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
          Resumen Operativo
        </h1>
        <p class="text-sm text-[#8C8C8C] mt-1">
          Evaluaciones mensuales, compromisos antes/después y desempeño de {{ store.branches.length }} sucursales.
        </p>
      </div>

      <div class="flex flex-col sm:items-end gap-2 w-full md:w-auto">
        <div class="flex items-center gap-2 w-full md:w-auto">
          <UPopover v-model:open="periodPopoverOpen" :content="{ align: 'end', sideOffset: 8 }">
            <UButton color="neutral" variant="outline" size="lg" icon="i-lucide-calendar"
              trailing-icon="i-lucide-chevron-down" :label="formattedPeriodLabel"
              class="w-full md:w-auto justify-between rounded-full px-4 h-11 font-medium cursor-pointer" />

            <template #content>
              <div class="p-3.5 w-68 space-y-3">
                <div class="flex items-center justify-between">
                  <UButton color="neutral" variant="ghost" size="xs" icon="i-lucide-chevron-left"
                    aria-label="Año anterior" @click="pickerYear -= 1" />
                  <span class="text-sm font-semibold tabular-nums">{{ pickerYear }}</span>
                  <UButton color="neutral" variant="ghost" size="xs" icon="i-lucide-chevron-right"
                    aria-label="Año siguiente" @click="pickerYear += 1" />
                </div>

                <div class="grid grid-cols-3 gap-1.5">
                  <UButton v-for="(m, idx) in MONTH_LABELS" :key="m.short"
                    :color="isSelectedMonth(idx) ? 'primary' : 'neutral'"
                    :variant="isSelectedMonth(idx) ? 'solid' : 'ghost'" size="sm" :label="m.short"
                    class="justify-center rounded-xl font-medium cursor-pointer" @click="selectPeriodMonth(idx)" />
                </div>
              </div>
            </template>
          </UPopover>

          <NuxtLink to="/audits"
            class="hidden md:flex h-11 px-4 rounded-full bg-[#FE6233] hover:bg-[#E55025] text-white text-xs font-bold items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0">
            <UIcon name="i-lucide-plus" class="w-4 h-4" />
            <span>Nueva Auditoría</span>
          </NuxtLink>
        </div>
      </div>
    </div>

    <!-- Nodus Upper Asymmetric Bento Row (50% / 25% / 25%) -->
    <div class="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <!-- Left Wide Card: Desempeño Global (Authorized style) -->
      <section class="lg:col-span-6 nodus-card p-6 flex flex-col justify-between gap-4 relative overflow-hidden">
        <div class="flex items-start justify-between gap-3">
          <div>
            <h2 class="text-[15px] font-medium text-[#111111]">Desempeño Global</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">Promedio por área durante el periodo</p>
          </div>

          <div class="flex items-center gap-2.5">
            <!-- Flat Semantic KPI Readout -->
            <div class="rounded-2xl px-4 py-2 text-right transition-colors" :class="globalCalloutClass">
              <p class="text-[26px] font-normal text-[#111111] leading-none tabular-nums">
                {{ globalAvg.toFixed(1) }}<span class="text-sm font-semibold ml-0.5"
                  :style="{ color: globalScoreColor }">%</span>
              </p>
              <p class="text-[10px] font-medium text-[#8C8C8C] mt-1 tabular-nums">
                {{ periodAudits.length }} de {{ store.visibleBranches.length }} evaluadas
              </p>
            </div>

            <NuxtLink to="/audits" aria-label="Ver todas las auditorías"
              class="w-9 h-9 rounded-full bg-[#F5F4F4] hover:bg-[#EAE8E8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer shrink-0">
              <UIcon name="i-lucide-arrow-up-right" class="w-4 h-4" />
            </NuxtLink>
          </div>
        </div>

        <!-- Hybrid Bar + Smooth Spline-Area SVG Chart -->
        <div class="w-full pt-1">
          <svg viewBox="0 0 470 175" class="w-full h-44 overflow-visible" role="img"
            aria-label="Gráfica de desempeño por área">
            <defs>
              <linearGradient id="nodusSemanticArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" :stop-color="globalScoreColor" stop-opacity="0.28" />
                <stop offset="100%" :stop-color="globalScoreColor" stop-opacity="0.02" />
              </linearGradient>
            </defs>

            <!-- Dashed Horizontal Gridlines -->
            <line x1="16" y1="30" x2="454" y2="30" stroke="#EBE9E9" stroke-dasharray="3 4" />
            <line x1="16" y1="70" x2="454" y2="70" stroke="#EBE9E9" stroke-dasharray="3 4" />
            <line x1="16" y1="110" x2="454" y2="110" stroke="#EBE9E9" stroke-dasharray="3 4" />
            <line x1="16" y1="145" x2="454" y2="145" stroke="#E5E3E3" />

            <!-- Soft Area Fill -->
            <path :d="areaFillPath" fill="url(#nodusSemanticArea)" />

            <!-- Vertical Bars per Area -->
            <g v-for="(pt, idx) in areaChartPoints" :key="pt.code" class="cursor-pointer"
              @click="selectedAreaIdx = idx">
              <rect :x="pt.x - 16" :y="pt.y" width="32" :height="Math.max(10, 145 - pt.y)" rx="10"
                :fill="selectedAreaIdx === idx ? scoreColor(pt.avg) : 'rgba(148,140,136,0.22)'"
                class="transition-all duration-200" />
              <!-- Alert Pin if area average < 90% -->
              <g v-if="pt.avg < 90" :transform="`translate(${pt.x}, ${pt.y - 16})`">
                <circle r="9"
                  :fill="pt.avg < store.organization.scoringConfig.healthThresholds.healthy ? '#E11D48' : '#F59E0B'" />
                <text text-anchor="middle" y="3.5" font-size="10" font-weight="700"
                  :fill="pt.avg < store.organization.scoringConfig.healthThresholds.healthy ? '#FFFFFF' : '#111111'">
                  !
                </text>
              </g>
              <text :x="pt.x" y="165" text-anchor="middle" font-size="11"
                :class="selectedAreaIdx === idx ? 'fill-[#111111] dark:fill-white font-semibold' : 'fill-[#8C8C8C] font-normal'">
                {{ pt.label }}
              </text>
            </g>

            <!-- Smooth Spline Curve -->
            <path :d="splinePath" fill="none" :stroke="globalScoreColor" stroke-width="2" stroke-linecap="round" />

            <!-- Active Point Dot -->
            <circle v-if="areaChartPoints[selectedAreaIdx]" :cx="areaChartPoints[selectedAreaIdx]!.x"
              :cy="areaChartPoints[selectedAreaIdx]!.y" r="5" fill="#FFFFFF"
              :stroke="scoreColor(areaChartPoints[selectedAreaIdx]!.avg)" stroke-width="2.5" />
          </svg>
        </div>

        <!-- Bottom Scrub Indicator & Selected Area Readout -->
        <div class="flex items-center justify-between gap-3 pt-1 text-xs">
          <div class="flex items-center gap-2">
            <span class="px-2.5 py-1 rounded-full bg-[#F1F0F0] text-[#111111] font-medium">
              {{ areaChartPoints[selectedAreaIdx]?.code }}. {{ areaChartPoints[selectedAreaIdx]?.label }}:
              <strong class="tabular-nums">{{ areaChartPoints[selectedAreaIdx]?.avg }}%</strong>
            </span>
          </div>
          <div class="text-[#8C8C8C] tabular-nums">
            Franquicias <strong class="text-[#111111]">{{ franchiseAvg.toFixed(1) }}%</strong>
            · Propias <strong class="text-[#111111]">{{ ownAvg.toFixed(1) }}%</strong>
          </div>
        </div>
      </section>

      <!-- Middle Card: Subsanación (Nodus Striped Style + Meaningful Right Block) -->
      <section class="lg:col-span-3 nodus-card p-6 flex flex-col justify-between gap-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="text-[15px] font-medium text-[#111111]">Subsanación</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">Evidencias Antes / Después</p>
          </div>
          <NuxtLink to="/commitments" aria-label="Ir a compromisos"
            class="w-9 h-9 rounded-full bg-[#F5F4F4] hover:bg-[#EAE8E8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer shrink-0">
            <UIcon name="i-lucide-arrow-up-right" class="w-4 h-4" />
          </NuxtLink>
        </div>

        <p class="text-[44px] font-light tracking-tight text-[#111111] leading-none tabular-nums">
          {{ remediationStats.pct }}<span class="text-2xl text-[#8C8C8C] font-light ml-0.5">%</span>
        </p>

        <!-- Side-by-side Nodus Comparison: Aprobados (Stripes) vs Pendientes (Count Card) -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1.5">
            <div
              class="h-16 rounded-2xl nodus-stripes-yellow border border-[#F5E06A] relative overflow-hidden flex items-end p-2.5">
              <div class="absolute inset-y-0 right-0 bg-white/55 dark:bg-[#171616]/65"
                :style="{ width: `${Math.max(0, 100 - remediationStats.pct)}%` }" />
              <span
                class="relative z-10 px-2 py-0.5 rounded-full bg-white/90 dark:bg-[#171616]/90 text-[11px] font-bold text-[#111111] tabular-nums">
                {{ remediationStats.approved }} listos
              </span>
            </div>
            <p class="text-[11px] text-[#8C8C8C]">Aprobados</p>
          </div>
          <div class="space-y-1.5">
            <div class="h-16 rounded-2xl bg-[#F1F0F0] border border-[#E6E4E4] px-3 py-2 flex flex-col justify-between">
              <span class="text-[10px] font-medium text-[#8C8C8C]">Por cerrar</span>
              <p class="text-lg font-semibold text-[#111111] leading-none tabular-nums">
                {{ remediationStats.pending }}
                <span v-if="remediationStats.submitted > 0" class="text-[10px] font-medium text-[#F59E0B] ml-0.5">
                  (+{{ remediationStats.submitted }})
                </span>
              </p>
            </div>
            <p class="text-[11px] text-[#8C8C8C]">Pendientes</p>
          </div>
        </div>

        <p class="text-xs text-[#8C8C8C] tabular-nums">
          Aprobados: <strong class="text-[#111111] font-medium">{{ remediationStats.approved }} / {{
            remediationStats.total }}</strong>
        </p>
      </section>

      <!-- Right Card: Alertas Críticas (Nodus Striped Style + Meaningful Right Block) -->
      <section class="lg:col-span-3 nodus-card p-6 flex flex-col justify-between gap-4">
        <div class="flex items-start justify-between gap-2">
          <div>
            <h2 class="text-[15px] font-medium text-[#111111]">Alertas</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">Críticas y urgencia alta</p>
          </div>
          <NuxtLink to="/commitments" aria-label="Ver alertas"
            class="w-9 h-9 rounded-full bg-[#F5F4F4] hover:bg-[#EAE8E8] flex items-center justify-center text-[#111111] transition-colors cursor-pointer shrink-0">
            <UIcon name="i-lucide-arrow-up-right" class="w-4 h-4" />
          </NuxtLink>
        </div>

        <p class="text-[44px] font-light tracking-tight text-[#111111] leading-none tabular-nums">
          {{ alertsStats.openHigh }}<span class="text-xl text-[#8C8C8C] font-light ml-1">altas</span>
        </p>

        <!-- Side-by-side Nodus Comparison: Alta (Stripes) vs Media (Count Card) -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="space-y-1.5">
            <div
              class="h-16 rounded-2xl nodus-stripes-coral border border-[#FEC2B0] relative overflow-hidden flex items-end p-2.5">
              <span
                class="relative z-10 px-2 py-0.5 rounded-full bg-white/90 dark:bg-[#171616]/90 text-[11px] font-bold text-[#111111] tabular-nums">
                {{ alertsStats.openHigh }} alta
              </span>
            </div>
            <p class="text-[11px] text-[#8C8C8C]">Urgencia alta</p>
          </div>
          <div class="space-y-1.5">
            <div class="h-16 rounded-2xl bg-[#F1F0F0] border border-[#E6E4E4] px-3 py-2 flex flex-col justify-between">
              <span class="text-[10px] font-medium text-[#8C8C8C]">Seguimiento</span>
              <p class="text-lg font-semibold text-[#111111] leading-none tabular-nums">
                {{ alertsStats.openMedium }}
                <span class="text-[10px] font-normal text-[#8C8C8C]">media</span>
              </p>
            </div>
            <p class="text-[11px] text-[#8C8C8C]">En riesgo: {{ alertsStats.atRisk }} tiendas</p>
          </div>
        </div>

        <p class="text-xs text-[#8C8C8C] tabular-nums">
          Escalamiento Dirección:
          <strong :class="alertsStats.escalations > 0 ? 'text-[#FE6233] font-semibold' : 'text-[#111111] font-medium'">
            {{ alertsStats.escalations }} tiendas
          </strong>
        </p>
      </section>
    </div>

    <!-- Evaluator Progress Strip (Compact Nodus Pills) -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <div v-for="ev in evaluatorStats" :key="ev.id"
        class="bg-white border border-[#ECEAEA] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-4">
        <div class="min-w-0">
          <p class="text-xs text-[#8C8C8C]">Evaluador asignado</p>
          <p class="text-sm font-medium text-[#111111] truncate">{{ ev.name }}</p>
        </div>
        <div class="flex items-center gap-3 shrink-0">
          <div class="w-20 h-2 rounded-full bg-[#F1F0F0] overflow-hidden">
            <div class="h-full rounded-full bg-[#FE6233]" :style="{ width: `${ev.pct}%` }" />
          </div>
          <span class="px-2.5 py-1 rounded-full bg-[#F1F0F0] text-xs font-medium text-[#111111] tabular-nums">
            {{ ev.evaluated }}/{{ ev.assigned }}
          </span>
        </div>
      </div>
    </div>

    <!-- PLUS Module: Radar de Reincidencias -->
    <section v-if="store.organization.features.recurrenceRadar && recurrenceRadar.length > 0"
      class="nodus-card p-6 space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div class="flex items-center gap-2.5">
          <span class="w-8 h-8 rounded-full bg-[#FFE11B] text-[#111111] flex items-center justify-center shrink-0">
            <UIcon name="i-lucide-radar" class="w-4 h-4" />
          </span>
          <div>
            <h2 class="text-[15px] font-medium text-[#111111]">Radar de Reincidencias</h2>
            <p class="text-xs text-[#8C8C8C]">Hallazgos críticos que más se repiten en la cadena este periodo</p>
          </div>
        </div>
        <span
          class="px-3 py-1 rounded-full bg-[#F1F0F0] text-[11px] font-semibold text-[#111111] self-start sm:self-auto">
          Módulo Plus · Sonda
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div v-for="rec in recurrenceRadar" :key="rec.title"
          class="rounded-2xl bg-[#F7F5F5] px-4 py-3.5 flex items-center justify-between gap-3">
          <div class="min-w-0">
            <p class="text-xs font-medium text-[#111111] truncate">{{ rec.title }}</p>
            <p class="text-[11px] text-[#8C8C8C] truncate mt-0.5">
              Sucursales: {{ rec.branchNames.join(', ') }}
            </p>
          </div>
          <span class="px-3 py-1 rounded-full text-xs font-semibold tabular-nums shrink-0 whitespace-nowrap border"
            :class="rec.branchCount >= 2
              ? 'bg-[#FFF1EC] dark:bg-[#FE6233]/15 text-[#C23B15] dark:text-[#FF8A65] border-[#FE6233]/30'
              : 'bg-[#FFFBEB] dark:bg-amber-500/15 text-amber-800 dark:text-amber-300 border-amber-500/30'">
            {{ rec.branchCount }} {{ rec.branchCount === 1 ? 'tienda' : 'tiendas' }}
          </span>
        </div>
      </div>
    </section>

    <!-- Lower Table Region (Compact Mobile-First Header + Segmented Filter + Search) -->
    <section class="space-y-3.5">
      <!-- Compact Section Header with Inline Count + Reports Link -->
      <div class="flex items-center justify-between gap-3">
        <div class="flex items-center gap-2 min-w-0">
          <h2 class="text-base sm:text-lg font-medium text-[#111111] truncate">Sucursales</h2>
          <span
            class="px-2.5 py-0.5 rounded-full bg-[#F1F0F0] text-xs font-semibold text-[#555555] tabular-nums shrink-0">
            {{ branchRows.length }}
          </span>
        </div>
      </div>

      <!-- Segmented Ownership Filter + Search Input -->
      <div class="flex flex-col lg:flex-row items-stretch lg:items-center gap-2.5">
        <div class="nodus-pill-bar grid grid-cols-3 lg:inline-flex items-center gap-1 shrink-0">
          <button v-for="opt in [
            { v: 'ALL', l: 'Todas' },
            { v: 'FRANQUICIA', l: 'Franquicias' },
            { v: 'PROPIA', l: 'Propias' }
          ]" :key="opt.v" type="button"
            class="h-9 px-3 sm:px-4 rounded-full text-xs font-medium text-center transition-all cursor-pointer whitespace-nowrap"
            :class="ownershipFilter === opt.v
              ? 'bg-white text-[#111111] font-semibold'
              : 'text-[#666666] hover:text-[#111111]'" @click="ownershipFilter = opt.v as any">
            {{ opt.l }}
          </button>
        </div>

        <div class="relative flex-1">
          <UIcon name="i-lucide-search" class="w-4 h-4 text-[#8C8C8C] absolute left-4 top-1/2 -translate-y-1/2" />
          <input v-model="searchQuery" type="search" placeholder="Buscar sucursal, ciudad o supervisor..."
            class="w-full h-11 pl-10 pr-4 rounded-full bg-white border border-[#E8E6E6] text-xs text-[#111111] placeholder:text-[#9E9E9E] focus:outline-none focus:border-[#111111]">
        </div>
      </div>

      <!-- Minimalist Nodus Table (Desktop) + Clean Stacked Cards (Mobile) -->
      <div class="nodus-card overflow-hidden">
        <!-- Mobile Cards View -->
        <div class="md:hidden divide-y divide-[#F3F1F1]">
          <div v-for="{ branch, audit } in branchesPagination.paginatedItems.value" :key="`mob-${branch.id}`"
            class="p-4 space-y-3 hover:bg-[#FAF9F9] transition-colors cursor-pointer"
            @click="openBranchDetail(branch)">
            <div class="flex items-start justify-between gap-3">
              <div class="min-w-0">
                <p class="font-medium text-sm text-[#111111] truncate">{{ branch.name }}</p>
                <p class="text-xs text-[#8C8C8C] truncate mt-0.5">
                  {{ branch.city }} · {{ branch.ownership === 'FRANQUICIA' ? 'Franquicia' : 'Propia' }}
                </p>
              </div>
              <div class="text-right shrink-0">
                <p class="text-lg font-medium tabular-nums text-[#111111] leading-none">
                  <template v-if="audit">
                    {{ audit.summary.finalPercentage.toFixed(1) }}<span
                      class="text-[11px] text-[#8C8C8C] ml-0.5">%</span>
                  </template>
                  <span v-else class="text-xs text-[#8C8C8C]">Sin evaluar</span>
                </p>
                <p v-if="audit" class="text-[11px] text-[#8C8C8C] tabular-nums mt-1">
                  Subsanado {{ audit.remediation.percentage.toFixed(0) }}%
                </p>
              </div>
            </div>

            <div class="flex items-center justify-between gap-2">
              <CommonHealthBadge v-if="audit" :health="audit.summary.healthStatus" size="sm" />
              <span v-else class="text-xs text-[#8C8C8C]">Pendiente de visita</span>

              <NuxtLink v-if="audit" :to="`/audits/${audit.id}`"
                class="inline-flex items-center gap-1 h-8 px-3.5 rounded-full bg-[#F5F4F4] text-xs font-medium text-[#111111] cursor-pointer shrink-0"
                @click.stop>
                <span>Abrir evaluación</span>
                <UIcon name="i-lucide-arrow-up-right" class="w-3.5 h-3.5" />
              </NuxtLink>
              <button v-else type="button"
                class="inline-flex items-center h-8 px-3.5 rounded-full bg-[#111111] text-xs font-medium text-white cursor-pointer shrink-0"
                @click.stop="startBranchAudit(branch.id)">
                Evaluar
              </button>
            </div>
          </div>
        </div>

        <!-- Desktop Table View -->
        <div class="hidden md:block overflow-x-auto">
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-[#EFEFEF] text-[11px] font-medium text-[#8C8C8C]">
                <th class="py-3.5 px-5">Estatus</th>
                <th class="py-3.5 px-4">Sucursal</th>
                <th class="py-3.5 px-4">Formato</th>
                <th class="py-3.5 px-4">Evaluador</th>
                <th class="py-3.5 px-4 text-right">Calificación</th>
                <th class="py-3.5 px-4 text-center">Subsanado</th>
                <th class="py-3.5 px-5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#F3F1F1] text-[13px]">
              <tr v-for="{ branch, audit } in branchesPagination.paginatedItems.value" :key="branch.id"
                class="hover:bg-[#FAF9F9] transition-colors cursor-pointer"
                @click="openBranchDetail(branch)">
                <td class="py-3.5 px-5">
                  <CommonHealthBadge v-if="audit" :health="audit.summary.healthStatus" size="sm" />
                  <span v-else class="inline-flex items-center gap-2 text-xs text-[#8C8C8C]">
                    <span class="w-5 h-5 rounded-full bg-[#EFEFEF] inline-flex items-center justify-center">
                      <UIcon name="i-lucide-minus" class="w-3 h-3 text-[#8C8C8C]" />
                    </span>
                    Sin evaluar
                  </span>
                </td>
                <td class="py-3.5 px-4">
                  <p class="font-medium text-[#111111]">{{ branch.name }}</p>
                  <p class="text-[11px] text-[#8C8C8C]">{{ branch.city }} · {{ branch.managerName }}</p>
                </td>
                <td class="py-3.5 px-4 text-xs text-[#555555]">
                  <span>{{ branch.ownership === 'FRANQUICIA' ? 'Franquicia' : 'Propia' }}</span>
                  <span class="text-[#9E9E9E] ml-1">· {{ branch.type === 'FOOD_COURT' ? 'Food Court' : 'Comedor'
                    }}</span>
                </td>
                <td class="py-3.5 px-4 text-xs text-[#555555]">{{ branch.assignedAuditorName }}</td>
                <td class="py-3.5 px-4 text-right font-medium tabular-nums text-[#111111]">
                  <template v-if="audit">
                    {{ audit.summary.finalPercentage.toFixed(1) }}<span
                      class="text-[11px] text-[#8C8C8C] ml-0.5">%</span>
                  </template>
                  <span v-else class="text-[#9E9E9E]">—</span>
                </td>
                <td class="py-3.5 px-4 text-center">
                  <span v-if="audit"
                    class="inline-flex items-center px-2.5 py-1 rounded-full bg-[#F1F0F0] text-xs font-medium text-[#111111] tabular-nums">
                    {{ audit.remediation.percentage.toFixed(0) }}%
                  </span>
                  <span v-else class="text-xs text-[#9E9E9E]">—</span>
                </td>
                <td class="py-3.5 px-5 text-right" @click.stop>
                  <NuxtLink v-if="audit" :to="`/audits/${audit.id}`"
                    class="inline-flex items-center gap-1 h-8 px-3.5 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-xs font-medium text-[#111111] transition-colors cursor-pointer">
                    <span>Abrir</span>
                    <UIcon name="i-lucide-arrow-up-right" class="w-3.5 h-3.5" />
                  </NuxtLink>
                  <button v-else type="button"
                    class="inline-flex items-center gap-1 h-8 px-3.5 rounded-full bg-[#111111] hover:bg-[#FE6233] text-xs font-medium text-white transition-colors cursor-pointer"
                    @click="startBranchAudit(branch.id)">
                    <span>Evaluar</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <CommonTablePagination v-model:page="branchesPagination.page.value"
          v-model:page-size="branchesPagination.pageSize.value" :total-items="branchesPagination.totalItems.value"
          :total-pages="branchesPagination.totalPages.value" :range-start="branchesPagination.rangeStart.value"
          :range-end="branchesPagination.rangeEnd.value" />
      </div>
    </section>

    <CommonBranchDetailDrawer
      v-model:open="showBranchDetail"
      :branch="detailBranch"
      @evaluate="startBranchAudit"
    />
  </div>
</template>
