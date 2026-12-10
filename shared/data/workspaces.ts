import type {
  ActionItem,
  AppUser,
  Audit,
  AuditItemResponse,
  AuditTemplate,
  Branch,
  Organization
} from '../types/audit'
import {
  DEMO_USERS,
  MUTCHA_BRANCHES,
  MUTCHA_ORG,
  MUTCHA_TEMPLATE,
  createInitialSeedData
} from './mutcha-pizza'
import {
  calculateAuditSummary,
  calculateRemediationSummary,
  syncActionItemsFromAudit
} from '../utils/scoring'

export interface WorkspaceDataset {
  id: string
  label: string
  industryLabel: string
  organization: Organization
  users: AppUser[]
  branches: Branch[]
  templates: AuditTemplate[]
  audits: Audit[]
  actionItems: ActionItem[]
}

function makeThemedPhotoSvg(brand: string, label: string, subtitle: string, bg: string, badge: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <rect width="640" height="420" fill="${bg}"/>
    <rect x="28" y="28" width="584" height="364" rx="16" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="48" y="48" width="136" height="34" rx="17" fill="#ffffff"/>
    <text x="116" y="70" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="${bg}" text-anchor="middle">${badge}</text>
    <text x="48" y="210" font-family="Inter, Arial, sans-serif" font-size="27" font-weight="700" fill="#ffffff">${label}</text>
    <text x="48" y="248" font-family="Inter, Arial, sans-serif" font-size="16" fill="#ffffff" fill-opacity="0.9">${subtitle}</text>
    <text x="48" y="356" font-family="monospace" font-size="13" fill="#ffffff" fill-opacity="0.8">SONDA VERIFIED · ${brand}</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const GENERIC_SIGNATURE_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="140" viewBox="0 0 420 140">
    <rect width="420" height="140" fill="#ffffff"/>
    <path d="M35 92 C 70 30, 100 45, 118 84 C 130 105, 165 42, 195 68 C 225 90, 260 40, 298 72 C 330 92, 355 58, 382 65" fill="none" stroke="#111111" stroke-width="3" stroke-linecap="round"/>
    <line x1="30" y1="115" x2="390" y2="115" stroke="#d4d4d4" stroke-width="1.5"/>
  </svg>`
)}`

function buildWorkspaceAudits(
  org: Organization,
  template: AuditTemplate,
  branches: Branch[],
  specs: Array<{
    id: string
    folio: string
    branchId: string
    auditDate: string
    signed: boolean
    overrides: Record<string, { score: 0 | 1 | 2 | 3 | 4 | 5 | 'NA'; observation: string; photoLabel?: string }>
    penalties?: Audit['appliedPenalties']
    strengths: string[]
    opportunities: string[]
    resolveFirstN?: number
    submitNextN?: number
  }>
): { audits: Audit[]; actionItems: ActionItem[] } {
  const audits: Audit[] = []
  const allActionItems: ActionItem[] = []

  for (const spec of specs) {
    const branch = branches.find(b => b.id === spec.branchId)!
    const responses: Record<string, AuditItemResponse> = {}
    const now = `${spec.auditDate}T12:00:00Z`

    for (const area of template.areas) {
      for (const item of area.items) {
        const ov = spec.overrides[item.id]
        const score = ov ? ov.score : 5
        responses[item.id] = {
          itemId: item.id,
          score,
          observation: ov?.observation ?? '',
          responsibleRole: 'GERENTE',
          urgency: typeof score === 'number' && score <= 1 ? 'ALTA' : (typeof score === 'number' && score <= 3 ? 'MEDIA' : 'BAJA'),
          dueDate: '2026-12-16',
          photosBefore: ov?.photoLabel
            ? [{
                id: `ph-b-${spec.id}-${item.id}`,
                dataUrl: makeThemedPhotoSvg(org.name, ov.photoLabel, ov.observation, '#991b1b', 'ANTES'),
                caption: ov.photoLabel,
                takenAt: now
              }]
            : [],
          updatedAt: now
        }
      }
    }

    const appliedPenalties = spec.penalties ?? []
    const summary = calculateAuditSummary(
      template,
      responses,
      appliedPenalties,
      org.scoringConfig.healthThresholds,
      org.scoringConfig.criticalEscalationThreshold
    )

    const audit: Audit = {
      id: spec.id,
      orgId: org.id,
      folio: spec.folio,
      period: '2026-12',
      auditDate: spec.auditDate,
      auditTime: '10:45',
      visitType: 'MENSUAL',
      branchId: branch.id,
      branchSnapshot: {
        name: branch.name,
        code: branch.code,
        city: branch.city,
        type: branch.type,
        ownership: branch.ownership,
        franchiseeName: branch.franchiseeName,
        managerName: branch.managerName
      },
      auditorId: branch.assignedAuditorId,
      auditorName: branch.assignedAuditorName,
      templateId: template.id,
      templateVersion: template.version,
      templateSnapshot: JSON.parse(JSON.stringify(template)),
      status: spec.signed ? 'SIGNED' : 'IN_PROGRESS',
      responses,
      appliedPenalties,
      strengths: spec.strengths,
      opportunities: spec.opportunities,
      nextVisitDate: '2027-01-10',
      managerSignature: spec.signed
        ? {
            name: branch.managerName,
            role: 'Responsable de Unidad',
            dataUrl: GENERIC_SIGNATURE_SVG,
            signedAt: `${spec.auditDate}T12:30:00Z`
          }
        : undefined,
      summary,
      remediation: { totalItems: 0, resolvedItems: 0, submittedItems: 0, percentage: 100, status: 'COMPLETADO' },
      createdAt: now,
      updatedAt: now
    }

    const items = syncActionItemsFromAudit(audit, [])
    const resolveCount = spec.resolveFirstN ?? 0
    const submitCount = spec.submitNextN ?? 0

    items.forEach((item, idx) => {
      if (idx < resolveCount) {
        item.status = 'APPROVED'
        item.resolvedAt = '2026-12-08T18:00:00Z'
        item.managerNotes = 'Acción correctiva ejecutada y verificada en turno.'
        item.auditorReviewNotes = 'Evidencia conforme a estándar.'
        item.photosAfter = [{
          id: `ph-a-${item.id}`,
          dataUrl: makeThemedPhotoSvg(org.name, 'Corrección Validada', item.itemTitle, '#047857', 'DESPUÉS'),
          caption: 'Evidencia aprobada',
          takenAt: '2026-12-08T17:30:00Z'
        }]
      } else if (idx < resolveCount + submitCount) {
        item.status = 'SUBMITTED'
        item.managerNotes = 'Subsanación lista; adjunto foto para revisión.'
        item.photosAfter = [{
          id: `ph-a-${item.id}`,
          dataUrl: makeThemedPhotoSvg(org.name, 'Por Validar', item.itemTitle, '#1e40af', 'DESPUÉS'),
          caption: 'Enviada por gerente',
          takenAt: '2026-12-09T09:40:00Z'
        }]
      }
    })

    audit.remediation = calculateRemediationSummary(items)
    audits.push(audit)
    allActionItems.push(...items)
  }

  return { audits, actionItems: allActionItems }
}

// ============================================================================
// WORKSPACE 2: CAFÉ NÓMADA ROASTERS (Cafeterías de Especialidad)
// ============================================================================
function createCafeNomadaWorkspace(): WorkspaceDataset {
  const org: Organization = {
    id: 'org-cafe-nomada',
    name: 'Café Nómada Roasters',
    slug: 'cafe-nomada',
    industryLabel: 'Cafeterías de Especialidad',
    folioPrefix: 'CN',
    brandColor: '#111111',
    accentColor: '#FE6233',
    scoringConfig: {
      healthThresholds: { outstanding: 94, healthy: 82, atRisk: 72 },
      criticalEscalationThreshold: -20
    },
    features: {
      offlineMode: true,
      photoWatermark: true,
      recurrenceRadar: true,
      franchisePortal: true,
      autoComplianceNotice: true
    }
  }

  const users: AppUser[] = [
    { id: 'cn-super', orgId: org.id, name: 'Fundere · Super Admin', email: 'superadmin@fundere.mx', role: 'super_admin', branchIds: [], active: true },
    { id: 'cn-admin', orgId: org.id, name: 'Mariana Solís (Dirección)', email: 'direccion@cafenomada.mx', role: 'org_admin', branchIds: [], active: true },
    { id: 'cn-aud-1', orgId: org.id, name: 'Diego Herrera (Head Barista)', email: 'calidad@cafenomada.mx', role: 'auditor', branchIds: ['cn-roma', 'cn-condesa', 'cn-polanco', 'cn-coyo'], active: true },
    { id: 'cn-aud-2', orgId: org.id, name: 'Valeria Luna (Ops Norte)', email: 'ops@cafenomada.mx', role: 'auditor', branchIds: ['cn-prov', 'cn-sanpedro', 'cn-arbo', 'cn-ang'], active: true },
    { id: 'cn-mgr-roma', orgId: org.id, name: 'Emilio Navarro (Gerente Roma)', email: 'roma@cafenomada.mx', role: 'branch_manager', branchIds: ['cn-roma'], active: true },
    { id: 'cn-franq-1', orgId: org.id, name: 'Inversiones Café Occidente', email: 'socios@cafenomada.mx', role: 'franchisee', branchIds: ['cn-prov', 'cn-sanpedro', 'cn-arbo'], active: true }
  ]

  const branches: Branch[] = [
    { id: 'cn-roma', orgId: org.id, name: 'Roma Norte', code: 'Roma', city: 'CDMX', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Nómada', managerName: 'Emilio Navarro', managerId: 'cn-mgr-roma', assignedAuditorId: 'cn-aud-1', assignedAuditorName: 'Diego Herrera (Head Barista)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 88.5 }, { period: '2026-11', label: 'Nov', percentage: 91.0 }] },
    { id: 'cn-condesa', orgId: org.id, name: 'Parque México', code: 'Condesa', city: 'CDMX', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Nómada', managerName: 'Renata Campos', assignedAuditorId: 'cn-aud-1', assignedAuditorName: 'Diego Herrera (Head Barista)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 95.0 }, { period: '2026-11', label: 'Nov', percentage: 96.2 }] },
    { id: 'cn-polanco', orgId: org.id, name: 'Polanco Masaryk', code: 'Polanco', city: 'CDMX', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Masaryk', managerName: 'Sebastián Ortiz', assignedAuditorId: 'cn-aud-1', assignedAuditorName: 'Diego Herrera (Head Barista)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 82.0 }, { period: '2026-11', label: 'Nov', percentage: 85.4 }] },
    { id: 'cn-coyo', orgId: org.id, name: 'Coyoacán Centro', code: 'Coyo', city: 'CDMX', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Sur', managerName: 'Camila Vega', assignedAuditorId: 'cn-aud-1', assignedAuditorName: 'Diego Herrera (Head Barista)', active: true },
    { id: 'cn-prov', orgId: org.id, name: 'Providencia', code: 'Provi', city: 'Guadalajara', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Inversiones Café Occidente', franchiseeId: 'cn-franq-1', managerName: 'Andrés Salgado', assignedAuditorId: 'cn-aud-2', assignedAuditorName: 'Valeria Luna (Ops Norte)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 89.0 }, { period: '2026-11', label: 'Nov', percentage: 92.5 }] },
    { id: 'cn-sanpedro', orgId: org.id, name: 'San Pedro Arboleda', code: 'SPGG', city: 'Monterrey', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Inversiones Café Occidente', franchiseeId: 'cn-franq-1', managerName: 'Fernanda Garza', assignedAuditorId: 'cn-aud-2', assignedAuditorName: 'Valeria Luna (Ops Norte)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 84.0 }, { period: '2026-11', label: 'Nov', percentage: 78.5 }] },
    { id: 'cn-arbo', orgId: org.id, name: 'Punto Sao Paulo', code: 'SaoP', city: 'Guadalajara', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Inversiones Café Occidente', franchiseeId: 'cn-franq-1', managerName: 'Mateo Díaz', assignedAuditorId: 'cn-aud-2', assignedAuditorName: 'Valeria Luna (Ops Norte)', active: true },
    { id: 'cn-ang', orgId: org.id, name: 'Angelópolis', code: 'Angel', city: 'Puebla', type: 'FOOD_COURT', ownership: 'PROPIA', franchiseeName: 'Corporativo Nómada', managerName: 'Sofía Pineda', assignedAuditorId: 'cn-aud-2', assignedAuditorName: 'Valeria Luna (Ops Norte)', active: true }
  ]

  const template: AuditTemplate = {
    id: 'tpl-cafe-nomada-v1',
    orgId: org.id,
    name: 'Auditoría Estándar de Barra y Experiencia Café Nómada',
    version: 1,
    isActive: true,
    updatedAt: '2026-12-01T09:00:00Z',
    areas: [
      {
        id: 'cn-a1',
        order: 1,
        code: 'I',
        name: 'Barra y Espresso',
        items: [
          { id: 'cn-01', order: 1, subcategory: 'Extracción', title: 'Calibración diaria de molino registrada (25–30 seg / 36g)', maxPoints: 5, allowNA: false },
          { id: 'cn-02', order: 2, subcategory: 'Extracción', title: 'Temperatura de caldera estable (92°C–94°C) y purga de lanzas', maxPoints: 5, allowNA: false },
          { id: 'cn-03', order: 3, subcategory: 'Grano', title: 'Fecha de tueste vigente (< 21 días) y tolvas sin aceite rancio', maxPoints: 4, allowNA: false },
          { id: 'cn-04', order: 4, subcategory: 'Lácteos', title: 'Texturización y temperatura de leche estándar (60°C–65°C)', maxPoints: 4, allowNA: false },
          { id: 'cn-05', order: 5, subcategory: 'Limpieza', title: 'Backflush diario con cafiza y paños exclusivos por zona', maxPoints: 4, allowNA: false }
        ]
      },
      {
        id: 'cn-a2',
        order: 2,
        code: 'II',
        name: 'Panadería y Frescura',
        items: [
          { id: 'cn-06', order: 1, subcategory: 'Vitrina', title: 'Vitrina abastecida al 80%, limpia y con pinzas higienizadas', maxPoints: 4, allowNA: false },
          { id: 'cn-07', order: 2, subcategory: 'Caducidad', title: 'Etiquetado de horneado y rotación PEPS en repostería', maxPoints: 4, allowNA: false },
          { id: 'cn-08', order: 3, subcategory: 'Alimentos', title: 'Temperatura de cámara fría entre 0°C y 4°C con bitácora', maxPoints: 4, allowNA: false },
          { id: 'cn-09', order: 4, subcategory: 'Sándwiches', title: 'Gramaje y presentación conforme a ficha técnica', maxPoints: 3, allowNA: true }
        ]
      },
      {
        id: 'cn-a3',
        order: 3,
        code: 'III',
        name: 'Experiencia y Ambiente',
        items: [
          { id: 'cn-10', order: 1, subcategory: 'Atención', title: 'Bienvenida cálida < 5 seg y recomendación de grano del mes', maxPoints: 4, allowNA: false },
          { id: 'cn-11', order: 2, subcategory: 'Tiempos', title: 'Entrega de bebida en menos de 4 minutos en hora pico', maxPoints: 4, allowNA: false },
          { id: 'cn-12', order: 3, subcategory: 'Ambiente', title: 'Playlist oficial, iluminación cálida y aroma limpio en salón', maxPoints: 3, allowNA: true },
          { id: 'cn-13', order: 4, subcategory: 'Salón', title: 'Mesas desocupadas limpias en < 3 min y sanitarios impecables', maxPoints: 3, allowNA: true },
          { id: 'cn-14', order: 5, subcategory: 'Imagen', title: 'Baristas con mandil Nómada limpio y sin accesorios en manos', maxPoints: 3, allowNA: false }
        ]
      },
      {
        id: 'cn-a4',
        order: 4,
        code: 'IV',
        name: 'Operación y Caja',
        items: [
          { id: 'cn-15', order: 1, subcategory: 'Control', title: 'Merma diaria de leche y pan registrada en POS', maxPoints: 3, allowNA: false },
          { id: 'cn-16', order: 2, subcategory: 'Inventarios', title: 'Stock mínimo de leches vegetales y jarabes cubierto', maxPoints: 3, allowNA: false },
          { id: 'cn-17', order: 3, subcategory: 'Agua', title: 'Cambio vigente de filtro de agua (TDS dentro de rango)', maxPoints: 4, allowNA: false },
          { id: 'cn-18', order: 4, subcategory: 'Seguridad', title: 'Extintor vigente, botiquín completo y rutas despejadas', maxPoints: 2, allowNA: false },
          { id: 'cn-19', order: 5, subcategory: 'Apps', title: 'Pedidos de delivery empacados con sello antiderrame', maxPoints: 2, allowNA: true },
          { id: 'cn-20', order: 6, subcategory: 'Seguimiento', title: 'Plan de acción anterior subsanado al 100%', maxPoints: 3, allowNA: false }
        ]
      }
    ],
    criticalPenalties: [
      { id: 'cn-pen-1', title: 'Leche o insumo perecedero vencido en barra', points: -20, active: true },
      { id: 'cn-pen-2', title: 'Lanza de vapor con costra seca de leche sin purgar', points: -10, active: true },
      { id: 'cn-pen-3', title: 'Filtro de agua vencido afectando sabor del espresso', points: -10, active: true },
      { id: 'cn-pen-4', title: 'Evidencia de plagas en almacén de panadería', points: -20, active: true },
      { id: 'cn-pen-5', title: 'Diferencia grave no justificada en arqueo de caja', points: -15, active: true }
    ]
  }

  const { audits, actionItems } = buildWorkspaceAudits(org, template, branches, [
    {
      id: 'aud-cn-roma',
      folio: 'CN-2026-12-001',
      branchId: 'cn-roma',
      auditDate: '2026-12-05',
      signed: true,
      overrides: {
        'cn-01': { score: 3, observation: 'Extracción en 34 segundos; recalibrar molienda fina al abrir.', photoLabel: 'Calibración Molino' },
        'cn-05': { score: 2, observation: 'Falta paño exclusivo para lanza de vapor en estación derecha.', photoLabel: 'Paños de Barra' },
        'cn-07': { score: 3, observation: 'Charola de croissants sin etiqueta de hora de horneado.', photoLabel: 'Etiquetado Vitrina' }
      },
      strengths: ['Excelente hospitalidad y venta sugerida de grano de temporada.'],
      opportunities: ['Reforzar checklist de calibración matutina de espresso.'],
      resolveFirstN: 1,
      submitNextN: 1
    },
    {
      id: 'aud-cn-condesa',
      folio: 'CN-2026-12-002',
      branchId: 'cn-condesa',
      auditDate: '2026-12-06',
      signed: true,
      overrides: {
        'cn-12': { score: 4, observation: 'Volumen de música ligeramente alto en terraza.' }
      },
      strengths: ['Barra impecable y tiempos de despacho menores a 3 minutos.'],
      opportunities: ['Mantener nivel de audio conforme a guía ambiental.'],
      resolveFirstN: 1
    },
    {
      id: 'aud-cn-sanpedro',
      folio: 'CN-2026-12-003',
      branchId: 'cn-sanpedro',
      auditDate: '2026-12-07',
      signed: true,
      overrides: {
        'cn-05': { score: 1, observation: 'Residuo acumulado en ducha de grupo 2; requiere backflush profundo.', photoLabel: 'Grupo Espresso 2' },
        'cn-08': { score: 0, observation: 'Cámara fría a 6.8°C sin bitácora de mantenimiento.', photoLabel: 'Cámara Fría 6.8°C' },
        'cn-17': { score: 2, observation: 'Cartucho de filtro de agua próximo a vencer (TDS alto).' }
      },
      penalties: [
        {
          penaltyId: 'cn-pen-2',
          title: 'Lanza de vapor con costra seca de leche sin purgar',
          points: -10,
          observation: 'Detectado en turno vespertino durante inspección.',
          responsibleRole: 'GERENTE',
          dueDate: '2026-12-09',
          photosBefore: []
        },
        {
          penaltyId: 'cn-pen-3',
          title: 'Filtro de agua vencido afectando sabor del espresso',
          points: -10,
          observation: 'Solicitar cambio inmediato con proveedor técnico.',
          responsibleRole: 'FRANQUICIATARIO',
          dueDate: '2026-12-10',
          photosBefore: []
        }
      ],
      strengths: ['Excelente ubicación y flujo constante de clientes.'],
      opportunities: ['Mantenimiento inmediato a máquina de espresso y refrigeración.'],
      resolveFirstN: 0
    },
    {
      id: 'aud-cn-prov',
      folio: 'CN-2026-12-004',
      branchId: 'cn-prov',
      auditDate: '2026-12-08',
      signed: true,
      overrides: {
        'cn-07': { score: 3, observation: 'Faltó rotar dos piezas de panqué de limón.' }
      },
      strengths: ['Excelente consistencia en bebidas frías y latte art.'],
      opportunities: ['Reforzar etiqueta PEPS en cierre nocturno.'],
      resolveFirstN: 1
    }
  ])

  return {
    id: 'cafe-nomada',
    label: 'Café Nómada Roasters',
    industryLabel: 'Cafeterías de Especialidad · 8 barras',
    organization: org,
    users,
    branches,
    templates: [template],
    audits,
    actionItems
  }
}

