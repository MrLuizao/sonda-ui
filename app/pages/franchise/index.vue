<script setup lang="ts">
const store = useAuditStore()
const pdf = usePdfReports()
const { isLoading } = useViewReady()

const franchiseBranches = computed(() => {
  if (store.currentUser.role === 'franchisee') {
    return store.visibleBranches
  }
  return store.branches.filter(b => b.ownership === 'FRANQUICIA')
})

const branchCards = computed(() => {
  return franchiseBranches.value.map((branch) => {
    const audits = store.audits
      .filter(a => a.branchId === branch.id)
      .sort((a, b) => b.auditDate.localeCompare(a.auditDate))
    const latest = audits[0]
    const items = latest ? store.getActionItemsByAudit(latest.id) : []
    const history = [
      ...(branch.historicalScores ?? []),
      ...(latest ? [{ period: latest.period, label: 'Dic', percentage: latest.summary.finalPercentage }] : [])
    ]
    const delta = history.length >= 2
      ? Math.round((history[history.length - 1]!.percentage - history[history.length - 2]!.percentage) * 10) / 10
      : null
    return { branch, latest, items, history, delta }
  })
})

const pagination = usePagination(branchCards, 5)

const evaluatedCards = computed(() => branchCards.value.filter(c => Boolean(c.latest)))

const avgScore = computed(() => {
  if (evaluatedCards.value.length === 0) return 0
  const sum = evaluatedCards.value.reduce((acc, c) => acc + (c.latest?.summary.finalPercentage ?? 0), 0)
  return sum / evaluatedCards.value.length
})

const avgRemediation = computed(() => {
  if (evaluatedCards.value.length === 0) return 0
  const sum = evaluatedCards.value.reduce((acc, c) => acc + (c.latest?.remediation.percentage ?? 0), 0)
  return sum / evaluatedCards.value.length
})
</script>

