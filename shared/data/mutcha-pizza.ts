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
  calculateAuditSummary,
  calculateRemediationSummary,
  syncActionItemsFromAudit
} from '../utils/scoring'
import { EXCEL_MUTCHA_AUDITS, EXCEL_MUTCHA_BRANCHES } from './mutcha-pizza-excel'

export const MUTCHA_ORG: Organization = {
  id: 'org-mutcha-pizza',
  name: 'Mutcha Pizza Corporativo',
  slug: 'mutcha-pizza',
  industryLabel: 'Restaurantes · Pizzerías',
  folioPrefix: 'MP',
  brandColor: '#111111',
  accentColor: '#FE6233',
  scoringConfig: {
    healthThresholds: {
      outstanding: 95,
      healthy: 80,
      atRisk: 70
    },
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

export const DEMO_USERS: AppUser[] = [
  {
    id: 'usr-super-fundere',
    orgId: MUTCHA_ORG.id,
    name: 'Fundere · Super Admin',
    email: 'superadmin@fundere.mx',
    role: 'super_admin',
    branchIds: [],
    active: true
  },
  {
    id: 'usr-admin-1',
    orgId: MUTCHA_ORG.id,
    name: 'Dirección Operativa',
    email: 'direccion@mutchapizza.mx',
    role: 'org_admin',
    branchIds: [],
    active: true
  },
  {
    id: 'usr-aud-erika',
    orgId: MUTCHA_ORG.id,
    name: 'Erika (Supervisora)',
    email: 'erika.auditoria@mutchapizza.mx',
    role: 'auditor',
    branchIds: EXCEL_MUTCHA_BRANCHES.filter(b => b.assignedAuditorId === 'usr-aud-erika').map(b => b.id),
    active: true
  },
  {
    id: 'usr-aud-nestor',
    orgId: MUTCHA_ORG.id,
    name: 'Néstor (Supervisor)',
    email: 'nestor.auditoria@mutchapizza.mx',
    role: 'auditor',
    branchIds: EXCEL_MUTCHA_BRANCHES.filter(b => b.assignedAuditorId === 'usr-aud-nestor').map(b => b.id),
    active: true
  },
  {
    id: 'usr-aud-santos',
    orgId: MUTCHA_ORG.id,
    name: 'Santos (Supervisor)',
    email: 'santos.auditoria@mutchapizza.mx',
    role: 'auditor',
    branchIds: EXCEL_MUTCHA_BRANCHES.filter(b => b.assignedAuditorId === 'usr-aud-santos').map(b => b.id),
    active: true
  },
  {
    id: 'usr-mgr-diego',
    orgId: MUTCHA_ORG.id,
    name: 'Hilda (Gerente Diego Díaz)',
    email: 'gerente.diegodiaz@mutchapizza.mx',
    role: 'branch_manager',
    branchIds: ['br-diego'],
    active: true
  },
  {
    id: 'usr-franq-lucy',
    orgId: MUTCHA_ORG.id,
    name: 'Sra. Lucy (Franquiciataria)',
    email: 'socio.lucy@mutchapizza.mx',
    role: 'franchisee',
    branchIds: ['br-diego', 'br-lafe', 'br-lindav'],
    active: true
  }
]

export const MUTCHA_BRANCHES: Branch[] = EXCEL_MUTCHA_BRANCHES

export const MUTCHA_TEMPLATE: AuditTemplate = {
  id: 'tpl-mutcha-v1',
  orgId: MUTCHA_ORG.id,
  name: 'Auditoría Ejecutiva Operativa Mutcha Pizza',
  version: 1,
  isActive: true,
  updatedAt: '2026-12-01T10:00:00Z',
  areas: [
    {
      id: 'area-1',
      order: 1,
      code: 'I',
      name: 'Imagen de Marca',
      items: [
        // Exterior (7 x 1.5 = 10.5)
        { id: 'im-01', order: 1, subcategory: 'Exterior', title: 'Fachada limpia y en buen estado', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-02', order: 2, subcategory: 'Exterior', title: 'Letreros y luminosos limpios y encendidos', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-03', order: 3, subcategory: 'Exterior', title: 'Cristales y ventanales limpios sin manchas', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-04', order: 4, subcategory: 'Exterior', title: 'Banqueta y acceso principal barridos y despejados', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-05', order: 5, subcategory: 'Exterior', title: 'Banners y lonas vigentes en buen estado', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-06', order: 6, subcategory: 'Exterior', title: 'Estacionamiento / área frontal limpia (si aplica)', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-07', order: 7, subcategory: 'Exterior', title: 'Sin focos fundidos en exterior', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        // Interior (8 x 1.0 = 8.0)
        { id: 'im-08', order: 8, subcategory: 'Interior', title: 'Piso limpio, seco y libre de residuos', maxPoints: 1.0, allowNA: false },
        { id: 'im-09', order: 9, subcategory: 'Interior', title: 'Mostrador limpio, ordenado y libre de objetos personales', maxPoints: 1.0, allowNA: false },
        { id: 'im-10', order: 10, subcategory: 'Interior', title: 'Mesas, sillas y comedor limpios y alineados (si aplica)', maxPoints: 1.0, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-11', order: 11, subcategory: 'Interior', title: 'Orden general de tienda y áreas visibles', maxPoints: 1.0, allowNA: false },
        { id: 'im-12', order: 12, subcategory: 'Interior', title: 'Botes de basura limpios, con bolsa y sin desbordar', maxPoints: 1.0, allowNA: false },
        { id: 'im-13', order: 13, subcategory: 'Interior', title: 'Sin focos fundidos en interior', maxPoints: 1.0, allowNA: false },
        { id: 'im-14', order: 14, subcategory: 'Interior', title: 'Sin pegotes, cartulinas ni letreros improvisados', maxPoints: 1.0, allowNA: false },
        { id: 'im-15', order: 15, subcategory: 'Interior', title: 'Personal con uniforme completo, limpio y presentable', maxPoints: 1.0, allowNA: false },
        // Sanitarios (2.0, 2.0, 1.5 = 5.5)
        { id: 'im-16', order: 16, subcategory: 'Sanitarios', title: 'Baño limpio, desinfectado y sin mal olor', maxPoints: 2.0, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-17', order: 17, subcategory: 'Sanitarios', title: 'WC, lavabo, llave, descarga y drenaje funcionando', maxPoints: 2.0, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        { id: 'im-18', order: 18, subcategory: 'Sanitarios', title: 'Papel higiénico, jabón, bote y consumibles completos', maxPoints: 1.5, allowNA: true, autoNAForTypes: ['FOOD_COURT'] },
        // Cocina visible / limpieza (3.0, 1.0, 0.5, 3.0, 3.0, 1.0, 1.0, 1.0, 0.5 = 14.0)
        { id: 'im-19', order: 19, subcategory: 'Cocina visible / limpieza', title: 'Limpieza profunda de amasadora, roladora, campanas y horno', maxPoints: 3.0, allowNA: false },
        { id: 'im-20', order: 20, subcategory: 'Cocina visible / limpieza', title: 'Rack de rolado y cortinas limpias sin residuos de harina', maxPoints: 1.0, allowNA: false },
        { id: 'im-21', order: 21, subcategory: 'Cocina visible / limpieza', title: 'Desinfección correcta de verduras con Microdyn', maxPoints: 0.5, allowNA: false },
        { id: 'im-22', order: 22, subcategory: 'Cocina visible / limpieza', title: 'Mesa fría limpia incluyendo empaques y rejillas', maxPoints: 3.0, allowNA: false },
        { id: 'im-23', order: 23, subcategory: 'Cocina visible / limpieza', title: 'Refrigeradores limpios incluyendo empaques y parrillas', maxPoints: 3.0, allowNA: false },
        { id: 'im-24', order: 24, subcategory: 'Cocina visible / limpieza', title: 'Horno y campanas limpios por el exterior sin grasa acumulada', maxPoints: 1.0, allowNA: false },
        { id: 'im-25', order: 25, subcategory: 'Cocina visible / limpieza', title: 'Uso correcto de código de colores de trapos y solución sanitizante', maxPoints: 1.0, allowNA: false },
        { id: 'im-26', order: 26, subcategory: 'Cocina visible / limpieza', title: 'Contenedores, utensilios y área de preparación limpios', maxPoints: 1.0, allowNA: false },
        { id: 'im-27', order: 27, subcategory: 'Cocina visible / limpieza', title: 'Área de tarja, lavado y trapeadores limpia y ordenada', maxPoints: 0.5, allowNA: false }
      ]
    },
    {
      id: 'area-2',
      order: 2,
      code: 'II',
      name: 'Producto',
      items: [
        // Masa y proceso (3 x 3.0)
        { id: 'pr-01', order: 1, subcategory: 'Masa y proceso', title: 'Masa diaria dentro de ventana óptima (5–36 hrs)', maxPoints: 3.0, allowNA: false },
        { id: 'pr-02', order: 2, subcategory: 'Masa y proceso', title: 'Testales con peso correcto, empaque adecuado e identificación', maxPoints: 3.0, allowNA: false },
        { id: 'pr-03', order: 3, subcategory: 'Masa y proceso', title: 'Rolado correcto, reposo de 45 min y grosor estándar', maxPoints: 3.0, allowNA: false },
        // Receta / porcionado (4 x 3.0)
        { id: 'pr-04', order: 4, subcategory: 'Receta / porcionado', title: 'Gramaje exacto de queso e ingredientes por tamaño', maxPoints: 3.0, allowNA: false },
        { id: 'pr-05', order: 5, subcategory: 'Receta / porcionado', title: 'Cantidad y distribución uniforme de salsa', maxPoints: 3.0, allowNA: false },
        { id: 'pr-06', order: 6, subcategory: 'Receta / porcionado', title: 'Cantidad estándar de pepperoni / ingrediente principal', maxPoints: 3.0, allowNA: false },
        { id: 'pr-07', order: 7, subcategory: 'Receta / porcionado', title: 'Ayudas visuales y recetarios vigentes visibles en estación', maxPoints: 3.0, allowNA: false },
        // Cocción / presentación (6 x 3.0)
        { id: 'pr-08', order: 8, subcategory: 'Cocción / presentación', title: 'Cocción correcta (piso dorado, queso fundido sin quemar)', maxPoints: 3.0, allowNA: false },
        { id: 'pr-09', order: 9, subcategory: 'Cocción / presentación', title: 'Pizzas rellenas bien selladas y horneadas', maxPoints: 3.0, allowNA: true },
        { id: 'pr-10', order: 10, subcategory: 'Cocción / presentación', title: 'Corte correcto, parejo y completo', maxPoints: 3.0, allowNA: false },
        { id: 'pr-11', order: 11, subcategory: 'Cocción / presentación', title: 'Apariencia atractiva y conforme a estándar visual', maxPoints: 3.0, allowNA: false },
        { id: 'pr-12', order: 12, subcategory: 'Cocción / presentación', title: 'Empaque limpio, bien armado y sellado', maxPoints: 3.0, allowNA: false },
        { id: 'pr-13', order: 13, subcategory: 'Cocción / presentación', title: 'Entrega completa de salsitas, chile, parmesano y mantequilla', maxPoints: 3.0, allowNA: false },
        // Sabor / consistencia (2 x 3.0)
        { id: 'pr-14', order: 14, subcategory: 'Sabor / consistencia', title: 'Cultura de rehacer pizzas fuera de estándar antes de entregar', maxPoints: 3.0, allowNA: false },
        { id: 'pr-15', order: 15, subcategory: 'Sabor / consistencia', title: 'Textura de pan esponjosa y sabor consistente', maxPoints: 3.0, allowNA: false },
        // Complementos (1 x 3.0)
        { id: 'pr-16', order: 16, subcategory: 'Complementos', title: 'Complementos en estándar (espagueti, pan de ajo, canerroles, papas)', maxPoints: 3.0, allowNA: true }
      ]
    },
    {
      id: 'area-3',
      order: 3,
      code: 'III',
      name: 'Servicio',
      items: [
        { id: 'sv-01', order: 1, subcategory: 'Atención', title: 'Saludo inmediato al cliente en menos de 5 segundos', maxPoints: 2.0, allowNA: false },
        { id: 'sv-02', order: 2, subcategory: 'Atención', title: 'Actitud amable, sonriente y proactiva en mostrador', maxPoints: 3.0, allowNA: false },
        { id: 'sv-03', order: 3, subcategory: 'Rapidez', title: 'Tiempo de entrega en meta (Comedor/llevar 15-20m, Domicilio 45m)', maxPoints: 3.0, allowNA: false },
        { id: 'sv-04', order: 4, subcategory: 'Rapidez', title: 'Pedido completo y correcto a la primera', maxPoints: 2.0, allowNA: false },
        { id: 'sv-05', order: 5, subcategory: 'Canales', title: 'Atención oportuna por teléfono y WhatsApp', maxPoints: 2.0, allowNA: false },
        { id: 'sv-06', order: 6, subcategory: 'Canales', title: 'Apps y pedidos digitales sin retrasos ni reembolsos evitables', maxPoints: 1.0, allowNA: true },
        { id: 'sv-07', order: 7, subcategory: 'Quejas', title: 'Manejo adecuado y resolutivo de quejas de clientes', maxPoints: 1.0, allowNA: false },
        { id: 'sv-08', order: 8, subcategory: 'Cierre', title: 'Despedida cordial y agradecimiento al cliente', maxPoints: 1.0, allowNA: false }
      ]
    },
    {
      id: 'area-4',
      order: 4,
      code: 'IV',
      name: 'Operación',
      items: [
        // Apertura / cierre (4 x 1.0)
        { id: 'op-01', order: 1, subcategory: 'Apertura / cierre', title: 'Inicio ordenado y respeto estricto al horario publicado', maxPoints: 1.0, allowNA: false },
        { id: 'op-02', order: 2, subcategory: 'Apertura / cierre', title: 'Todas las áreas operando bajo estándar desde apertura', maxPoints: 1.0, allowNA: false },
        { id: 'op-03', order: 3, subcategory: 'Apertura / cierre', title: 'Equipos operando de forma segura y sin fallas críticas', maxPoints: 1.0, allowNA: false },
        { id: 'op-04', order: 4, subcategory: 'Apertura / cierre', title: 'Personal con cofias, cubrebocas, sin barba larga ni accesorios', maxPoints: 1.0, allowNA: false },
        // Refrigeración e inocuidad (1.0, 2.0, 1.0)
        { id: 'op-05', order: 5, subcategory: 'Refrigeración e inocuidad', title: 'Insumos resguardados en contenedores herméticos (Tuppers/Ziplock)', maxPoints: 1.0, allowNA: false },
        { id: 'op-06', order: 6, subcategory: 'Refrigeración e inocuidad', title: 'Temperatura de refrigeración controlada entre 0°C y 4°C', maxPoints: 2.0, allowNA: false },
        { id: 'op-07', order: 7, subcategory: 'Refrigeración e inocuidad', title: 'Control de caducidades, rotación PEPS y etiquetado vigente', maxPoints: 1.0, allowNA: false },
        // Inventarios / pedidos (2.0, 1.0, 2.0)
        { id: 'op-08', order: 8, subcategory: 'Inventarios / pedidos', title: 'Inventario verificado y enviado semanalmente en tiempo', maxPoints: 2.0, allowNA: false },
        { id: 'op-09', order: 9, subcategory: 'Inventarios / pedidos', title: 'Pedidos de insumos exclusivamente a proveedores autorizados', maxPoints: 1.0, allowNA: false },
        { id: 'op-10', order: 10, subcategory: 'Inventarios / pedidos', title: 'Archivo de análisis de sector (Colonización) actualizado', maxPoints: 2.0, allowNA: false },
        // Producción / estaciones (4 x 1.0)
        { id: 'op-11', order: 11, subcategory: 'Producción / estaciones', title: 'Mesa fría y refrigeradores abastecidos y listos para rush', maxPoints: 1.0, allowNA: false },
        { id: 'op-12', order: 12, subcategory: 'Producción / estaciones', title: 'Básculas limpias, calibradas y funcionando en estación', maxPoints: 1.0, allowNA: false },
        { id: 'op-13', order: 13, subcategory: 'Producción / estaciones', title: 'Estaciones de trabajo limpias durante la operación', maxPoints: 1.0, allowNA: false },
        { id: 'op-14', order: 14, subcategory: 'Producción / estaciones', title: 'Información operativa visible (pantalla de capacitación / metas)', maxPoints: 1.0, allowNA: false },
        // Costos / control (3 x 1.0)
        { id: 'op-15', order: 15, subcategory: 'Costos / control', title: 'Costo de materia prima dentro de meta corporativa (~30–32%)', maxPoints: 1.0, allowNA: false },
        { id: 'op-16', order: 16, subcategory: 'Costos / control', title: 'Diferencias de inventario y mermas bajo control', maxPoints: 1.0, allowNA: false },
        { id: 'op-17', order: 17, subcategory: 'Costos / control', title: 'Respeto estricto a promociones, combos y precios vigentes', maxPoints: 1.0, allowNA: false }
      ]
    },
    {
      id: 'area-5',
      order: 5,
      code: 'V',
      name: 'Administración y Capacitación',
      items: [
        { id: 'ad-01', order: 1, subcategory: 'Documentos', title: 'Certificado de fumigación vigente visible y lámpara antimosquitos activa', maxPoints: 3.0, allowNA: false },
        { id: 'ad-02', order: 2, subcategory: 'Capacitación', title: 'Más del 85% de capacitación completada y plantilla completa', maxPoints: 3.0, allowNA: false },
        { id: 'ad-03', order: 3, subcategory: 'Seguridad', title: 'Extintores vigentes y limpios + alarma antihumo funcionando', maxPoints: 2.0, allowNA: false },
        { id: 'ad-04', order: 4, subcategory: 'Bitácoras', title: 'Bitácoras completas, legibles y firmadas (temperaturas, cloro, limpieza)', maxPoints: 3.0, allowNA: false },
        { id: 'ad-05', order: 5, subcategory: 'Incidencias', title: 'Reporte diario de ventas y talachas enviado al grupo WhatsApp', maxPoints: 1.0, allowNA: false },
        { id: 'ad-06', order: 6, subcategory: 'Corporativo', title: 'Campañas, promociones y lineamientos corporativos vigentes aplicados', maxPoints: 1.0, allowNA: false },
        { id: 'ad-07', order: 7, subcategory: 'Seguimiento', title: 'Plan de acción anterior atendido en tiempo y forma con evidencia', maxPoints: 3.0, allowNA: false }
      ]
    }
  ],
  criticalPenalties: [
    { id: 'pen-01', title: 'Baño fuera de condiciones higiénicas aceptables', points: -10, active: true },
    { id: 'pen-02', title: 'Ingrediente vencido o en mal estado en área de producción', points: -20, active: true },
    { id: 'pen-03', title: 'Evidencia de plagas (cucarachas, roedores, etc.)', points: -10, active: true },
    { id: 'pen-04', title: 'Pizza fuera de especificación grave entregada al cliente', points: -30, active: true },
    { id: 'pen-05', title: 'Personal grosero o maltrato hacia clientes', points: -10, active: true },
    { id: 'pen-06', title: 'Remodelación comprometida vencida sin ejecución', points: -10, active: false, note: 'Desactivada en plantilla base según nota del Excel' },
    { id: 'pen-07', title: 'Imagen general de sucursal muy deteriorada', points: -8, active: false, note: 'Desactivada en plantilla base según nota del Excel' },
    { id: 'pen-08', title: 'Riesgo de seguridad grave (fuga de gas o falla eléctrica expuesta)', points: -20, active: true },
    { id: 'pen-09', title: 'Refrigerador fuera de temperatura (>4°C) sin acción correctiva', points: -10, active: true },
    { id: 'pen-10', title: 'Contaminación cruzada evidente o mal manejo de trapos', points: -10, active: true },
    { id: 'pen-11', title: 'Mentir, falsificar registros u ocultar evidencia de auditoría', points: -20, active: true }
  ]
}

// Inline sample SVG data URLs so Before/After photo UI and PDF embedding work 100% offline with zero external requests
function makeSamplePhotoSvg(label: string, subtitle: string, bg: string, badge: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">
    <rect width="640" height="420" fill="${bg}"/>
    <rect x="28" y="28" width="584" height="364" rx="16" fill="#ffffff" fill-opacity="0.12" stroke="#ffffff" stroke-opacity="0.35" stroke-width="2"/>
    <rect x="48" y="48" width="130" height="34" rx="17" fill="#ffffff"/>
    <text x="113" y="70" font-family="Inter, Arial, sans-serif" font-size="14" font-weight="700" fill="${bg}" text-anchor="middle">${badge}</text>
    <text x="48" y="210" font-family="Inter, Arial, sans-serif" font-size="28" font-weight="700" fill="#ffffff">${label}</text>
    <text x="48" y="248" font-family="Inter, Arial, sans-serif" font-size="17" fill="#ffffff" fill-opacity="0.9">${subtitle}</text>
    <text x="48" y="356" font-family="monospace" font-size="14" fill="#ffffff" fill-opacity="0.75">Evidencia Operativa · Mutcha Pizza</text>
  </svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}

const SAMPLE_SIGNATURE_SVG = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(
  `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="140" viewBox="0 0 420 140">
    <rect width="420" height="140" fill="#ffffff"/>
    <path d="M40 95 C 65 40, 95 35, 102 82 C 110 110, 138 55, 165 62 C 185 67, 175 95, 205 88 C 235 80, 255 48, 285 65 C 310 79, 340 72, 375 66" fill="none" stroke="#1e293b" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="30" y1="115" x2="390" y2="115" stroke="#cbd5e1" stroke-width="1.5"/>
  </svg>`
)}`

export function createInitialSeedData(): { audits: Audit[]; actionItems: ActionItem[] } {
  const audits: Audit[] = []
  const allActionItems: ActionItem[] = []

  for (const cfg of EXCEL_MUTCHA_AUDITS) {
    const branch = MUTCHA_BRANCHES.find(b => b.id === cfg.branchId)
    if (!branch) continue

    const responses: Record<string, AuditItemResponse> = {}
    const timestamp = `${cfg.auditDate}T12:00:00Z`
    let beforePhotoCount = 0

    for (const area of MUTCHA_TEMPLATE.areas) {
      for (const item of area.items) {
        const raw = cfg.responses[item.id]
        const override = cfg.actionOverrides[item.id]
        const score = raw ? raw.score : 5
        const isFinding = typeof score === 'number' && score < 5
        const obs = raw?.observation || override?.correctiveAction || ''

        const addBeforePhoto = isFinding && beforePhotoCount < 2
        if (addBeforePhoto) beforePhotoCount += 1

        responses[item.id] = {
          itemId: item.id,
          score,
          observation: obs,
          responsibleRole: override?.responsibleRole ?? raw?.responsibleRole ?? 'GERENTE',
          urgency: override?.urgency ?? (typeof score === 'number' && score <= 1 ? 'ALTA' : (typeof score === 'number' && score <= 3 ? 'MEDIA' : 'BAJA')),
          dueDate: override?.dueDate ?? raw?.dueDate ?? '2026-12-22',
          photosBefore: addBeforePhoto
            ? [{
                id: `ph-b-${branch.code}-${item.id}`,
                dataUrl: makeSamplePhotoSvg(
                  item.subcategory,
                  (obs || item.title).slice(0, 56),
                  '#b91c1c',
                  'ANTES'
                ),
                caption: obs || item.title,
                takenAt: timestamp
              }]
            : [],
          updatedAt: timestamp
        }
      }
    }

    const appliedPenalties: Audit['appliedPenalties'] = []
    const summary = calculateAuditSummary(MUTCHA_TEMPLATE, responses, appliedPenalties)

    const topOpportunities = Object.values(cfg.actionOverrides)
      .filter(a => a.correctiveAction)
      .slice(0, 3)
      .map(a => a.correctiveAction)

    const topStrengths = summary.areaBreakdown
      .filter(a => a.percentage >= 95)
      .map(a => `${a.code}. ${a.name} al ${a.percentage.toFixed(0)}% de cumplimiento.`)

    const audit: Audit = {
      id: cfg.id,
      orgId: MUTCHA_ORG.id,
      folio: cfg.folio,
      period: '2026-12',
      auditDate: cfg.auditDate,
      auditTime: '11:30',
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
      auditorId: cfg.auditorId,
      auditorName: cfg.auditorName,
      templateId: MUTCHA_TEMPLATE.id,
      templateVersion: MUTCHA_TEMPLATE.version,
      templateSnapshot: JSON.parse(JSON.stringify(MUTCHA_TEMPLATE)) as AuditTemplate,
      status: 'SIGNED',
      responses,
      appliedPenalties,
      strengths: topStrengths.length > 0 ? topStrengths : ['Ejecución estable en áreas clave de producto y servicio.'],
      opportunities: topOpportunities.length > 0 ? topOpportunities : ['Dar seguimiento a los puntos menores a 5 en plan de acción.'],
      nextVisitDate: '2027-01-08',
      managerSignature: {
        name: branch.managerName,
        role: 'Gerente de Sucursal',
        dataUrl: SAMPLE_SIGNATURE_SVG,
        signedAt: `${cfg.auditDate}T13:15:00Z`
      },
      summary,
      remediation: {
        totalItems: 0,
        resolvedItems: 0,
        submittedItems: 0,
        percentage: 0,
        status: 'NADA'
      },
      createdAt: `${cfg.auditDate}T11:30:00Z`,
      updatedAt: `${cfg.auditDate}T13:20:00Z`
    }

    const items = syncActionItemsFromAudit(audit, [])

    items.forEach((item) => {
      const ov = cfg.actionOverrides[item.sourceId]
      if (!ov) return
      if (ov.correctiveAction) {
        item.correctiveAction = ov.correctiveAction
      }
      item.responsibleRole = ov.responsibleRole
      item.urgency = ov.urgency
      if (ov.dueDate) {
        item.dueDate = ov.dueDate
      }
      if (ov.resolved) {
        item.status = 'APPROVED'
        item.resolvedAt = `${ov.resolvedDate || cfg.auditDate}T17:00:00Z`
        item.managerNotes = ov.notes || 'Corrección realizada y evidenciada por gerencia de sucursal.'
        item.auditorReviewNotes = 'Subsanación validada en seguimiento operativo.'
        item.photosAfter = [{
          id: `ph-a-${item.id}`,
          dataUrl: makeSamplePhotoSvg(
            'Subsanado',
            (ov.correctiveAction || item.itemTitle).slice(0, 56),
            '#047857',
            'DESPUÉS'
          ),
          caption: 'Evidencia de corrección aprobada',
          takenAt: `${ov.resolvedDate || cfg.auditDate}T16:30:00Z`
        }]
      }
    })

    audit.remediation = calculateRemediationSummary(items)
    audits.push(audit)
    allActionItems.push(...items)
  }

  return { audits, actionItems: allActionItems }
}