// ============================================================================
// WORKSPACE 3: CLÍNICAS AURA DENTAL (Red de Clínicas de Salud)
// ============================================================================
function createClinicasAuraWorkspace(): WorkspaceDataset {
  const org: Organization = {
    id: 'org-clinicas-aura',
    name: 'Clínicas Aura Dental',
    slug: 'clinicas-aura',
    industryLabel: 'Salud · Clínicas Dentales',
    folioPrefix: 'CA',
    brandColor: '#111111',
    accentColor: '#FE6233',
    scoringConfig: {
      healthThresholds: { outstanding: 96, healthy: 85, atRisk: 75 },
      criticalEscalationThreshold: -20
    },
    features: {
      offlineMode: true,
      photoWatermark: true,
      recurrenceRadar: true,
      franchisePortal: true,
      autoComplianceNotice: true
    }
  }

  const users: AppUser[] = [
    { id: 'ca-super', orgId: org.id, name: 'Fundere · Super Admin', email: 'superadmin@fundere.mx', role: 'super_admin', branchIds: [], active: true },
    { id: 'ca-admin', orgId: org.id, name: 'Dra. Elena Vázquez (Dir. Médica)', email: 'direccion@clinicasaura.mx', role: 'org_admin', branchIds: [], active: true },
    { id: 'ca-aud-1', orgId: org.id, name: 'Dr. Javier Mora (Calidad COFEPRIS)', email: 'calidad@clinicasaura.mx', role: 'auditor', branchIds: ['ca-delvalle', 'ca-santafe', 'ca-satelite', 'ca-qro', 'ca-mty', 'ca-gdl'], active: true },
    { id: 'ca-mgr-1', orgId: org.id, name: 'Lic. Claudia Reyes (Clínica Del Valle)', email: 'delvalle@clinicasaura.mx', role: 'branch_manager', branchIds: ['ca-delvalle'], active: true },
    { id: 'ca-franq-1', orgId: org.id, name: 'Red Dental Bajío', email: 'socios@clinicasaura.mx', role: 'franchisee', branchIds: ['ca-qro', 'ca-gdl'], active: true }
  ]

  const branches: Branch[] = [
    { id: 'ca-delvalle', orgId: org.id, name: 'Clínica Del Valle', code: 'DelV', city: 'CDMX', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Aura', managerName: 'Lic. Claudia Reyes', managerId: 'ca-mgr-1', assignedAuditorId: 'ca-aud-1', assignedAuditorName: 'Dr. Javier Mora (Calidad COFEPRIS)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 93.0 }, { period: '2026-11', label: 'Nov', percentage: 95.2 }] },
    { id: 'ca-santafe', orgId: org.id, name: 'Clínica Santa Fe', code: 'StaFe', city: 'CDMX', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Aura', managerName: 'Dr. Pablo León', assignedAuditorId: 'ca-aud-1', assignedAuditorName: 'Dr. Javier Mora (Calidad COFEPRIS)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 96.4 }, { period: '2026-11', label: 'Nov', percentage: 97.1 }] },
    { id: 'ca-qro', orgId: org.id, name: 'Aura Juriquilla', code: 'QroJ', city: 'Querétaro', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Red Dental Bajío', franchiseeId: 'ca-franq-1', managerName: 'Dra. Karla Jiménez', assignedAuditorId: 'ca-aud-1', assignedAuditorName: 'Dr. Javier Mora (Calidad COFEPRIS)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 85.0 }, { period: '2026-11', label: 'Nov', percentage: 88.2 }] },
    { id: 'ca-gdl', orgId: org.id, name: 'Aura Puerta de Hierro', code: 'GdlPH', city: 'Guadalajara', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Red Dental Bajío', franchiseeId: 'ca-franq-1', managerName: 'Dr. Luis Ávila', assignedAuditorId: 'ca-aud-1', assignedAuditorName: 'Dr. Javier Mora (Calidad COFEPRIS)', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 90.0 }, { period: '2026-11', label: 'Nov', percentage: 91.5 }] },
    { id: 'ca-satelite', orgId: org.id, name: 'Aura Satélite', code: 'Satel', city: 'Edomex', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Aura', managerName: 'Dra. Mónica Cruz', assignedAuditorId: 'ca-aud-1', assignedAuditorName: 'Dr. Javier Mora (Calidad COFEPRIS)', active: true },
    { id: 'ca-mty', orgId: org.id, name: 'Aura Valle Oriente', code: 'MtyVO', city: 'Monterrey', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Salud Norte', managerName: 'Dr. Arturo Treviño', assignedAuditorId: 'ca-aud-1', assignedAuditorName: 'Dr. Javier Mora (Calidad COFEPRIS)', active: true }
  ]

  const template: AuditTemplate = {
    id: 'tpl-clinicas-aura-v1',
    orgId: org.id,
    name: 'Auditoría de Bioseguridad, Calidad Clínica y COFEPRIS',
    version: 1,
    isActive: true,
    updatedAt: '2026-12-01T08:00:00Z',
    areas: [
      {
        id: 'ca-a1',
        order: 1,
        code: 'I',
        name: 'Esterilización y Bioseguridad',
        items: [
          { id: 'ca-01', order: 1, subcategory: 'Autoclave', title: 'Bitácora de ciclos de autoclave y testigos biológicos al día', maxPoints: 6, allowNA: false },
          { id: 'ca-02', order: 2, subcategory: 'Instrumental', title: 'Instrumental empaquetado con viraje de indicador químico visible', maxPoints: 6, allowNA: false },
          { id: 'ca-03', order: 3, subcategory: 'RPBI', title: 'Contenedores RPBI señalizados y por debajo del 80% de capacidad', maxPoints: 5, allowNA: false },
          { id: 'ca-04', order: 4, subcategory: 'EPP', title: 'Personal clínico con bata, guantes, careta y cubrebocas N95', maxPoints: 4, allowNA: false },
          { id: 'ca-05', order: 5, subcategory: 'Desinfección', title: 'Protocolo de sanitización de sillón entre pacientes aplicado', maxPoints: 5, allowNA: false }
        ]
      },
      {
        id: 'ca-a2',
        order: 2,
        code: 'II',
        name: 'Recepción y Expediente',
        items: [
          { id: 'ca-06', order: 1, subcategory: 'NOM-004', title: 'Expedientes clínicos completos con consentimiento informado firmado', maxPoints: 5, allowNA: false },
          { id: 'ca-07', order: 2, subcategory: 'Sala Espera', title: 'Sala de espera limpia, sin demoras > 10 min y atención cordial', maxPoints: 4, allowNA: false },
          { id: 'ca-08', order: 3, subcategory: 'Privacidad', title: 'Aviso de privacidad visible y resguardo de datos de pacientes', maxPoints: 3, allowNA: false },
          { id: 'ca-09', order: 4, subcategory: 'Agenda', title: 'Confirmación automatizada de citas y seguimiento post-operatorio', maxPoints: 3, allowNA: false }
        ]
      },
      {
        id: 'ca-a3',
        order: 3,
        code: 'III',
        name: 'Equipamiento Clínico',
        items: [
          { id: 'ca-10', order: 1, subcategory: 'Rayos X', title: 'Equipo de radiografía calibrado y chaleco de plomo en buen estado', maxPoints: 5, allowNA: false },
          { id: 'ca-11', order: 2, subcategory: 'Unidades', title: 'Piezas de mano, lámparas de fotocurado y succión sin fallas', maxPoints: 4, allowNA: false },
          { id: 'ca-12', order: 3, subcategory: 'Insumos', title: 'Anestésicos y resinas dentro de fecha de caducidad (PEPS)', maxPoints: 5, allowNA: false },
          { id: 'ca-13', order: 4, subcategory: 'Urgencias', title: 'Carro rojo / botiquín de emergencias médicas completo y vigente', maxPoints: 5, allowNA: false }
        ]
      },
      {
        id: 'ca-a4',
        order: 4,
        code: 'IV',
        name: 'Normativa COFEPRIS',
        items: [
          { id: 'ca-14', order: 1, subcategory: 'Licencias', title: 'Aviso de funcionamiento y responsable sanitario visibles', maxPoints: 4, allowNA: false },
          { id: 'ca-15', order: 2, subcategory: 'Manifiestos', title: 'Manifiestos vigentes de recolección de residuos RPBI', maxPoints: 4, allowNA: false },
          { id: 'ca-16', order: 3, subcategory: 'Fumigación', title: 'Certificado de control de plagas vigente', maxPoints: 3, allowNA: false },
          { id: 'ca-17', order: 4, subcategory: 'Títulos', title: 'Cédulas profesionales de odontólogos exhibidas en consultorios', maxPoints: 3, allowNA: false },
          { id: 'ca-18', order: 5, subcategory: 'Seguimiento', title: 'Hallazgos de auditoría previa subsanados con evidencia', maxPoints: 4, allowNA: false }
        ]
      }
    ],
    criticalPenalties: [
      { id: 'ca-pen-1', title: 'Instrumental sin esterilizar o sin viraje de indicador químico', points: -30, active: true },
      { id: 'ca-pen-2', title: 'Anestésico o medicamento caducado en consultorio', points: -20, active: true },
      { id: 'ca-pen-3', title: 'Contenedor RPBI punzocortante rebosado (>80%)', points: -15, active: true },
      { id: 'ca-pen-4', title: 'Falta de consentimiento informado en procedimiento quirúrgico', points: -20, active: true },
      { id: 'ca-pen-5', title: 'Manifiesto de recolección RPBI vencido', points: -15, active: true }
    ]
  }

  const { audits, actionItems } = buildWorkspaceAudits(org, template, branches, [
    {
      id: 'aud-ca-delvalle',
      folio: 'CA-2026-12-001',
      branchId: 'ca-delvalle',
      auditDate: '2026-12-05',
      signed: true,
      overrides: {
        'ca-03': { score: 3, observation: 'Contenedor RPBI de consultorio 2 al 75%; programar reemplazo preventivo.', photoLabel: 'Contenedor RPBI' },
        'ca-06': { score: 4, observation: 'Un expediente con firma pendiente de aviso de privacidad.' }
      },
      strengths: ['Excelente trazabilidad en bitácora de autoclave y testigos biológicos.'],
      opportunities: ['Mantener reemplazo preventivo de contenedores RPBI al 70%.'],
      resolveFirstN: 1,
      submitNextN: 1
    },
    {
      id: 'aud-ca-santafe',
      folio: 'CA-2026-12-002',
      branchId: 'ca-santafe',
      auditDate: '2026-12-06',
      signed: true,
      overrides: {},
      strengths: ['Cumplimiento 100% en auditoría COFEPRIS y bioseguridad.'],
      opportunities: ['Compartir protocolo de esterilización como modelo para red de franquicias.']
    },
    {
      id: 'aud-ca-qro',
      folio: 'CA-2026-12-003',
      branchId: 'ca-qro',
      auditDate: '2026-12-07',
      signed: true,
      overrides: {
        'ca-01': { score: 2, observation: 'Faltaron registros de testigo biológico de la última semana.', photoLabel: 'Bitácora Autoclave' },
        'ca-13': { score: 1, observation: 'Epinefrina del botiquín próxima a vencer este mes.', photoLabel: 'Botiquín Urgencias' }
      },
      strengths: ['Instalaciones modernas y muy buena calificación de pacientes.'],
      opportunities: ['Regularizar bitácora semanal de esporas y renovar kit de urgencias.'],
      resolveFirstN: 0,
      submitNextN: 1
    }
  ])

  return {
    id: 'clinicas-aura',
    label: 'Clínicas Aura Dental',
    industryLabel: 'Salud · 6 clínicas dentales',
    organization: org,
    users,
    branches,
    templates: [template],
    audits,
    actionItems
  }
}

export function createBuiltinWorkspaces(): WorkspaceDataset[] {
  const mutchaSeed = createInitialSeedData()
  const mutchaWorkspace: WorkspaceDataset = {
    id: 'mutcha-pizza',
    label: 'Mutcha Pizza Corporativo',
    industryLabel: 'Restaurantes · 31 sucursales',
    organization: JSON.parse(JSON.stringify(MUTCHA_ORG)),
    users: JSON.parse(JSON.stringify(DEMO_USERS)),
    branches: JSON.parse(JSON.stringify(MUTCHA_BRANCHES)),
    templates: [JSON.parse(JSON.stringify(MUTCHA_TEMPLATE))],
    audits: mutchaSeed.audits,
    actionItems: mutchaSeed.actionItems
  }

  return [
    mutchaWorkspace,
    createCafeNomadaWorkspace(),
    createClinicasAuraWorkspace()
  ]
}
