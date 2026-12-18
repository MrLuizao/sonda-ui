import type { UserRole } from '../types/audit'

export interface RoleMeta {
  level: 1 | 2 | 3 | 4 | 5
  shortLabel: string
  label: string
  description: string
  defaultHome: string
}

export const ROLE_META: Record<UserRole, RoleMeta> = {
  super_admin: {
    level: 1,
    shortLabel: 'Super Admin',
    label: 'Super Admin (Fundere)',
    description: 'Control total de plataforma SaaS, workspaces de clientes y módulos PLUS.',
    defaultHome: '/'
  },
  org_admin: {
    level: 2,
    shortLabel: 'Corporativo',
    label: 'Corporativo',
    description: 'Dirección de la empresa cliente: tablero, sucursales, plantillas y usuarios.',
    defaultHome: '/'
  },
  auditor: {
    level: 3,
    shortLabel: 'Auditor',
    label: 'Auditor / Evaluador',
    description: 'Ejecución de auditorías en campo, fotos, firma táctil y validación de subsanaciones.',
    defaultHome: '/'
  },
  branch_manager: {
    level: 4,
    shortLabel: 'Gerente',
    label: 'Gerente de Sucursal',
    description: 'Compromisos de su sucursal, subida de fotos del Después y firma de conformidad.',
    defaultHome: '/commitments'
  },
  franchisee: {
    level: 5,
    shortLabel: 'Franquiciatario',
    label: 'Franquiciatario',
    description: 'Seguimiento ejecutivo de sus sucursales, tendencia trimestral y descarga de PDFs.',
    defaultHome: '/franchise'
  }
}

const FALLBACK_ROLE_META: RoleMeta = {
  level: 5,
  shortLabel: 'Solo Lectura',
  label: 'Solo Lectura',
  description: 'Acceso ejecutivo de solo consulta sin permisos de modificación.',
  defaultHome: '/'
}

export function getRoleMeta(role: UserRole | string | undefined): RoleMeta {
  if (!role) return FALLBACK_ROLE_META
  return (ROLE_META as Record<string, RoleMeta>)[role] ?? FALLBACK_ROLE_META
}

export function getDefaultHomeForRole(role: UserRole): string {
  return getRoleMeta(role).defaultHome
}

export function canAccessRoute(role: UserRole, path: string): boolean {
  if (path.startsWith('/admin/settings')) {
    return role === 'super_admin'
  }
  if (path.startsWith('/admin')) {
    return role === 'super_admin' || role === 'org_admin'
  }
  if (path.startsWith('/franchise')) {
    return role === 'super_admin' || role === 'org_admin' || role === 'franchisee'
  }
  if (path.startsWith('/commitments')) {
    return true
  }
  if (path.startsWith('/audits')) {
    return true
  }
  if (path === '/') {
    return role === 'super_admin' || role === 'org_admin' || role === 'auditor'
  }
  return true
}

export function canManagePlatform(role: UserRole): boolean {
  return role === 'super_admin'
}

export function canManageOrganization(role: UserRole): boolean {
  return role === 'super_admin' || role === 'org_admin'
}

export function canAuditAndReview(role: UserRole): boolean {
  return role === 'super_admin' || role === 'org_admin' || role === 'auditor'
}

export function canUploadAfterEvidence(role: UserRole): boolean {
  return role === 'super_admin' || role === 'org_admin' || role === 'auditor' || role === 'branch_manager'
}

export function canDeleteAudit(
  role: UserRole,
  auditStatus: 'IN_PROGRESS' | 'SIGNED' | 'CLOSED',
  currentUserId?: string,
  auditAuditorId?: string
): boolean {
  if (role === 'super_admin' || role === 'org_admin') return true
  if (role === 'auditor' && auditStatus === 'IN_PROGRESS') {
    return !auditAuditorId || !currentUserId || auditAuditorId === currentUserId
  }
  return false
}
