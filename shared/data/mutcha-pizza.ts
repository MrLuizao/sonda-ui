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
    name: 'Erika Morales',
    email: 'erika.auditoria@mutchapizza.mx',
    role: 'auditor',
    branchIds: ['br-diego', 'br-lafe', 'br-lindav', 'br-livas', 'br-marg', 'br-rauls', 'br-salinasv', 'br-santar', 'br-berne', 'br-metro'],
    active: true
  },
  {
    id: 'usr-aud-nestor',
    orgId: MUTCHA_ORG.id,
    name: 'Néstor Garza',
    email: 'nestor.auditoria@mutchapizza.mx',
    role: 'auditor',
    branchIds: ['br-alle', 'br-anzu', 'br-ciene', 'br-ciud', 'br-contr', 'br-fundad', 'br-gale', 'br-garci', 'br-house', 'br-huin'],
    active: true
  },
  {
    id: 'usr-aud-santos',
    orgId: MUTCHA_ORG.id,
    name: 'Santos Treviño',
    email: 'santos.auditoria@mutchapizza.mx',
    role: 'auditor',
    branchIds: ['br-linar', 'br-montem', 'br-pesque', 'br-plazam', 'br-ramosa', 'br-rioja', 'br-santae', 'br-soli', 'br-topoc', 'br-vistas', 'br-zua'],
    active: true
  },
  {
    id: 'usr-mgr-diego',
    orgId: MUTCHA_ORG.id,
    name: 'Carlos Méndez (Gerente Diego Díaz)',
    email: 'gerente.diegodiaz@mutchapizza.mx',
    role: 'branch_manager',
    branchIds: ['br-diego'],
    active: true
  },
  {
    id: 'usr-franq-norte',
    orgId: MUTCHA_ORG.id,
    name: 'Grupo Franquicias Norte',
    email: 'socio.norte@mutchapizza.mx',
    role: 'franchisee',
    branchIds: ['br-diego', 'br-lafe', 'br-livas', 'br-lindav'],
    active: true
  }
]

