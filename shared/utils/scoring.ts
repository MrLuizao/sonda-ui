import type {
  ActionItem,
  AppliedPenalty,
  AreaScoreBreakdown,
  Audit,
  AuditItemResponse,
  AuditSummary,
  AuditTemplate,
  HealthStatus,
  HealthThresholds,
  RemediationSummary,
  ScoreValue,
  UrgencyLevel
} from '../types/audit'

export const DEFAULT_HEALTH_THRESHOLDS: HealthThresholds = {
  outstanding: 95,
  healthy: 80,
  atRisk: 70
}

export const DEFAULT_ESCALATION_THRESHOLD = -20

export function round2(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100
}

export function calculateItemPoints(
  score: ScoreValue | null | undefined,
  maxPoints: number
): { obtained: number; maxApplicable: number } {
  if (score === null || score === undefined || score === 'NA') {
    return { obtained: 0, maxApplicable: 0 }
  }
  const obtained = maxPoints * (score / 5)
  return {
    obtained: round2(obtained),
    maxApplicable: round2(maxPoints)
  }
}

export function getHealthStatus(
  percentage: number,
  thresholds: HealthThresholds = DEFAULT_HEALTH_THRESHOLDS
): HealthStatus {
  if (percentage >= thresholds.outstanding) return 'SOBRESALIENTE'
  if (percentage >= thresholds.healthy) return 'SALUDABLE'
  if (percentage >= thresholds.atRisk) return 'EN_RIESGO'
  return 'CRITICA'
}

export function getHealthStatusLabel(status: HealthStatus): string {
  switch (status) {
    case 'SOBRESALIENTE':
      return 'Sobresaliente'
    case 'SALUDABLE':
      return 'Saludable'
    case 'EN_RIESGO':
      return 'En riesgo'
    case 'CRITICA':
      return 'Crítica'
  }
}

export function suggestUrgencyFromScore(score: number): UrgencyLevel {
  if (score <= 1) return 'ALTA'
  if (score <= 3) return 'MEDIA'
  return 'BAJA'
}

export function calculateAuditSummary(
  template: AuditTemplate,
  responses: Record<string, AuditItemResponse>,
  appliedPenalties: AppliedPenalty[],
  thresholds: HealthThresholds = DEFAULT_HEALTH_THRESHOLDS,
  escalationThreshold: number = DEFAULT_ESCALATION_THRESHOLD
): AuditSummary {
  let baseObtained = 0
  let baseMaxApplicable = 0
  let answeredItems = 0
  let totalItems = 0

  const areaBreakdown: AreaScoreBreakdown[] = template.areas.map((area) => {
    let areaObtained = 0
    let areaMax = 0
    let areaAnswered = 0

    for (const item of area.items) {
      totalItems += 1
      const response = responses[item.id]
      if (response && response.score !== null && response.score !== undefined) {
        answeredItems += 1
        areaAnswered += 1
        const { obtained, maxApplicable } = calculateItemPoints(response.score, item.maxPoints)
        areaObtained += obtained
        areaMax += maxApplicable
      }
    }

    baseObtained += areaObtained
    baseMaxApplicable += areaMax

    return {
      areaId: area.id,
      code: area.code,
      name: area.name,
      obtained: round2(areaObtained),
      maxApplicable: round2(areaMax),
      percentage: areaMax > 0 ? round2((areaObtained / areaMax) * 100) : 0,
      answeredCount: areaAnswered,
      totalCount: area.items.length
    }
  })

  const penaltiesTotal = round2(
    appliedPenalties.reduce((sum, penalty) => sum + penalty.points, 0)
  )

  const finalPoints = round2(Math.max(0, baseObtained + penaltiesTotal))
  const finalPercentage = baseMaxApplicable > 0
    ? round2((finalPoints / baseMaxApplicable) * 100)
    : 0

  return {
    baseObtained: round2(baseObtained),
    baseMaxApplicable: round2(baseMaxApplicable),
    penaltiesTotal,
    finalPoints,
    finalPercentage,
    healthStatus: getHealthStatus(finalPercentage, thresholds),
    requiresEscalation: penaltiesTotal <= escalationThreshold,
    answeredItems,
    totalItems,
    areaBreakdown
  }
}

