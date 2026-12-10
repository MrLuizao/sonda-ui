export type UserRole = 'super_admin' | 'org_admin' | 'auditor' | 'branch_manager' | 'franchisee'

export type BranchType = 'CON_COMEDOR' | 'FOOD_COURT'
export type BranchOwnership = 'FRANQUICIA' | 'PROPIA'

export type ScoreValue = 0 | 1 | 2 | 3 | 4 | 5 | 'NA'
export type HealthStatus = 'SOBRESALIENTE' | 'SALUDABLE' | 'EN_RIESGO' | 'CRITICA'
export type RemediationStatus = 'NADA' | 'PENDIENTE' | 'COMPLETADO'
export type UrgencyLevel = 'ALTA' | 'MEDIA' | 'BAJA'
export type ActionItemStatus = 'OPEN' | 'SUBMITTED' | 'APPROVED' | 'REJECTED'
export type AuditStatus = 'IN_PROGRESS' | 'SIGNED' | 'CLOSED'
export type VisitType = 'MENSUAL' | 'REVISITA' | 'EXTRAORDINARIA'
export type ResponsibleRole = 'GERENTE' | 'COCINA' | 'CAJA' | 'MKT' | 'FRANQUICIATARIO'

export interface HealthThresholds {
  outstanding: number // >= 95
  healthy: number     // >= 80
  atRisk: number      // >= 70
}

export interface OrganizationFeatures {
  offlineMode: boolean
  photoWatermark: boolean
  recurrenceRadar: boolean
  franchisePortal: boolean
  autoComplianceNotice: boolean
}

export interface Organization {
  id: string
  name: string
  slug: string
  industryLabel?: string
  folioPrefix?: string
  brandColor: string
  accentColor: string
  scoringConfig: {
    healthThresholds: HealthThresholds
    criticalEscalationThreshold: number // <= -20
  }
  features: OrganizationFeatures
}

export interface AppUser {
  id: string
  orgId: string
  name: string
  email: string
  role: UserRole
  branchIds: string[] // empty means all branches (for org_admin) or assigned subset
  active: boolean
}

export interface Branch {
  id: string
  orgId: string
  name: string
  code: string
  city: string
  type: BranchType
  ownership: BranchOwnership
  franchiseeName: string
  franchiseeId?: string
  managerName: string
  managerId?: string
  assignedAuditorId: string
  assignedAuditorName: string
  active: boolean
  historicalScores?: Array<{ period: string; label: string; percentage: number }>
}

export interface AuditTemplateItem {
  id: string
  order: number
  subcategory: string
  title: string
  maxPoints: number
  allowNA: boolean
  autoNAForTypes?: BranchType[]
}

export interface AuditTemplateArea {
  id: string
  order: number
  code: string // I, II, III, IV, V
  name: string
  items: AuditTemplateItem[]
}

export interface CriticalPenaltyDefinition {
  id: string
  title: string
  points: number // negative number, e.g. -10, -20, -30
  active: boolean
  note?: string
}

export interface AuditTemplate {
  id: string
  orgId: string
  name: string
  version: number
  isActive: boolean
  updatedAt: string
  areas: AuditTemplateArea[]
  criticalPenalties: CriticalPenaltyDefinition[]
}

export interface PhotoEvidence {
  id: string
  dataUrl: string // base64/blob URL in local mode; Storage URL once Firebase is connected
  caption?: string
  takenAt: string
  pendingSync?: boolean
}

export interface AuditItemResponse {
  itemId: string
  score: ScoreValue | null
  observation: string
  responsibleRole?: ResponsibleRole
  urgency?: UrgencyLevel
  dueDate?: string
  photosBefore: PhotoEvidence[]
  updatedAt: string
}

export interface AppliedPenalty {
  penaltyId: string
  title: string
  points: number
  observation: string
  responsibleRole: ResponsibleRole
  dueDate: string
  photosBefore: PhotoEvidence[]
}

export interface AreaScoreBreakdown {
  areaId: string
  code: string
  name: string
  obtained: number
  maxApplicable: number
  percentage: number
  answeredCount: number
  totalCount: number
}

export interface AuditSummary {
  baseObtained: number
  baseMaxApplicable: number
  penaltiesTotal: number
  finalPoints: number
  finalPercentage: number
  healthStatus: HealthStatus
  requiresEscalation: boolean
  answeredItems: number
  totalItems: number
  areaBreakdown: AreaScoreBreakdown[]
}

export interface DigitalSignature {
  name: string
  role: string
  dataUrl: string
  signedAt: string
}

export interface ActionItem {
  id: string
  auditId: string
  branchId: string
  branchName: string
  period: string
  sourceType: 'CHECKLIST' | 'PENALTY'
  sourceId: string
  category: string
  itemTitle: string
  scoreObtained?: number
  correctiveAction: string
  responsibleRole: ResponsibleRole
  urgency: UrgencyLevel
  startDate: string
  dueDate: string
  resolvedAt?: string
  status: ActionItemStatus
  photosBefore: PhotoEvidence[]
  photosAfter: PhotoEvidence[]
  managerNotes?: string
  auditorReviewNotes?: string
  updatedAt: string
}

export interface RemediationSummary {
  totalItems: number
  resolvedItems: number
  submittedItems: number
  percentage: number
  status: RemediationStatus
  latestDueDate?: string
}

export interface Audit {
  id: string
  orgId: string
  folio: string
  period: string // YYYY-MM
  auditDate: string // YYYY-MM-DD
  auditTime: string // HH:mm
  visitType: VisitType
  branchId: string
  branchSnapshot: {
    name: string
    code: string
    city: string
    type: BranchType
    ownership: BranchOwnership
    franchiseeName: string
    managerName: string
  }
  auditorId: string
  auditorName: string
  templateId: string
  templateVersion: number
  templateSnapshot: AuditTemplate
  status: AuditStatus
  responses: Record<string, AuditItemResponse>
  appliedPenalties: AppliedPenalty[]
  strengths: string[]
  opportunities: string[]
  nextVisitDate?: string
  managerSignature?: DigitalSignature
  summary: AuditSummary
  remediation: RemediationSummary
  createdAt: string
  updatedAt: string
}