export const MUTCHA_BRANCHES: Branch[] = [
  { id: 'br-alle', orgId: MUTCHA_ORG.id, name: 'Allende', code: 'Alle', city: 'Allende', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Sur NL', managerName: 'Luis Cavazos', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-anzu', orgId: MUTCHA_ORG.id, name: 'Anzures', code: 'Anzu', city: 'Juárez', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Oriente', managerName: 'Sofía Martínez', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-berne', orgId: MUTCHA_ORG.id, name: 'Berneses', code: 'Berne', city: 'San Nicolás', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Grupo San Nicolás', managerName: 'Marco Villarreal', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true },
  { id: 'br-ciene', orgId: MUTCHA_ORG.id, name: 'Ciénega', code: 'Ciene', city: 'Ciénega de Flores', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Diana López', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-ciud', orgId: MUTCHA_ORG.id, name: 'Ciudadela', code: 'Ciud', city: 'Juárez', type: 'FOOD_COURT', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Jorge Reyes', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-contr', orgId: MUTCHA_ORG.id, name: 'Contry', code: 'Contr', city: 'Monterrey', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Monterrey Sur', managerName: 'Valeria Cruz', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-diego', orgId: MUTCHA_ORG.id, name: 'Diego Díaz', code: 'Diego', city: 'San Nicolás', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Franquicias Norte', franchiseeId: 'usr-franq-norte', managerName: 'Carlos Méndez', managerId: 'usr-mgr-diego', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 86.2 }, { period: '2026-11', label: 'Nov', percentage: 89.4 }] },
  { id: 'br-fundad', orgId: MUTCHA_ORG.id, name: 'Fundadores', code: 'Fundad', city: 'Saltillo', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Coahuila', managerName: 'Héctor Ramos', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-gale', orgId: MUTCHA_ORG.id, name: 'Galeana', code: 'Gale', city: 'Galeana', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Sur NL', managerName: 'Rosaura Peña', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-garci', orgId: MUTCHA_ORG.id, name: 'García', code: 'Garci', city: 'García', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Fernando Ortiz', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-house', orgId: MUTCHA_ORG.id, name: 'House San Francisco', code: 'House', city: 'Juárez', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Oriente', managerName: 'Andrea Salinas', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-huin', orgId: MUTCHA_ORG.id, name: 'Huinalá', code: 'Huin', city: 'Apodaca', type: 'FOOD_COURT', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Ricardo Flores', assignedAuditorId: 'usr-aud-nestor', assignedAuditorName: 'Néstor Garza', active: true },
  { id: 'br-lafe', orgId: MUTCHA_ORG.id, name: 'La Fe', code: 'La Fe', city: 'San Nicolás', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Franquicias Norte', franchiseeId: 'usr-franq-norte', managerName: 'Paola Domínguez', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 92.1 }, { period: '2026-11', label: 'Nov', percentage: 95.8 }] },
  { id: 'br-linar', orgId: MUTCHA_ORG.id, name: 'Linares', code: 'Linar', city: 'Linares', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Sur NL', managerName: 'Arturo Cantú', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-lindav', orgId: MUTCHA_ORG.id, name: 'Linda Vista', code: 'Linda V', city: 'Guadalupe', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Franquicias Norte', franchiseeId: 'usr-franq-norte', managerName: 'Gabriela Soto', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 84.5 }, { period: '2026-11', label: 'Nov', percentage: 79.0 }] },
  { id: 'br-marg', orgId: MUTCHA_ORG.id, name: 'Margaritas', code: 'Marg', city: 'Guadalupe', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Guadalupe', managerName: 'Miguel Ángel Ruiz', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true },
  { id: 'br-metro', orgId: MUTCHA_ORG.id, name: 'Metroplex', code: 'Metro', city: 'Apodaca', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Apodaca', managerName: 'Lucía Herrera', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true },
  { id: 'br-montem', orgId: MUTCHA_ORG.id, name: 'Montemorelos', code: 'Montem', city: 'Montemorelos', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Sur NL', managerName: 'Sergio Tamez', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-livas', orgId: MUTCHA_ORG.id, name: 'Pablo Livas', code: 'Livas', city: 'Guadalupe', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Franquicias Norte', franchiseeId: 'usr-franq-norte', managerName: 'Daniela Ríos', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true, historicalScores: [{ period: '2026-10', label: 'Oct', percentage: 88.0 }, { period: '2026-11', label: 'Nov', percentage: 91.2 }] },
  { id: 'br-pesque', orgId: MUTCHA_ORG.id, name: 'Pesquería', code: 'Pesque', city: 'Pesquería', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Iván Lozano', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-plazam', orgId: MUTCHA_ORG.id, name: 'Plaza México', code: 'Plaza M', city: 'Monterrey', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Centro Mty', managerName: 'Karen Vargas', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-ramosa', orgId: MUTCHA_ORG.id, name: 'Ramos Arizpe', code: 'RamosA', city: 'Ramos Arizpe', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Coahuila', managerName: 'Eduardo Navarro', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-rauls', orgId: MUTCHA_ORG.id, name: 'Raúl Salinas', code: 'Raul S', city: 'Escobedo', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Grupo Escobedo', managerName: 'Patricia Medina', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true },
  { id: 'br-rioja', orgId: MUTCHA_ORG.id, name: 'La Rioja', code: 'Rioja', city: 'Monterrey', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Monterrey Sur', managerName: 'Roberto Garza', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-salinasv', orgId: MUTCHA_ORG.id, name: 'Salinas Victoria', code: 'Salinas V', city: 'Salinas Victoria', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Mónica Elizondo', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true },
  { id: 'br-santae', orgId: MUTCHA_ORG.id, name: 'Santa Elena', code: 'Santa E', city: 'Zuazua', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Óscar Morales', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-santar', orgId: MUTCHA_ORG.id, name: 'Santa Rosa', code: 'Santa R', city: 'Apodaca', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Apodaca', managerName: 'Alejandra Ponce', assignedAuditorId: 'usr-aud-erika', assignedAuditorName: 'Erika Morales', active: true },
  { id: 'br-soli', orgId: MUTCHA_ORG.id, name: 'Solidaridad', code: 'Soli', city: 'Monterrey', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Poniente', managerName: 'Raúl Castillo', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-topoc', orgId: MUTCHA_ORG.id, name: 'Topo Chico', code: 'TopoC', city: 'Monterrey', type: 'FOOD_COURT', ownership: 'FRANQUICIA', franchiseeName: 'Franquicia Poniente', managerName: 'Claudia Ibarra', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-vistas', orgId: MUTCHA_ORG.id, name: 'Vistas del Río', code: 'Vistas', city: 'Juárez', type: 'CON_COMEDOR', ownership: 'FRANQUICIA', franchiseeName: 'Operadora Oriente', managerName: 'José Luis Vega', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true },
  { id: 'br-zua', orgId: MUTCHA_ORG.id, name: 'Zuazua', code: 'Zua', city: 'Zuazua', type: 'CON_COMEDOR', ownership: 'PROPIA', franchiseeName: 'Corporativo Mutcha', managerName: 'Verónica Delgado', assignedAuditorId: 'usr-aud-santos', assignedAuditorName: 'Santos Treviño', active: true }
]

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

function buildResponses(
  branch: Branch,
  overrides: Record<string, { score: 0 | 1 | 2 | 3 | 4 | 5 | 'NA'; observation?: string; photoLabel?: string }>
): Record<string, AuditItemResponse> {
  const responses: Record<string, AuditItemResponse> = {}
  const now = '2026-12-08T15:30:00Z'

  for (const area of MUTCHA_TEMPLATE.areas) {
    for (const item of area.items) {
      const autoNA = item.autoNAForTypes?.includes(branch.type)
      const override = overrides[item.id]
      const score = override ? override.score : (autoNA ? 'NA' : 5)

      responses[item.id] = {
        itemId: item.id,
        score,
        observation: override?.observation ?? '',
        responsibleRole: 'GERENTE',
        urgency: typeof score === 'number' && score <= 1 ? 'ALTA' : (typeof score === 'number' && score <= 3 ? 'MEDIA' : 'BAJA'),
        dueDate: '2026-12-15',
        photosBefore: override?.photoLabel
          ? [{
              id: `ph-b-${branch.code}-${item.id}`,
              dataUrl: makeSamplePhotoSvg(override.photoLabel, override.observation || item.title, '#b91c1c', 'ANTES'),
              caption: override.photoLabel,
              takenAt: now
            }]
          : [],
        updatedAt: now
      }
    }
  }
  return responses
}

export function createInitialSeedData(): { audits: Audit[]; actionItems: ActionItem[] } {
  const configs: Array<{
    id: string
    folio: string
    branchId: string
    auditDate: string
    status: Audit['status']
    signed: boolean
    overrides: Record<string, { score: 0 | 1 | 2 | 3 | 4 | 5 | 'NA'; observation?: string; photoLabel?: string }>
    penalties?: Audit['appliedPenalties']
    strengths: string[]
    opportunities: string[]
    resolveFirstN?: number
    submitNextN?: number
  }> = [
    {
      id: 'aud-mp-diego-202612',
      folio: 'MP-2026-12-001',
      branchId: 'br-diego',
      auditDate: '2026-12-04',
      status: 'SIGNED',
      signed: true,
      overrides: {
        'im-19': { score: 2, observation: 'Residuo de grasa acumulada en campana trasera y rodillos de roladora.', photoLabel: 'Campana y Roladora' },
        'im-22': { score: 0, observation: 'Empaques de mesa fría con humedad y residuos de queso.', photoLabel: 'Empaque Mesa Fría' },
        'op-07': { score: 3, observation: 'Dos contenedores de pepperoni sin etiqueta de fecha PEPS.', photoLabel: 'Etiquetado PEPS' },
        'ad-04': { score: 2, observation: 'Bitácora de temperaturas incompleta en turno vespertino.', photoLabel: 'Bitácora Incompleta' }
      },
      strengths: [
        'Atención rápida y cordial en mostrador (< 5s).',
        'Excelente cocción y presentación de pizzas en hora pico.'
      ],
      opportunities: [
        'Reforzar programa de limpieza profunda en mesa fría y campanas.',
        'Asegurar llenado diario de bitácoras de temperatura en ambos turnos.'
      ],
      resolveFirstN: 1,
      submitNextN: 1
    },
    {
      id: 'aud-mp-lafe-202612',
      folio: 'MP-2026-12-002',
      branchId: 'br-lafe',
      auditDate: '2026-12-05',
      status: 'SIGNED',
      signed: true,
      overrides: {
        'im-07': { score: 0, observation: 'Dos focos fundidos en marquesina exterior izquierda.', photoLabel: 'Focos Exterior' },
        'sv-03': { score: 3, observation: 'Entregas a domicilio promediaron 52 min en fin de semana.' }
      },
      strengths: [
        'Cocina impecable y excelente control de gramaje.',
        'Certificados y bitácoras 100% al día.'
      ],
      opportunities: [
        'Sustituir luminarias exteriores fundidas antes del fin de semana.'
      ],
      resolveFirstN: 2
    },
    {
      id: 'aud-mp-livas-202612',
      folio: 'MP-2026-12-003',
      branchId: 'br-livas',
      auditDate: '2026-12-06',
      status: 'SIGNED',
      signed: true,
      overrides: {
        'im-23': { score: 2, observation: 'Parrilla inferior del refrigerador vertical requiere lavado profundo.', photoLabel: 'Refrigerador Vertical' },
        'pr-04': { score: 3, observation: 'Variación de +18g de queso en pizza grande durante prueba.', photoLabel: 'Porcionado Queso' },
        'op-12': { score: 0, observation: 'Báscula de línea sin batería, usando porcionado al tanteo.', photoLabel: 'Báscula Fuera de Servicio' }
      },
      strengths: [
        'Excelente orden en barra de Food Court y uniforme completo.'
      ],
      opportunities: [
        'Mantener básculas siempre calibradas y con baterías de repuesto.'
      ],
      resolveFirstN: 1,
      submitNextN: 1
    },
    {
      id: 'aud-mp-lindav-202612',
      folio: 'MP-2026-12-004',
      branchId: 'br-lindav',
      auditDate: '2026-12-07',
      status: 'SIGNED',
      signed: true,
      overrides: {
        'im-16': { score: 0, observation: 'Sanitario de clientes sin limpieza reciente y olor fuerte.', photoLabel: 'Sanitario Clientes' },
        'im-22': { score: 1, observation: 'Empaques de mesa fría rotos y acumulación de migajas.', photoLabel: 'Mesa Fría' },
        'pr-01': { score: 2, observation: 'Lote de masa con más de 40 horas de fermentación.' },
        'op-06': { score: 0, observation: 'Refrigerador de insumos registrando 7.5°C sin reporte a mantenimiento.', photoLabel: 'Termómetro 7.5°C' }
      },
      penalties: [
        {
          penaltyId: 'pen-09',
          title: 'Refrigerador fuera de temperatura (>4°C) sin acción correctiva',
          points: -10,
          observation: 'Equipo a 7.5°C sin bitácora de reporte técnico.',
          responsibleRole: 'GERENTE',
          dueDate: '2026-12-09',
          photosBefore: [{
            id: 'ph-pen-lindav',
            dataUrl: makeSamplePhotoSvg('Refrigerador 7.5°C', 'Fuera de rango permitido 0–4°C', '#991b1b', 'CRÍTICA'),
            caption: 'Temperatura fuera de rango',
            takenAt: '2026-12-07T14:20:00Z'
          }]
        },
        {
          penaltyId: 'pen-01',
          title: 'Baño fuera de condiciones higiénicas aceptables',
          points: -10,
          observation: 'Requiere limpieza profunda y bitácora cada 2 horas.',
          responsibleRole: 'GERENTE',
          dueDate: '2026-12-08',
          photosBefore: []
        }
      ],
      strengths: [
        'Personal completo y actitud positiva en atención.'
      ],
      opportunities: [
        'Atención inmediata a refrigeración y sanitarios (escalamiento a Dirección).'
      ],
      resolveFirstN: 0
    },
    {
      id: 'aud-mp-salinasv-202612',
      folio: 'MP-2026-12-005',
      branchId: 'br-salinasv',
      auditDate: '2026-12-08',
      status: 'SIGNED',
      signed: true,
      overrides: {
        'im-14': { score: 4, observation: 'Retirar aviso impreso en hoja blanca de puerta de cocina.' }
      },
      strengths: [
        'Sucursal modelo del periodo: 99%+ en ejecución operativa.',
        '100% de bitácoras y capacitación al corriente.'
      ],
      opportunities: [
        'Mantener comunicación oficial únicamente con material corporativo.'
      ],
      resolveFirstN: 1
    },
    {
      id: 'aud-mp-santar-202612',
      folio: 'MP-2026-12-006',
      branchId: 'br-santar',
      auditDate: '2026-12-09',
      status: 'IN_PROGRESS',
      signed: false,
      overrides: {
        'im-25': { score: 2, observation: 'Faltan trapos diferenciados por color en barra.' },
        'op-05': { score: 3, observation: 'Contenedor de champiñón sin tapa hermética.' }
      },
      strengths: [
        'Buena velocidad de despacho en Food Court.'
      ],
      opportunities: [
        'Completar kit de trapos por código de colores y tapas herméticas.'
      ]
    }
  ]

  const audits: Audit[] = []
  const allActionItems: ActionItem[] = []

  for (const cfg of configs) {
    const branch = MUTCHA_BRANCHES.find(b => b.id === cfg.branchId)!
    const responses = buildResponses(branch, cfg.overrides)
    const appliedPenalties = cfg.penalties ?? []
    const summary = calculateAuditSummary(MUTCHA_TEMPLATE, responses, appliedPenalties)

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
      auditorId: branch.assignedAuditorId,
      auditorName: branch.assignedAuditorName,
      templateId: MUTCHA_TEMPLATE.id,
      templateVersion: MUTCHA_TEMPLATE.version,
      templateSnapshot: structuredClone(MUTCHA_TEMPLATE),
      status: cfg.status,
      responses,
      appliedPenalties,
      strengths: cfg.strengths,
      opportunities: cfg.opportunities,
      nextVisitDate: '2027-01-08',
      managerSignature: cfg.signed
        ? {
            name: branch.managerName,
            role: 'Gerente de Sucursal',
            dataUrl: SAMPLE_SIGNATURE_SVG,
            signedAt: `${cfg.auditDate}T13:15:00Z`
          }
        : undefined,
      summary,
      remediation: {
        totalItems: 0,
        resolvedItems: 0,
        submittedItems: 0,
        percentage: 100,
        status: 'COMPLETADO'
      },
      createdAt: `${cfg.auditDate}T11:30:00Z`,
      updatedAt: `${cfg.auditDate}T13:20:00Z`
    }

    const items = syncActionItemsFromAudit(audit, [])
    const resolveCount = cfg.resolveFirstN ?? 0
    const submitCount = cfg.submitNextN ?? 0

    items.forEach((item, idx) => {
      if (idx < resolveCount) {
        item.status = 'APPROVED'
        item.resolvedAt = '2026-12-08T17:00:00Z'
        item.managerNotes = 'Limpieza profunda y corrección realizada con equipo completo.'
        item.auditorReviewNotes = 'Evidencia validada conforme a estándar.'
        item.photosAfter = [{
          id: `ph-a-${item.id}`,
          dataUrl: makeSamplePhotoSvg('Corrección Aplicada', item.itemTitle, '#047857', 'DESPUÉS'),
          caption: 'Evidencia de corrección aprobada',
          takenAt: '2026-12-08T16:30:00Z'
        }]
      } else if (idx < resolveCount + submitCount) {
        item.status = 'SUBMITTED'
        item.managerNotes = 'Se reemplazó y sanitizó el área; adjunto foto para validación.'
        item.photosAfter = [{
          id: `ph-a-${item.id}`,
          dataUrl: makeSamplePhotoSvg('En Validación', item.itemTitle, '#1d4ed8', 'DESPUÉS'),
          caption: 'Subida por gerente',
          takenAt: '2026-12-09T10:15:00Z'
        }]
      }
    })

    audit.remediation = calculateRemediationSummary(items)
    audits.push(audit)
    allActionItems.push(...items)
  }

  return { audits, actionItems: allActionItems }
}
