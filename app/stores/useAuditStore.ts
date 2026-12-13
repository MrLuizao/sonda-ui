import { defineStore } from 'pinia'
import type {
  ActionItem,
  AppliedPenalty,
  AppUser,
  Audit,
  AuditItemResponse,
  AuditTemplate,
  Branch,
  DigitalSignature,
  Organization,
  PhotoEvidence,
  ResponsibleRole,
  ScoreValue,
  UrgencyLevel,
  VisitType
} from '~~/shared/types/audit'
import {
  createBuiltinWorkspaces,
  type WorkspaceDataset
} from '~~/shared/data/workspaces'
import {
  addDaysToIsoDate,
  calculateAuditSummary,
  calculateRemediationSummary,
  suggestUrgencyFromScore,
  syncActionItemsFromAudit
} from '~~/shared/utils/scoring'

const STORAGE_KEY = 'sonda_workspaces_state_v4'
const INTERNAL_WORKSPACE_IDS = new Set(['mutcha-pizza'])
const DEMO_WORKSPACE_IDS = new Set(['cafe-nomada', 'clinicas-aura'])
const pendingAuditTimers = new Map<string, ReturnType<typeof setTimeout>>()

function isWorkspaceVisible(id: string, showInternal: boolean, showDemo: boolean): boolean {
  if (!showInternal && INTERNAL_WORKSPACE_IDS.has(id)) return false
  if (!showDemo && DEMO_WORKSPACE_IDS.has(id)) return false
  return true
}

function deepClone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

interface PersistedMultiWorkspaceState {
  activeWorkspaceId: string
  configuredDefaultWorkspaceId?: string
  currentUserId: string
  isAuthenticated?: boolean
  workspaces: Record<string, WorkspaceDataset>
}

function createInitialWorkspacesMap(): Record<string, WorkspaceDataset> {
  const map: Record<string, WorkspaceDataset> = {}
  for (const ws of createBuiltinWorkspaces()) {
    map[ws.id] = ws
  }
  return map
}