export function calculateRemediationSummary(actionItems: ActionItem[]): RemediationSummary {
  const totalItems = actionItems.length
  if (totalItems === 0) {
    return {
      totalItems: 0,
      resolvedItems: 0,
      submittedItems: 0,
      percentage: 100,
      status: 'COMPLETADO'
    }
  }

  const resolvedItems = actionItems.filter(item => item.status === 'APPROVED').length
  const submittedItems = actionItems.filter(item => item.status === 'SUBMITTED').length
  const percentage = round2((resolvedItems / totalItems) * 100)

  let status: RemediationSummary['status'] = 'PENDIENTE'
  if (resolvedItems === 0) status = 'NADA'
  else if (resolvedItems === totalItems) status = 'COMPLETADO'

  const dueDates = actionItems
    .map(item => item.dueDate)
    .filter(Boolean)
    .sort()

  return {
    totalItems,
    resolvedItems,
    submittedItems,
    percentage,
    status,
    latestDueDate: dueDates.length > 0 ? dueDates[dueDates.length - 1] : undefined
  }
}

export function syncActionItemsFromAudit(
  audit: Audit,
  existingItems: ActionItem[]
): ActionItem[] {
  const existingMap = new Map(existingItems.map(item => [item.sourceId, item]))
  const nextItems: ActionItem[] = []
  const defaultDueDate = addDaysToIsoDate(audit.auditDate, 7)

  for (const area of audit.templateSnapshot.areas) {
    for (const item of area.items) {
      const response = audit.responses[item.id]
      if (!response || response.score === null || response.score === 'NA' || response.score >= 5) {
        continue
      }

      const existing = existingMap.get(item.id)
      nextItems.push({
        id: existing?.id ?? `act-${audit.id}-${item.id}`,
        auditId: audit.id,
        branchId: audit.branchId,
        branchName: audit.branchSnapshot.name,
        period: audit.period,
        sourceType: 'CHECKLIST',
        sourceId: item.id,
        category: `${area.code}. ${area.name} — ${item.subcategory}`,
        itemTitle: item.title,
        scoreObtained: response.score,
        correctiveAction: response.observation || existing?.correctiveAction || 'Corregir desviación detectada y adjuntar evidencia fotográfica.',
        responsibleRole: response.responsibleRole || existing?.responsibleRole || 'GERENTE',
        urgency: response.urgency || existing?.urgency || suggestUrgencyFromScore(response.score),
        startDate: existing?.startDate || audit.auditDate,
        dueDate: response.dueDate || existing?.dueDate || defaultDueDate,
        resolvedAt: existing?.resolvedAt,
        status: existing?.status || 'OPEN',
        photosBefore: response.photosBefore.length > 0 ? response.photosBefore : (existing?.photosBefore ?? []),
        photosAfter: existing?.photosAfter ?? [],
        managerNotes: existing?.managerNotes,
        auditorReviewNotes: existing?.auditorReviewNotes,
        updatedAt: new Date().toISOString()
      })
    }
  }

  for (const penalty of audit.appliedPenalties) {
    const sourceKey = `penalty-${penalty.penaltyId}`
    const existing = existingMap.get(sourceKey)
    nextItems.push({
      id: existing?.id ?? `act-${audit.id}-${sourceKey}`,
      auditId: audit.id,
      branchId: audit.branchId,
      branchName: audit.branchSnapshot.name,
      period: audit.period,
      sourceType: 'PENALTY',
      sourceId: sourceKey,
      category: `Penalización Crítica (${penalty.points} pts)`,
      itemTitle: penalty.title,
      correctiveAction: penalty.observation || existing?.correctiveAction || 'Atención inmediata requerida por incumplimiento crítico.',
      responsibleRole: penalty.responsibleRole || existing?.responsibleRole || 'GERENTE',
      urgency: 'ALTA',
      startDate: existing?.startDate || audit.auditDate,
      dueDate: penalty.dueDate || existing?.dueDate || addDaysToIsoDate(audit.auditDate, 2),
      resolvedAt: existing?.resolvedAt,
      status: existing?.status || 'OPEN',
      photosBefore: penalty.photosBefore.length > 0 ? penalty.photosBefore : (existing?.photosBefore ?? []),
      photosAfter: existing?.photosAfter ?? [],
      managerNotes: existing?.managerNotes,
      auditorReviewNotes: existing?.auditorReviewNotes,
      updatedAt: new Date().toISOString()
    })
  }

  return nextItems
}

export function addDaysToIsoDate(isoDate: string, days: number): string {
  const date = new Date(`${isoDate}T12:00:00Z`)
  if (Number.isNaN(date.getTime())) {
    const fallback = new Date()
    fallback.setDate(fallback.getDate() + days)
    return fallback.toISOString().slice(0, 10)
  }
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}
