import { describe, expect, it } from 'vitest'
import {
  ROLE_META,
  canAccessRoute,
  canAuditAndReview,
  canDeleteAudit,
  canManageOrganization,
  canManagePlatform,
  canUploadAfterEvidence,
  getDefaultHomeForRole
} from '../shared/utils/permissions'

describe('Sonda 5-Level User Permissions (RBAC)', () => {
  it('restricts /admin/settings exclusively to Level 1 super_admin (Fundere)', () => {
    expect(canAccessRoute('super_admin', '/admin/settings')).toBe(true)
    expect(canAccessRoute('org_admin', '/admin/settings')).toBe(false)
    expect(canAccessRoute('auditor', '/admin/settings')).toBe(false)
    expect(canAccessRoute('branch_manager', '/admin/settings')).toBe(false)
    expect(canAccessRoute('franchisee', '/admin/settings')).toBe(false)
  })

  it('allows org_admin and super_admin to manage branches, templates and users', () => {
    for (const path of ['/admin/branches', '/admin/templates', '/admin/users']) {
      expect(canAccessRoute('super_admin', path)).toBe(true)
      expect(canAccessRoute('org_admin', path)).toBe(true)
      expect(canAccessRoute('auditor', path)).toBe(false)
      expect(canAccessRoute('branch_manager', path)).toBe(false)
      expect(canAccessRoute('franchisee', path)).toBe(false)
    }
  })

  it('enforces capability boundaries per level', () => {
    expect(ROLE_META.super_admin.level).toBe(1)
    expect(ROLE_META.org_admin.level).toBe(2)
    expect(ROLE_META.auditor.level).toBe(3)
    expect(ROLE_META.branch_manager.level).toBe(4)
    expect(ROLE_META.franchisee.level).toBe(5)

    expect(canManagePlatform('super_admin')).toBe(true)
    expect(canManagePlatform('org_admin')).toBe(false)

    expect(canManageOrganization('org_admin')).toBe(true)
    expect(canManageOrganization('auditor')).toBe(false)

    expect(canAuditAndReview('auditor')).toBe(true)
    expect(canAuditAndReview('branch_manager')).toBe(false)

    expect(canUploadAfterEvidence('branch_manager')).toBe(true)
    expect(canUploadAfterEvidence('franchisee')).toBe(false)

    expect(getDefaultHomeForRole('branch_manager')).toBe('/commitments')
    expect(getDefaultHomeForRole('franchisee')).toBe('/franchise')
  })

  it('enforces RBAC delete rules for audits (admins always, auditors only own IN_PROGRESS)', () => {
    expect(canDeleteAudit('super_admin', 'SIGNED', 'usr-1', 'usr-2')).toBe(true)
    expect(canDeleteAudit('org_admin', 'SIGNED', 'usr-1', 'usr-2')).toBe(true)
    expect(canDeleteAudit('auditor', 'IN_PROGRESS', 'usr-aud-erika', 'usr-aud-erika')).toBe(true)
    expect(canDeleteAudit('auditor', 'IN_PROGRESS', 'usr-aud-erika', 'usr-aud-nestor')).toBe(false)
    expect(canDeleteAudit('auditor', 'SIGNED', 'usr-aud-erika', 'usr-aud-erika')).toBe(false)
    expect(canDeleteAudit('branch_manager', 'IN_PROGRESS', 'usr-mgr', 'usr-mgr')).toBe(false)
    expect(canDeleteAudit('franchisee', 'IN_PROGRESS')).toBe(false)
  })
})
