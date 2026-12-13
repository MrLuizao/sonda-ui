import { describe, expect, it } from 'vitest'
import {
  calculateAuditSummary,
  calculateItemPoints,
  calculateRemediationSummary,
  getHealthStatus
} from '../shared/utils/scoring'
import { MUTCHA_BRANCHES, MUTCHA_TEMPLATE, createInitialSeedData } from '../shared/data/mutcha-pizza'
import { createBuiltinWorkspaces } from '../shared/data/workspaces'
import type { AuditItemResponse } from '../shared/types/audit'

describe('Mutcha Pizza Scoring Engine', () => {
  it('has exactly 75 items summing to 137.0 max points across 5 areas', () => {
    const totalItems = MUTCHA_TEMPLATE.areas.reduce((sum, area) => sum + area.items.length, 0)
    const totalMaxPoints = MUTCHA_TEMPLATE.areas.reduce(
      (sum, area) => sum + area.items.reduce((s, i) => s + i.maxPoints, 0),
      0
    )

    expect(MUTCHA_TEMPLATE.areas).toHaveLength(5)
    expect(totalItems).toBe(75)
    expect(totalMaxPoints).toBe(137)
    expect(MUTCHA_BRANCHES).toHaveLength(31)
  })

  it('calculates weighted item points and excludes N/A from denominator', () => {
    expect(calculateItemPoints(5, 3.0)).toEqual({ obtained: 3, maxApplicable: 3 })
    expect(calculateItemPoints(3, 3.0)).toEqual({ obtained: 1.8, maxApplicable: 3 })
    expect(calculateItemPoints(0, 1.5)).toEqual({ obtained: 0, maxApplicable: 1.5 })
    expect(calculateItemPoints('NA', 3.0)).toEqual({ obtained: 0, maxApplicable: 0 })
  })

  it('reduces baseMaxApplicable for Food Court branches with N/A items', () => {
    const responses: Record<string, AuditItemResponse> = {}
    for (const area of MUTCHA_TEMPLATE.areas) {
      for (const item of area.items) {
        const isNA = item.autoNAForTypes?.includes('FOOD_COURT')
        responses[item.id] = {
          itemId: item.id,
          score: isNA ? 'NA' : 5,
          observation: '',
          photosBefore: [],
          updatedAt: '2026-12-09T00:00:00Z'
        }
      }
    }

    const summary = calculateAuditSummary(MUTCHA_TEMPLATE, responses, [])
    // Exterior (10.5) + Comedor (1.0) + Sanitarios (5.5) = 17.0 excluded => 120.0 applicable
    expect(summary.baseMaxApplicable).toBe(120)
    expect(summary.baseObtained).toBe(120)
    expect(summary.finalPercentage).toBe(100)
    expect(summary.healthStatus).toBe('SOBRESALIENTE')
  })

  it('applies critical penalties, clamps at 0, and triggers escalation at <= -20', () => {
    const responses: Record<string, AuditItemResponse> = {}
    for (const area of MUTCHA_TEMPLATE.areas) {
      for (const item of area.items) {
        responses[item.id] = {
          itemId: item.id,
          score: 5,
          observation: '',
          photosBefore: [],
          updatedAt: '2026-12-09T00:00:00Z'
        }
      }
    }

    const summary = calculateAuditSummary(MUTCHA_TEMPLATE, responses, [
      {
        penaltyId: 'pen-02',
        title: 'Ingrediente vencido',
        points: -20,
        observation: 'Queso caducado',
        responsibleRole: 'GERENTE',
        dueDate: '2026-12-10',
        photosBefore: []
      }
    ])

    expect(summary.baseObtained).toBe(137)
    expect(summary.penaltiesTotal).toBe(-20)
    expect(summary.finalPoints).toBe(117)
    expect(summary.finalPercentage).toBe(85.4)
    expect(summary.healthStatus).toBe('SALUDABLE')
    expect(summary.requiresEscalation).toBe(true)
  })

  it('classifies Health Index thresholds accurately', () => {
    expect(getHealthStatus(95)).toBe('SOBRESALIENTE')
    expect(getHealthStatus(94.99)).toBe('SALUDABLE')
    expect(getHealthStatus(80)).toBe('SALUDABLE')
    expect(getHealthStatus(79.99)).toBe('EN_RIESGO')
    expect(getHealthStatus(70)).toBe('EN_RIESGO')
    expect(getHealthStatus(69.99)).toBe('CRITICA')
  })

  it('matches all 8 evaluated branches from Evaluacion_Operativa_MP_Diciembre.xlsx', () => {
    const { audits, actionItems } = createInitialSeedData()
    expect(audits).toHaveLength(8)

    const expected: Array<{ branchId: string; pct: number; resolved: number }> = [
      { branchId: 'br-diego', pct: 90.3, resolved: 0 },
      { branchId: 'br-livas', pct: 89.8, resolved: 1 },
      { branchId: 'br-rauls', pct: 88.3, resolved: 0 },
      { branchId: 'br-marg', pct: 86.0, resolved: 6 },
      { branchId: 'br-lindav', pct: 84.7, resolved: 0 },
      { branchId: 'br-lafe', pct: 84.5, resolved: 0 },
      { branchId: 'br-salinasv', pct: 82.8, resolved: 4 },
      { branchId: 'br-santar', pct: 80.2, resolved: 7 }
    ]

    for (const row of expected) {
      const audit = audits.find(a => a.branchId === row.branchId)
      expect(audit, `Audit missing for ${row.branchId}`).toBeDefined()
      expect(audit!.summary.finalPercentage).toBeCloseTo(row.pct, 1)

      const items = actionItems.filter(i => i.auditId === audit!.id)
      const rem = calculateRemediationSummary(items)
      expect(rem.resolvedItems).toBe(row.resolved)
    }
  })

  it('provides 3 isolated multi-tenant workspaces with valid scoring and action items', () => {
    const workspaces = createBuiltinWorkspaces()
    expect(workspaces.map(w => w.id)).toEqual(['mutcha-pizza', 'cafe-nomada', 'clinicas-aura'])

    for (const ws of workspaces) {
      expect(ws.branches.length).toBeGreaterThanOrEqual(6)
      expect(ws.templates.length).toBe(1)
      expect(ws.audits.length).toBeGreaterThanOrEqual(3)
      for (const audit of ws.audits) {
        expect(audit.summary.finalPercentage).toBeGreaterThanOrEqual(0)
        expect(audit.summary.finalPercentage).toBeLessThanOrEqual(100)
      }
    }
  })
})