export const useAuditStore = defineStore('audit', {
  state: () => {
    const config = useRuntimeConfig()
    const showInternalWorkspaces = Boolean(config.public.showInternalWorkspaces)
    const showDemoWorkspaces = Boolean(config.public.showDemoWorkspaces)
    const showSuperAdminOption = config.public.showSuperAdminOption !== false
    const configuredDefault = String(config.public.defaultWorkspaceId || 'mutcha-pizza')
    const workspaces = createInitialWorkspacesMap()
    const firstAllowed = Object.values(workspaces).find(ws =>
      isWorkspaceVisible(ws.id, showInternalWorkspaces, showDemoWorkspaces)
    ) ?? Object.values(workspaces)[0]!
    const safeDefaultId = isWorkspaceVisible(configuredDefault, showInternalWorkspaces, showDemoWorkspaces)
      ? configuredDefault
      : firstAllowed.id
    const initial = workspaces[safeDefaultId] ?? firstAllowed
    const defaultUser = showSuperAdminOption
      ? initial.users[0]!
      : (initial.users.find(u => u.role !== 'super_admin') ?? initial.users[0]!)
    return {
      hydrated: false,
      isAuthenticated: false,
      cloudStatus: 'idle' as 'idle' | 'syncing' | 'connected' | 'error',
      cloudError: null as string | null,
      lastCloudSyncAt: null as string | null,
      showInternalWorkspaces,
      showDemoWorkspaces,
      showSuperAdminOption,
      defaultWorkspaceId: initial.id,
      isOfflineSimulated: false,
      pendingSyncCount: 0,
      activeWorkspaceId: initial.id,
      workspaces,
      organization: deepClone(initial.organization) as Organization,
      users: deepClone(initial.users) as AppUser[],
      currentUserId: defaultUser.id,
      branches: deepClone(initial.branches) as Branch[],
      templates: deepClone(initial.templates) as AuditTemplate[],
      audits: deepClone(initial.audits) as Audit[],
      actionItems: deepClone(initial.actionItems) as ActionItem[]
    }
  },

  getters: {
    selectableUsers(state): AppUser[] {
      return state.showSuperAdminOption
        ? state.users
        : state.users.filter(u => u.role !== 'super_admin')
    },
    availableWorkspaces(state): Array<{ id: string; label: string; industryLabel: string; branchCount: number }> {
      return Object.values(state.workspaces)
        .filter(ws => isWorkspaceVisible(ws.id, state.showInternalWorkspaces, state.showDemoWorkspaces))
        .map(ws => ({
          id: ws.id,
          label: ws.organization.name,
          industryLabel: ws.organization.industryLabel || ws.industryLabel,
          branchCount: ws.branches.length
        }))
    },

    currentUser(state): AppUser {
      return state.users.find(u => u.id === state.currentUserId) ?? state.users[0]!
    },

    isSuperAdmin(state): boolean {
      const user = state.users.find(u => u.id === state.currentUserId) ?? state.users[0]!
      return user.role === 'super_admin'
    },

    activeTemplate(state): AuditTemplate {
      return state.templates.find(t => t.isActive) ?? state.templates[0]!
    },

    visibleBranches(state): Branch[] {
      const user = state.users.find(u => u.id === state.currentUserId) ?? state.users[0]!
      if (user.role === 'super_admin' || user.role === 'org_admin') return state.branches
      if (user.branchIds.length === 0) return state.branches
      return state.branches.filter(b => user.branchIds.includes(b.id))
    },

    visibleAudits(state): Audit[] {
      const user = state.users.find(u => u.id === state.currentUserId) ?? state.users[0]!
      if (user.role === 'super_admin' || user.role === 'org_admin') return state.audits
      if (user.role === 'auditor') {
        return state.audits.filter(
          a => a.auditorId === user.id || user.branchIds.includes(a.branchId)
        )
      }
      return state.audits.filter(a => user.branchIds.includes(a.branchId))
    },

    visibleActionItems(state): ActionItem[] {
      const user = state.users.find(u => u.id === state.currentUserId) ?? state.users[0]!
      if (user.role === 'super_admin' || user.role === 'org_admin') return state.actionItems
      if (user.role === 'auditor') {
        const auditIds = new Set(
          state.audits
            .filter(a => a.auditorId === user.id || user.branchIds.includes(a.branchId))
            .map(a => a.id)
        )
        return state.actionItems.filter(item => auditIds.has(item.auditId))
      }
      return state.actionItems.filter(item => user.branchIds.includes(item.branchId))
    }
  },

  actions: {
    hydrateFromStorage() {
      if (this.hydrated || !import.meta.client) return
      try {
        const sessionCookie = useCookie<string | null>('sonda_session')
        if (sessionCookie.value) {
          this.isAuthenticated = true
        }
        const raw = localStorage.getItem(STORAGE_KEY)
        if (raw) {
          const parsed = JSON.parse(raw) as PersistedMultiWorkspaceState
          if (parsed?.workspaces && parsed.activeWorkspaceId && parsed.workspaces[parsed.activeWorkspaceId]) {
            const builtins = createInitialWorkspacesMap()
            this.workspaces = { ...builtins, ...parsed.workspaces }
            const defaultChanged = parsed.configuredDefaultWorkspaceId !== this.defaultWorkspaceId
            const requestedId = (defaultChanged || !isWorkspaceVisible(parsed.activeWorkspaceId, this.showInternalWorkspaces, this.showDemoWorkspaces))
              ? this.defaultWorkspaceId
              : parsed.activeWorkspaceId
            const active = this.workspaces[requestedId] ?? this.workspaces[this.defaultWorkspaceId] ?? Object.values(this.workspaces)[0]!
            this._applyWorkspaceToState(active, requestedId === parsed.activeWorkspaceId ? parsed.currentUserId : undefined)
            if (defaultChanged || requestedId !== parsed.activeWorkspaceId) {
              this.persistToStorage()
            }
          }
        }
      } catch {
        // Fallback silently to initial seed
      } finally {
        this.hydrated = true
      }
    },

    _syncActiveToMap() {
      this.workspaces[this.activeWorkspaceId] = {
        id: this.activeWorkspaceId,
        label: this.organization.name,
        industryLabel: this.organization.industryLabel || 'Operaciones Multi-Sucursal',
        organization: deepClone(this.organization),
        users: deepClone(this.users),
        branches: deepClone(this.branches),
        templates: deepClone(this.templates),
        audits: deepClone(this.audits),
        actionItems: deepClone(this.actionItems)
      }
    },

    _applyWorkspaceToState(ws: WorkspaceDataset, preferredUserId?: string) {
      this.activeWorkspaceId = ws.id
      this.organization = deepClone(ws.organization)
      this.users = deepClone(ws.users)
      this.branches = deepClone(ws.branches)
      this.templates = deepClone(ws.templates)
      this.audits = deepClone(ws.audits)
      this.actionItems = deepClone(ws.actionItems)
      const allowedUsers = this.showSuperAdminOption
        ? this.users
        : this.users.filter(u => u.role !== 'super_admin')
      this.currentUserId = (preferredUserId && allowedUsers.some(u => u.id === preferredUserId))
        ? preferredUserId
        : (allowedUsers[0]?.id ?? this.users[0]?.id ?? '')
    },

    persistToStorage() {
      this._syncActiveToMap()
      if (!import.meta.client) return
      if (this.isOfflineSimulated) {
        this.pendingSyncCount += 1
      }
      const payload: PersistedMultiWorkspaceState = {
        activeWorkspaceId: this.activeWorkspaceId,
        configuredDefaultWorkspaceId: this.defaultWorkspaceId,
        currentUserId: this.currentUserId,
        isAuthenticated: this.isAuthenticated,
        workspaces: this.workspaces
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
      } catch {
        // Ignore quota errors in demo mode
      }
    },

    switchWorkspace(workspaceId: string) {
      if (workspaceId === this.activeWorkspaceId) return
      const target = this.workspaces[workspaceId]
      if (!target) return
      this._syncActiveToMap()
      this._applyWorkspaceToState(target)
      this.persistToStorage()
    },

    exportCurrentWorkspaceJson(): string {
      this._syncActiveToMap()
      return JSON.stringify(this.workspaces[this.activeWorkspaceId], null, 2)
    },

    importWorkspaceJson(rawJson: string): { ok: boolean; error?: string; workspaceName?: string } {
      try {
        const parsed = JSON.parse(rawJson) as Partial<WorkspaceDataset>
        if (!parsed?.organization?.name || !Array.isArray(parsed.branches) || !Array.isArray(parsed.templates) || parsed.templates.length === 0) {
          return { ok: false, error: 'El JSON debe incluir organization.name, branches[] y al menos 1 plantilla en templates[].' }
        }
        const id = parsed.id || `custom-${Date.now()}`
        const users: AppUser[] = Array.isArray(parsed.users) && parsed.users.length > 0
          ? parsed.users
          : [{
              id: `${id}-admin`,
              orgId: parsed.organization.id || id,
              name: `Dirección ${parsed.organization.name}`,
              email: `admin@${parsed.organization.slug || 'empresa'}.mx`,
              role: 'org_admin',
              branchIds: [],
              active: true
            }]

        const dataset: WorkspaceDataset = {
          id,
          label: parsed.organization.name,
          industryLabel: parsed.organization.industryLabel || parsed.industryLabel || 'Workspace Importado',
          organization: {
            ...parsed.organization,
            features: {
              offlineMode: true,
              photoWatermark: true,
              recurrenceRadar: true,
              franchisePortal: true,
              autoComplianceNotice: true,
              ...(parsed.organization.features ?? {})
            }
          },
          users,
          branches: parsed.branches,
          templates: parsed.templates,
          audits: Array.isArray(parsed.audits) ? parsed.audits : [],
          actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : []
        }

        this._syncActiveToMap()
        this.workspaces[dataset.id] = dataset
        this._applyWorkspaceToState(dataset)
        this.persistToStorage()
        return { ok: true, workspaceName: dataset.organization.name }
      } catch {
        return { ok: false, error: 'Archivo JSON inválido. Verifica la sintaxis e intenta de nuevo.' }
      }
    },

    resetDemoData() {
      const fresh = createInitialWorkspacesMap()
      this.workspaces = fresh
      const fallbackId = this.showInternalWorkspaces ? this.activeWorkspaceId : 'cafe-nomada'
      const target = fresh[fallbackId] ?? fresh['cafe-nomada']!
      this._applyWorkspaceToState(target)
      this.pendingSyncCount = 0
      if (import.meta.client) {
        localStorage.removeItem(STORAGE_KEY)
      }
    },

    setCurrentUser(userId: string) {
      if (this.users.some(u => u.id === userId)) {
        this.currentUserId = userId
        this.isAuthenticated = true
        const sessionCookie = useCookie<string | null>('sonda_session')
        sessionCookie.value = userId
        this.persistToStorage()
      }
    },

    loginAsUser(userId: string) {
      const target = this.users.find(u => u.id === userId)
      if (!target) return null
      this.currentUserId = target.id
      this.isAuthenticated = true
      const sessionCookie = useCookie<string | null>('sonda_session')
      sessionCookie.value = target.id
      this.persistToStorage()
      return target
    },

    loginWithEmail(email: string) {
      const normalized = email.trim().toLowerCase()
      const matched = this.users.find(u => u.email.toLowerCase() === normalized) ?? this.users[0]!
      this.currentUserId = matched.id
      this.isAuthenticated = true
      const sessionCookie = useCookie<string | null>('sonda_session')
      sessionCookie.value = matched.id
      this.persistToStorage()
      return matched
    },

    logout() {
      this.isAuthenticated = false
      const sessionCookie = useCookie<string | null>('sonda_session')
      sessionCookie.value = null
      if (import.meta.client) {
        const fbSync = useFirebaseSync()
        fbSync.stopCloudSubscriptions()
        void fbSync.signOutFromFirebaseAuth()
      }
      this.cloudStatus = 'idle'
      this.persistToStorage()
    },

    applyCloudSnapshot(data: Partial<WorkspaceDataset>) {
      if (data.organization) {
        this.organization = deepClone(data.organization)
      }
      if (Array.isArray(data.branches)) {
        this.branches = deepClone(data.branches).sort((a, b) => a.name.localeCompare(b.name))
      }
      if (Array.isArray(data.templates) && data.templates.length > 0) {
        this.templates = deepClone(data.templates)
      }
      if (Array.isArray(data.users) && data.users.length > 0) {
        this.users = deepClone(data.users)
      }
      if (Array.isArray(data.audits)) {
        this.audits = deepClone(data.audits).sort((a, b) => b.auditDate.localeCompare(a.auditDate))
      }
      if (Array.isArray(data.actionItems)) {
        const validAuditIds = new Set(this.audits.map(a => a.id))
        this.actionItems = deepClone(data.actionItems).filter(i => validAuditIds.has(i.auditId))
      }
      this.persistToStorage()
    },

    async initCloudSync() {
      if (!import.meta.client) return
      const fbSync = useFirebaseSync()
      if (!fbSync.isConfigured.value) return

      this.cloudStatus = 'syncing'
      this.cloudError = null

      const orgId = this.organization.id
      const loaded = await fbSync.loadWorkspaceFromCloud(orgId)

      if (loaded.ok && loaded.data) {
        this.applyCloudSnapshot(loaded.data)
        this.cloudStatus = 'connected'
        this.lastCloudSyncAt = new Date().toISOString()
      } else if (loaded.exists === false) {
        // First time on Firestore: automatically seed the real Mutcha Pizza Excel dataset
        this._syncActiveToMap()
        const activeWs = this.workspaces[this.activeWorkspaceId]
        if (activeWs) {
          const pushed = await fbSync.syncWorkspaceToCloud(activeWs)
          if (pushed.ok) {
            this.cloudStatus = 'connected'
            this.lastCloudSyncAt = new Date().toISOString()
          } else {
            this.cloudStatus = 'error'
            this.cloudError = pushed.error || 'No se pudo subir el catálogo inicial a Firestore.'
            return
          }
        }
      } else {
        this.cloudStatus = 'error'
        this.cloudError = loaded.error || 'Error de conexión con Firestore.'
        return
      }

      // Live real-time listeners (onSnapshot)
      await fbSync.subscribeToOrganizationCloud(orgId, {
        onOrganization: (org) => {
          this.organization = deepClone(org)
          this.lastCloudSyncAt = new Date().toISOString()
          this.persistToStorage()
        },
        onBranches: (branches) => {
          this.branches = deepClone(branches).sort((a, b) => a.name.localeCompare(b.name))
          this.persistToStorage()
        },
        onTemplates: (templates) => {
          if (templates.length > 0) {
            this.templates = deepClone(templates)
            this.persistToStorage()
          }
        },
        onUsers: (users) => {
          if (users.length > 0) {
            this.users = deepClone(users)
            this.persistToStorage()
          }
        },
        onAudits: (audits) => {
          this.audits = deepClone(audits).sort((a, b) => b.auditDate.localeCompare(a.auditDate))
          const validAuditIds = new Set(this.audits.map(a => a.id))
          this.actionItems = this.actionItems.filter(i => validAuditIds.has(i.auditId))
          this.lastCloudSyncAt = new Date().toISOString()
          this.persistToStorage()
        },
        onError: (err) => {
          this.cloudStatus = 'error'
          this.cloudError = err.message
        }
      })
    },

    _scheduleCloudAuditWrite(auditId: string) {
      if (!import.meta.client) return
      const fbSync = useFirebaseSync()
      if (!fbSync.isConfigured.value) return

      const existing = pendingAuditTimers.get(auditId)
      if (existing) clearTimeout(existing)

      const timer = setTimeout(() => {
        pendingAuditTimers.delete(auditId)
        const audit = this.audits.find(a => a.id === auditId)
        if (!audit) return
        const items = this.actionItems.filter(i => i.auditId === auditId)
        void fbSync.saveAuditAndItemsToCloud(this.organization.id, audit, items)
          .then(() => {
            this.cloudStatus = 'connected'
            this.lastCloudSyncAt = new Date().toISOString()
            if (this.pendingSyncCount > 0) this.pendingSyncCount -= 1
          })
          .catch(() => {
            // Firestore persistentLocalCache queues offline writes automatically
          })
      }, 450)
      pendingAuditTimers.set(auditId, timer)
    },

    toggleOfflineSimulation() {
      this.isOfflineSimulated = !this.isOfflineSimulated
      if (import.meta.client) {
        void useFirebaseSync().setFirestoreNetworkEnabled(!this.isOfflineSimulated)
      }
      if (!this.isOfflineSimulated) {
        this.pendingSyncCount = 0
      }
    },

    getAuditById(id: string): Audit | undefined {
      return this.audits.find(a => a.id === id)
    },

    getActionItemsByAudit(auditId: string): ActionItem[] {
      return this.actionItems.filter(i => i.auditId === auditId)
    },

    createAudit(payload: {
      branchId: string
      period: string
      visitType: VisitType
      auditDate: string
      auditorId?: string
    }): Audit {
      const branch = this.branches.find(b => b.id === payload.branchId)
      if (!branch) throw new Error('Sucursal no encontrada')

      const template = deepClone(this.activeTemplate)
      const auditor = this.users.find(u => u.id === (payload.auditorId || this.currentUser.id))
      const now = new Date()
      const seq = String(this.audits.length + 1).padStart(3, '0')
      const prefix = this.organization.folioPrefix || 'SN'
      const folio = `${prefix}-${payload.period}-${seq}`
      const auditId = `aud-${branch.code.toLowerCase().replace(/\s+/g, '')}-${Date.now()}`

      const responses: Record<string, AuditItemResponse> = {}
      for (const area of template.areas) {
        for (const item of area.items) {
          const autoNA = item.autoNAForTypes?.includes(branch.type)
          responses[item.id] = {
            itemId: item.id,
            score: autoNA ? 'NA' : null,
            observation: '',
            responsibleRole: 'GERENTE',
            urgency: 'MEDIA',
            dueDate: addDaysToIsoDate(payload.auditDate, 7),
            photosBefore: [],
            updatedAt: now.toISOString()
          }
        }
      }

      const summary = calculateAuditSummary(
        template,
        responses,
        [],
        this.organization.scoringConfig.healthThresholds,
        this.organization.scoringConfig.criticalEscalationThreshold
      )

      const audit: Audit = {
        id: auditId,
        orgId: this.organization.id,
        folio,
        period: payload.period,
        auditDate: payload.auditDate,
        auditTime: now.toTimeString().slice(0, 5),
        visitType: payload.visitType,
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
        auditorId: auditor?.id ?? branch.assignedAuditorId,
        auditorName: auditor?.name ?? branch.assignedAuditorName,
        templateId: template.id,
        templateVersion: template.version,
        templateSnapshot: template,
        status: 'IN_PROGRESS',
        responses,
        appliedPenalties: [],
        strengths: [],
        opportunities: [],
        nextVisitDate: addDaysToIsoDate(payload.auditDate, 30),
        summary,
        remediation: {
          totalItems: 0,
          resolvedItems: 0,
          submittedItems: 0,
          percentage: 100,
          status: 'COMPLETADO'
        },
        createdAt: now.toISOString(),
        updatedAt: now.toISOString()
      }

      this.audits.unshift(audit)
      this.persistToStorage()
      this._scheduleCloudAuditWrite(audit.id)
      return audit
    },

    updateItemResponse(
      auditId: string,
      itemId: string,
      patch: Partial<{
        score: ScoreValue | null
        observation: string
        responsibleRole: ResponsibleRole
        urgency: UrgencyLevel
        dueDate: string
        photosBefore: PhotoEvidence[]
      }>
    ) {
      const audit = this.audits.find(a => a.id === auditId)
      if (!audit) return

      const current = audit.responses[itemId] ?? {
        itemId,
        score: null,
        observation: '',
        responsibleRole: 'GERENTE' as ResponsibleRole,
        urgency: 'MEDIA' as UrgencyLevel,
        dueDate: addDaysToIsoDate(audit.auditDate, 7),
        photosBefore: [],
        updatedAt: new Date().toISOString()
      }

      const nextScore = patch.score !== undefined ? patch.score : current.score
      const autoUrgency = typeof nextScore === 'number' && patch.score !== undefined && !patch.urgency
        ? suggestUrgencyFromScore(nextScore)
        : (patch.urgency ?? current.urgency)

      audit.responses[itemId] = {
        ...current,
        ...patch,
        score: nextScore,
        urgency: autoUrgency,
        updatedAt: new Date().toISOString()
      }

      this._recalculateAudit(audit)
    },

    toggleCriticalPenalty(auditId: string, penaltyId: string) {
      const audit = this.audits.find(a => a.id === auditId)
      if (!audit) return

      const idx = audit.appliedPenalties.findIndex(p => p.penaltyId === penaltyId)
      if (idx >= 0) {
        audit.appliedPenalties.splice(idx, 1)
      } else {
        const def = audit.templateSnapshot.criticalPenalties.find(p => p.id === penaltyId)
        if (!def) return
        const applied: AppliedPenalty = {
          penaltyId: def.id,
          title: def.title,
          points: def.points,
          observation: '',
          responsibleRole: 'GERENTE',
          dueDate: addDaysToIsoDate(audit.auditDate, 2),
          photosBefore: []
        }
        audit.appliedPenalties.push(applied)
      }

      this._recalculateAudit(audit)
    },

    updateAppliedPenalty(auditId: string, penaltyId: string, patch: Partial<AppliedPenalty>) {
      const audit = this.audits.find(a => a.id === auditId)
      if (!audit) return
      const target = audit.appliedPenalties.find(p => p.penaltyId === penaltyId)
      if (!target) return
      Object.assign(target, patch)
      this._recalculateAudit(audit)
    },

    updateAuditNotes(auditId: string, patch: { strengths?: string[]; opportunities?: string[]; nextVisitDate?: string }) {
      const audit = this.audits.find(a => a.id === auditId)
      if (!audit) return
      if (patch.strengths !== undefined) audit.strengths = patch.strengths
      if (patch.opportunities !== undefined) audit.opportunities = patch.opportunities
      if (patch.nextVisitDate !== undefined) audit.nextVisitDate = patch.nextVisitDate
      audit.updatedAt = new Date().toISOString()
      this.persistToStorage()
      this._scheduleCloudAuditWrite(audit.id)
    },

    updateAuditMeta(
      auditId: string,
      patch: { auditDate?: string; period?: string; visitType?: VisitType; auditorId?: string }
    ) {
      const audit = this.audits.find(a => a.id === auditId)
      if (!audit) return
      if (patch.auditDate) audit.auditDate = patch.auditDate
      if (patch.period) audit.period = patch.period
      if (patch.visitType) audit.visitType = patch.visitType
      if (patch.auditorId) {
        const auditor = this.users.find(u => u.id === patch.auditorId)
        if (auditor) {
          audit.auditorId = auditor.id
          audit.auditorName = auditor.name
        }
      }
      audit.updatedAt = new Date().toISOString()
      this.persistToStorage()
      this._scheduleCloudAuditWrite(audit.id)
    },

    deleteAudit(auditId: string) {
      const existingTimer = pendingAuditTimers.get(auditId)
      if (existingTimer) {
        clearTimeout(existingTimer)
        pendingAuditTimers.delete(auditId)
      }
      this.audits = this.audits.filter(a => a.id !== auditId)
      this.actionItems = this.actionItems.filter(i => i.auditId !== auditId)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().deleteAuditFromCloud(this.organization.id, auditId).catch(() => {})
      }
    },

    saveManagerSignature(auditId: string, signature: DigitalSignature) {
      const audit = this.audits.find(a => a.id === auditId)
      if (!audit) return
      audit.managerSignature = signature
      audit.status = 'SIGNED'
      audit.updatedAt = new Date().toISOString()
      this._recalculateAudit(audit)
    },

    submitActionItemEvidence(
      actionItemId: string,
      payload: { photosAfter: PhotoEvidence[]; managerNotes: string }
    ) {
      const item = this.actionItems.find(i => i.id === actionItemId)
      if (!item) return
      item.photosAfter = payload.photosAfter
      item.managerNotes = payload.managerNotes
      item.status = 'SUBMITTED'
      item.updatedAt = new Date().toISOString()

      const audit = this.audits.find(a => a.id === item.auditId)
      if (audit) {
        audit.remediation = calculateRemediationSummary(this.getActionItemsByAudit(audit.id))
      }
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveActionItemToCloud(this.organization.id, item, audit).catch(() => {})
      }
    },

    reviewActionItem(
      actionItemId: string,
      decision: 'APPROVED' | 'REJECTED',
      auditorReviewNotes: string
    ) {
      const item = this.actionItems.find(i => i.id === actionItemId)
      if (!item) return
      item.status = decision
      item.auditorReviewNotes = auditorReviewNotes
      item.resolvedAt = decision === 'APPROVED' ? new Date().toISOString() : undefined
      item.updatedAt = new Date().toISOString()

      const audit = this.audits.find(a => a.id === item.auditId)
      if (audit) {
        audit.remediation = calculateRemediationSummary(this.getActionItemsByAudit(audit.id))
      }
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveActionItemToCloud(this.organization.id, item, audit).catch(() => {})
      }
    },

    addBranch(branch: Omit<Branch, 'id' | 'orgId'>) {
      const newBranch: Branch = {
        ...branch,
        id: `br-${Date.now()}`,
        orgId: this.organization.id
      }
      this.branches.push(newBranch)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveBranchToCloud(this.organization.id, newBranch).catch(() => {})
      }
      return newBranch
    },

    updateBranch(branchId: string, patch: Partial<Branch>) {
      const target = this.branches.find(b => b.id === branchId)
      if (!target) return
      Object.assign(target, patch)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveBranchToCloud(this.organization.id, target).catch(() => {})
      }
    },

    deleteBranch(branchId: string) {
      this.branches = this.branches.filter(b => b.id !== branchId)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().deleteBranchFromCloud(this.organization.id, branchId).catch(() => {})
      }
    },

    addUser(user: Omit<AppUser, 'id' | 'orgId'>) {
      const created: AppUser = {
        ...user,
        id: `usr-${Date.now()}`,
        orgId: this.organization.id
      }
      this.users.push(created)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveUserToCloud(this.organization.id, created).catch(() => {})
      }
      return created
    },

    updateUser(userId: string, patch: Partial<Omit<AppUser, 'id' | 'orgId'>>) {
      const target = this.users.find(u => u.id === userId)
      if (!target) return
      const safePatch = { ...patch }
      // Prevent self-demotion / self-lockout from admin panel
      if (userId === this.currentUserId && safePatch.role && safePatch.role !== target.role) {
        delete safePatch.role
      }
      // Prevent removing the last remaining admin in the organization
      if (
        safePatch.role
        && (target.role === 'super_admin' || target.role === 'org_admin')
        && safePatch.role !== 'super_admin'
        && safePatch.role !== 'org_admin'
      ) {
        const remainingAdmins = this.users.filter(
          u => u.id !== userId && (u.role === 'super_admin' || u.role === 'org_admin')
        )
        if (remainingAdmins.length === 0) {
          delete safePatch.role
        }
      }
      Object.assign(target, safePatch)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveUserToCloud(this.organization.id, target).catch(() => {})
      }
    },

    deleteUser(userId: string): boolean {
      if (userId === this.currentUserId) return false
      if (this.users.length <= 1) return false
      this.users = this.users.filter(u => u.id !== userId)
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().deleteUserFromCloud(this.organization.id, userId).catch(() => {})
      }
      return true
    },

    saveTemplate(updatedTemplate: AuditTemplate) {
      const idx = this.templates.findIndex(t => t.id === updatedTemplate.id)
      const next: AuditTemplate = {
        ...deepClone(updatedTemplate),
        version: updatedTemplate.version + 1,
        updatedAt: new Date().toISOString()
      }
      if (idx >= 0) {
        this.templates[idx] = next
      } else {
        this.templates.push(next)
      }
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveTemplateToCloud(this.organization.id, next).catch(() => {})
      }
    },

    updateOrganizationConfig(patch: Partial<Organization>) {
      this.organization = {
        ...this.organization,
        ...patch,
        scoringConfig: {
          ...this.organization.scoringConfig,
          ...(patch.scoringConfig ?? {}),
          healthThresholds: {
            ...this.organization.scoringConfig.healthThresholds,
            ...(patch.scoringConfig?.healthThresholds ?? {})
          }
        },
        features: {
          ...this.organization.features,
          ...(patch.features ?? {})
        }
      }

      for (const audit of this.audits) {
        audit.summary = calculateAuditSummary(
          audit.templateSnapshot,
          audit.responses,
          audit.appliedPenalties,
          this.organization.scoringConfig.healthThresholds,
          this.organization.scoringConfig.criticalEscalationThreshold
        )
      }
      this.persistToStorage()
      if (import.meta.client) {
        void useFirebaseSync().saveOrganizationToCloud(this.organization, this.activeWorkspaceId).catch(() => {})
      }
    },

    _recalculateAudit(audit: Audit) {
      audit.summary = calculateAuditSummary(
        audit.templateSnapshot,
        audit.responses,
        audit.appliedPenalties,
        this.organization.scoringConfig.healthThresholds,
        this.organization.scoringConfig.criticalEscalationThreshold
      )

      const existingForAudit = this.actionItems.filter(i => i.auditId === audit.id)
      const otherItems = this.actionItems.filter(i => i.auditId !== audit.id)
      const synced = syncActionItemsFromAudit(audit, existingForAudit)

      this.actionItems = [...otherItems, ...synced]
      audit.remediation = calculateRemediationSummary(synced)
      audit.updatedAt = new Date().toISOString()
      this.persistToStorage()
      this._scheduleCloudAuditWrite(audit.id)
    }
  }
})
