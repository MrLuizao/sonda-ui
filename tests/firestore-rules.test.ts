import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'

const rulesPath = resolve(__dirname, '../firestore.rules')
const rulesSource = readFileSync(rulesPath, 'utf-8')

describe('Firestore Security Rules Guardrails', () => {
  it('uses rules_version 2 and includes a root default-deny rule', () => {
    expect(rulesSource).toMatch(/rules_version\s*=\s*['"]2['"];/)
    expect(rulesSource).toMatch(/match\s+\/\{document=\*\*\}\s*\{[\s\S]*?allow\s+read,\s*write:\s*if\s+false;/)
  })

  it('never uses isValidId() on path wildcards inside allow read rules (prevents list/onSnapshot permission errors)', () => {
    const readRules = rulesSource.match(/allow\s+read\s*:[^;]+;/g) ?? []
    expect(readRules.length).toBeGreaterThanOrEqual(6)

    for (const rule of readRules) {
      expect(rule, `Read rule "${rule}" must not call isValidId() on wildcards`).not.toContain('isValidId(')
      expect(rule, `Read rule "${rule}" must require authentication`).toContain('isAuthenticated()')
    }
  })

  it('does not depend on unconfigured JWT custom claims on Spark plan', () => {
    // Ignore comments when checking active rule code
    const codeOnly = rulesSource.replace(/\/\/.*$/gm, '')
    expect(codeOnly).not.toContain('request.auth.token.role')
    expect(codeOnly).not.toContain('request.auth.token.orgId')
  })

  it('validates create and update on all organization subcollections', () => {
    const requiredValidators = [
      'isValidOrganization',
      'isValidBranch',
      'isValidTemplate',
      'isValidUser',
      'isValidAudit',
      'isValidActionItem'
    ]
    for (const fn of requiredValidators) {
      expect(rulesSource).toContain(`function ${fn}(`)
    }
  })

  it('allows authenticated delete on CRUD collections while protecting organizations and templates', () => {
    const codeOnly = rulesSource.replace(/\/\/.*$/gm, '')
    const deleteRules = codeOnly.match(/allow\s+delete\s*:[^;]+;/g) ?? []
    expect(deleteRules.length).toBeGreaterThanOrEqual(6)
    expect(deleteRules.filter(r => r.includes('isAuthenticated()')).length).toBe(4)
    expect(deleteRules.filter(r => r.includes('false')).length).toBe(2)
  })
})