<template>
  <CommonPageSkeleton v-if="isLoading" variant="cards" />
  <div v-else class="space-y-6">
    <div>
      <h1 class="text-[28px] sm:text-[34px] font-normal tracking-tight text-[#111111] leading-tight">
        Portal para Franquiciatarios
      </h1>
      <p class="text-sm text-[#8C8C8C] mt-1">
        Consulta el desempeño operativo de tus sucursales y descarga el listado completo de puntos evaluados en PDF.
      </p>
    </div>

    <!-- Nodus KPI Row -->
    <div class="grid grid-cols-1 sm:grid-cols-3 gap-5">
      <div class="nodus-card p-6">
        <p class="text-xs text-[#8C8C8C]">Sucursales asignadas</p>
        <p class="text-[40px] font-light text-[#111111] tabular-nums leading-none mt-2">{{ branchCards.length }}</p>
      </div>
      <div class="nodus-card p-6">
        <p class="text-xs text-[#8C8C8C]">Promedio calificación</p>
        <p class="text-[40px] font-light text-[#111111] tabular-nums leading-none mt-2">
          {{ avgScore.toFixed(1) }}<span class="text-xl text-[#8C8C8C] ml-0.5">%</span>
        </p>
      </div>
      <div class="nodus-card p-6">
        <div class="flex items-center justify-between">
          <p class="text-xs text-[#8C8C8C]">Avance subsanación</p>
          <span class="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
        </div>
        <p class="text-[40px] font-light text-[#111111] tabular-nums leading-none mt-2">
          {{ avgRemediation.toFixed(0) }}<span class="text-xl text-[#8C8C8C] ml-0.5">%</span>
        </p>
      </div>
    </div>

    <!-- Branch Cards -->
    <div class="space-y-4">
      <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div
          v-for="{ branch, latest, items, history, delta } in pagination.paginatedItems.value"
          :key="branch.id"
          class="nodus-card p-6 flex flex-col justify-between gap-4"
        >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0">
            <h2 class="text-xl font-medium text-[#111111] truncate">{{ branch.name }}</h2>
            <p class="text-xs text-[#8C8C8C] mt-0.5">
              {{ branch.city }} · {{ branch.type === 'FOOD_COURT' ? 'Food Court' : 'Con Comedor' }} · Gerente: {{ branch.managerName }}
            </p>
          </div>

          <div v-if="latest" class="text-right shrink-0">
            <p class="text-[32px] font-light text-[#111111] tabular-nums leading-none">
              {{ latest.summary.finalPercentage.toFixed(1) }}<span class="text-base text-[#8C8C8C] ml-0.5">%</span>
            </p>
            <div class="mt-2 flex justify-end">
              <CommonHealthBadge :health="latest.summary.healthStatus" size="sm" />
            </div>
          </div>
          <span v-else class="text-xs font-medium px-3 py-1 rounded-full bg-[#F1F0F0] text-[#8C8C8C] whitespace-nowrap shrink-0">
            Sin visita aún
          </span>
        </div>

        <template v-if="latest">
          <!-- Quarterly Trend Strip (Oct -> Nov -> Dic) -->
          <div v-if="history.length >= 2" class="bg-[#F7F5F5] rounded-2xl p-3.5 space-y-2.5">
            <div class="flex items-center justify-between text-[11px]">
              <span class="text-[#8C8C8C] font-medium">Evolución trimestral</span>
              <span
                v-if="delta !== null"
                class="px-2 py-0.5 rounded-full font-semibold tabular-nums"
                :class="delta >= 0 ? 'bg-[#10B981] text-white' : 'bg-[#E11D48] text-white'"
              >
                {{ delta >= 0 ? `+${delta.toFixed(1)}%` : `${delta.toFixed(1)}%` }} vs mes ant.
              </span>
            </div>
            <div class="grid grid-cols-3 gap-2.5 items-end h-14">
              <div
                v-for="(pt, idx) in history"
                :key="pt.period"
                class="flex flex-col items-center gap-1.5"
              >
                <div class="w-full h-8 rounded-lg bg-[#EAE8E8] dark:bg-[#24242B] overflow-hidden flex items-end">
                  <div
                    class="w-full rounded-t-lg transition-all"
                    :class="idx === history.length - 1
                      ? (pt.percentage >= store.organization.scoringConfig.healthThresholds.healthy
                        ? 'bg-[#10B981]'
                        : pt.percentage >= store.organization.scoringConfig.healthThresholds.atRisk
                          ? 'bg-[#F59E0B]'
                          : 'bg-[#E11D48]')
                      : 'bg-[#C8C5C5] dark:bg-[#3F3F4A]'"
                    :style="{ height: `${Math.max(18, Math.min(100, pt.percentage))}%` }"
                  />
                </div>
                <span class="text-[10px] text-[#555555] dark:text-[#A1A1AA] tabular-nums whitespace-nowrap">
                  {{ pt.label }} · <strong class="text-[#111111] dark:text-white">{{ pt.percentage.toFixed(0) }}%</strong>
                </span>
              </div>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-3 text-xs bg-[#F7F5F5] rounded-2xl p-3.5">
            <div>
              <span class="text-[#8C8C8C] block">Última evaluación</span>
              <strong class="text-[#111111] font-medium">{{ latest.auditDate }} ({{ latest.folio }})</strong>
            </div>
            <div>
              <span class="text-[#8C8C8C] block">Compromisos subsanados</span>
              <strong class="text-[#111111] font-medium tabular-nums">
                {{ latest.remediation.resolvedItems }} / {{ latest.remediation.totalItems }} ({{ latest.remediation.percentage.toFixed(0) }}%)
              </strong>
            </div>
          </div>

          <div class="flex flex-wrap items-center gap-2 pt-1">
            <button
              type="button"
              class="flex-1 h-10 px-3.5 rounded-full bg-[#111111] hover:bg-[#FE6233] text-white text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              @click="pdf.downloadFullChecklistPdf(latest)"
            >
              <UIcon name="i-lucide-list-checks" class="w-4 h-4 shrink-0" />
              <span>PDF Puntos</span>
            </button>
            <button
              type="button"
              class="flex-1 h-10 px-3.5 rounded-full bg-[#F5F4F4] hover:bg-[#FFE11B] hover:text-[#111111] text-[#111111] text-xs font-bold whitespace-nowrap flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              @click="pdf.downloadCommitmentsPdf(latest, items)"
            >
              <UIcon name="i-lucide-file-check-2" class="w-4 h-4 shrink-0" />
              <span>PDF Compromisos</span>
            </button>
            <NuxtLink
              :to="`/audits/${latest.id}`"
              aria-label="Ver detalle"
              class="w-10 h-10 rounded-full bg-[#F5F4F4] hover:bg-[#111111] hover:text-white text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <UIcon name="i-lucide-arrow-up-right" class="w-4 h-4" />
            </NuxtLink>
          </div>
        </template>
      </div>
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
  </div>
</template>
