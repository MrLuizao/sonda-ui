import {
  collection,
  deleteDoc,
  disableNetwork,
  doc,
  enableNetwork,
  getDoc,
  getDocFromServer,
  getDocs,
  getDocsFromServer,
  onSnapshot,
  setDoc,
  writeBatch,
  type Unsubscribe
} from 'firebase/firestore'
import {
  getDownloadURL,
  ref as storageRef,
  uploadString
} from 'firebase/storage'
import {
  signInAnonymously,
  signInWithEmailAndPassword,
  signOut
} from 'firebase/auth'
import type {
  ActionItem,
  AppUser,
  Audit,
  AuditTemplate,
  Branch,
  Organization
} from '~~/shared/types/audit'
import type { WorkspaceDataset } from '~~/shared/data/workspaces'
import { getFirebaseClient, type FirebaseClientContext } from '~/plugins/firebase.client'

function stripUndefined<T>(value: T): T {
  return JSON.parse(JSON.stringify(value))
}

let activeUnsubscribers: Unsubscribe[] = []

export function useFirebaseSync() {
  const fb = computed<FirebaseClientContext | null>(() =>
    import.meta.client ? getFirebaseClient() : null
  )

  const isSyncing = ref(false)
  const lastSyncAt = ref<string | null>(null)
  const syncError = ref<string | null>(null)

  const isConfigured = computed(() => Boolean(fb.value?.isConfigured))
  const isStorageEnabled = computed(() => Boolean(fb.value?.storage && fb.value?.enableStorage))
  const projectId = computed(() => fb.value?.projectId || '')

  async function setFirestoreNetworkEnabled(enabled: boolean) {
    if (!fb.value?.db) return
    try {
      if (enabled) {
        await enableNetwork(fb.value.db)
      } else {
        await disableNetwork(fb.value.db)
      }
    } catch {
      // Ignore network toggle errors
    }
  }

  async function ensureFirebaseSession(): Promise<{ ok: boolean; uid?: string; error?: string }> {
    if (!fb.value?.auth) {
      return { ok: false, error: 'Firebase Auth no está inicializado.' }
    }
    await fb.value.auth.authStateReady()
    if (fb.value.auth.currentUser) {
      return { ok: true, uid: fb.value.auth.currentUser.uid }
    }
    try {
      const cred = await signInAnonymously(fb.value.auth)
      return { ok: true, uid: cred.user.uid }
    } catch (err: any) {
      const msg = err?.code === 'auth/admin-restricted-operation' || err?.code === 'auth/operation-not-allowed'
        ? 'Habilita el proveedor "Anónimo" en Firebase Authentication o inicia sesión con correo y contraseña.'
        : (err?.message || 'No se pudo autenticar con Firebase.')
      syncError.value = msg
      return { ok: false, error: msg }
    }
  }

  async function syncWorkspaceToCloud(workspace: WorkspaceDataset): Promise<{ ok: boolean; count: number; error?: string }> {
    if (!fb.value?.db) {
      return { ok: false, count: 0, error: 'Firebase no está inicializado en el cliente.' }
    }

    const session = await ensureFirebaseSession()
    if (!session.ok) {
      return { ok: false, count: 0, error: session.error }
    }

    isSyncing.value = true
    syncError.value = null
    try {
      const db = fb.value.db
      const orgId = workspace.organization.id
      const orgRef = doc(db, 'organizations', orgId)

      await setDoc(orgRef, stripUndefined({
        ...workspace.organization,
        workspaceId: workspace.id,
        updatedAt: new Date().toISOString()
      }), { merge: true })

      const entries: Array<{ ref: ReturnType<typeof doc>; data: unknown }> = []

      for (const branch of workspace.branches) {
        entries.push({ ref: doc(db, 'organizations', orgId, 'branches', branch.id), data: stripUndefined(branch) })
      }
      for (const tpl of workspace.templates) {
        entries.push({ ref: doc(db, 'organizations', orgId, 'templates', tpl.id), data: stripUndefined(tpl) })
      }
      for (const user of workspace.users) {
        entries.push({ ref: doc(db, 'organizations', orgId, 'users', user.id), data: stripUndefined(user) })
      }
      for (const audit of workspace.audits) {
        entries.push({ ref: doc(db, 'organizations', orgId, 'audits', audit.id), data: stripUndefined(audit) })
      }
      for (const item of workspace.actionItems) {
        entries.push({
          ref: doc(db, 'organizations', orgId, 'audits', item.auditId, 'actionItems', item.id),
          data: stripUndefined(item)
        })
      }

      // Commit in safe chunks of 400 ops (Firestore max is 500 per batch)
      for (let i = 0; i < entries.length; i += 400) {
        const batch = writeBatch(db)
        for (const entry of entries.slice(i, i + 400)) {
          batch.set(entry.ref, entry.data as Record<string, unknown>, { merge: true })
        }
        await batch.commit()
      }

      lastSyncAt.value = new Date().toISOString()
      return { ok: true, count: entries.length + 1 }
    } catch (err: any) {
      const msg = err?.message || 'Error al sincronizar con Firestore.'
      syncError.value = msg
      return { ok: false, count: 0, error: msg }
    } finally {
      isSyncing.value = false
    }
  }

  async function loadWorkspaceFromCloud(orgId: string): Promise<{
    ok: boolean
    exists?: boolean
    data?: Partial<WorkspaceDataset>
    error?: string
  }> {
    if (!fb.value?.db) {
      return { ok: false, error: 'Firebase no está inicializado.' }
    }

    const session = await ensureFirebaseSession()
    if (!session.ok) {
      return { ok: false, error: session.error }
    }

    isSyncing.value = true
    syncError.value = null
    try {
      const db = fb.value.db
      const fetchDoc = async (ref: ReturnType<typeof doc>) => {
        try {
          return await getDocFromServer(ref)
        } catch (err: any) {
          if (err?.code === 'unavailable' || !navigator.onLine) {
            return await getDoc(ref)
          }
          throw err
        }
      }
      const fetchCol = async (ref: ReturnType<typeof collection>) => {
        try {
          return await getDocsFromServer(ref)
        } catch (err: any) {
          if (err?.code === 'unavailable' || !navigator.onLine) {
            return await getDocs(ref)
          }
          throw err
        }
      }

      const orgSnap = await fetchDoc(doc(db, 'organizations', orgId))
      if (!orgSnap.exists()) {
        return { ok: false, exists: false, error: 'Aún no hay datos guardados en Firestore para esta organización.' }
      }

      const [branchesSnap, templatesSnap, usersSnap, auditsSnap] = await Promise.all([
        fetchCol(collection(db, 'organizations', orgId, 'branches')),
        fetchCol(collection(db, 'organizations', orgId, 'templates')),
        fetchCol(collection(db, 'organizations', orgId, 'users')),
        fetchCol(collection(db, 'organizations', orgId, 'audits'))
      ])

      const audits = auditsSnap.docs.map(d => d.data() as Audit)
      const actionItems: ActionItem[] = []
      await Promise.all(
        audits.map(async (audit) => {
          const itemsSnap = await fetchCol(collection(db, 'organizations', orgId, 'audits', audit.id, 'actionItems'))
          itemsSnap.docs.forEach(d => actionItems.push(d.data() as ActionItem))
        })
      )

      lastSyncAt.value = new Date().toISOString()
      return {
        ok: true,
        exists: true,
        data: {
          organization: orgSnap.data() as Organization,
          branches: branchesSnap.docs.map(d => d.data() as Branch),
          templates: templatesSnap.docs.map(d => d.data() as AuditTemplate),
          users: usersSnap.docs.map(d => d.data() as AppUser),
          audits,
          actionItems
        }
      }
    } catch (err: any) {
      const msg = err?.message || 'No se pudo leer desde Firestore.'
      syncError.value = msg
      return { ok: false, error: msg }
    } finally {
      isSyncing.value = false
    }
  }

  async function saveOrganizationToCloud(org: Organization, workspaceId: string) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    await setDoc(
      doc(fb.value.db, 'organizations', org.id),
      stripUndefined({ ...org, workspaceId, updatedAt: new Date().toISOString() }),
      { merge: true }
    )
    lastSyncAt.value = new Date().toISOString()
  }

  async function saveBranchToCloud(orgId: string, branch: Branch) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    await setDoc(doc(fb.value.db, 'organizations', orgId, 'branches', branch.id), stripUndefined(branch), { merge: true })
    lastSyncAt.value = new Date().toISOString()
  }

  async function saveUserToCloud(orgId: string, user: AppUser) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    await setDoc(doc(fb.value.db, 'organizations', orgId, 'users', user.id), stripUndefined(user), { merge: true })
    lastSyncAt.value = new Date().toISOString()
  }

  async function saveTemplateToCloud(orgId: string, template: AuditTemplate) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    await setDoc(doc(fb.value.db, 'organizations', orgId, 'templates', template.id), stripUndefined(template), { merge: true })
    lastSyncAt.value = new Date().toISOString()
  }

  async function saveAuditAndItemsToCloud(orgId: string, audit: Audit, items: ActionItem[]) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    const batch = writeBatch(fb.value.db)
    batch.set(doc(fb.value.db, 'organizations', orgId, 'audits', audit.id), stripUndefined(audit), { merge: true })
    for (const item of items) {
      batch.set(
        doc(fb.value.db, 'organizations', orgId, 'audits', audit.id, 'actionItems', item.id),
        stripUndefined(item),
        { merge: true }
      )
    }
    await batch.commit()
    lastSyncAt.value = new Date().toISOString()
  }

  async function saveActionItemToCloud(orgId: string, item: ActionItem, parentAudit?: Audit) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    const batch = writeBatch(fb.value.db)
    batch.set(
      doc(fb.value.db, 'organizations', orgId, 'audits', item.auditId, 'actionItems', item.id),
      stripUndefined(item),
      { merge: true }
    )
    if (parentAudit) {
      batch.set(
        doc(fb.value.db, 'organizations', orgId, 'audits', parentAudit.id),
        stripUndefined(parentAudit),
        { merge: true }
      )
    }
    await batch.commit()
    lastSyncAt.value = new Date().toISOString()
  }

  async function deleteAuditFromCloud(orgId: string, auditId: string) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    const db = fb.value.db
    const itemsSnap = await getDocs(collection(db, 'organizations', orgId, 'audits', auditId, 'actionItems'))
    const batch = writeBatch(db)
    for (const itemDoc of itemsSnap.docs) {
      batch.delete(itemDoc.ref)
    }
    batch.delete(doc(db, 'organizations', orgId, 'audits', auditId))
    await batch.commit()
    lastSyncAt.value = new Date().toISOString()
  }

  async function deleteBranchFromCloud(orgId: string, branchId: string) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    await deleteDoc(doc(fb.value.db, 'organizations', orgId, 'branches', branchId))
    lastSyncAt.value = new Date().toISOString()
  }

  async function deleteUserFromCloud(orgId: string, userId: string) {
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) return
    await deleteDoc(doc(fb.value.db, 'organizations', orgId, 'users', userId))
    lastSyncAt.value = new Date().toISOString()
  }

  function stopCloudSubscriptions() {
    for (const unsub of activeUnsubscribers) {
      try {
        unsub()
      } catch {
        // Ignore cleanup errors
      }
    }
    activeUnsubscribers = []
  }

  async function subscribeToOrganizationCloud(
    orgId: string,
    handlers: {
      onOrganization?: (org: Organization) => void
      onBranches?: (branches: Branch[]) => void
      onTemplates?: (templates: AuditTemplate[]) => void
      onUsers?: (users: AppUser[]) => void
      onAudits?: (audits: Audit[]) => void
      onError?: (err: Error) => void
    }
  ) {
    stopCloudSubscriptions()
    if (!fb.value?.db) return
    const session = await ensureFirebaseSession()
    if (!session.ok) {
      handlers.onError?.(new Error(session.error || 'No se pudo autenticar para escuchar cambios en vivo.'))
      return
    }
    const db = fb.value.db

    activeUnsubscribers.push(
      onSnapshot(
        doc(db, 'organizations', orgId),
        (snap) => {
          if (snap.exists() && handlers.onOrganization) {
            handlers.onOrganization(snap.data() as Organization)
          }
        },
        err => handlers.onError?.(err)
      ),
      onSnapshot(
        collection(db, 'organizations', orgId, 'branches'),
        (snap) => {
          if (handlers.onBranches) {
            handlers.onBranches(snap.docs.map(d => d.data() as Branch))
          }
        },
        err => handlers.onError?.(err)
      ),
      onSnapshot(
        collection(db, 'organizations', orgId, 'templates'),
        (snap) => {
          if (!snap.empty && handlers.onTemplates) {
            handlers.onTemplates(snap.docs.map(d => d.data() as AuditTemplate))
          }
        },
        err => handlers.onError?.(err)
      ),
      onSnapshot(
        collection(db, 'organizations', orgId, 'users'),
        (snap) => {
          if (handlers.onUsers) {
            handlers.onUsers(snap.docs.map(d => d.data() as AppUser))
          }
        },
        err => handlers.onError?.(err)
      ),
      onSnapshot(
        collection(db, 'organizations', orgId, 'audits'),
        (snap) => {
          if (handlers.onAudits) {
            handlers.onAudits(snap.docs.map(d => d.data() as Audit))
          }
        },
        err => handlers.onError?.(err)
      )
    )
  }

  async function uploadPhotoToStorage(
    orgId: string,
    scopeId: string,
    photoId: string,
    dataUrl: string
  ): Promise<string | null> {
    if (!isStorageEnabled.value || !fb.value?.storage) return null
    try {
      const fileRef = storageRef(fb.value.storage, `organizations/${orgId}/audits/${scopeId}/${photoId}.jpg`)
      await uploadString(fileRef, dataUrl, 'data_url')
      return await getDownloadURL(fileRef)
    } catch {
      return null
    }
  }

  async function signInWithFirebaseAuth(
    email: string,
    password: string
  ): Promise<{ ok: boolean; email?: string; error?: string }> {
    if (!fb.value?.auth) {
      return { ok: false, error: 'Firebase Auth no está configurado en este entorno.' }
    }
    try {
      const cred = await signInWithEmailAndPassword(fb.value.auth, email.trim(), password)
      return { ok: true, email: cred.user.email || email.trim() }
    } catch (err: any) {
      const code = String(err?.code || '')
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        return { ok: false, error: 'Correo o contraseña incorrectos.' }
      }
      if (code === 'auth/invalid-email') {
        return { ok: false, error: 'Ingresa un correo electrónico válido.' }
      }
      if (code === 'auth/too-many-requests') {
        return { ok: false, error: 'Demasiados intentos. Espera unos minutos e intenta de nuevo.' }
      }
      return { ok: false, error: err?.message || 'No se pudo iniciar sesión en Firebase.' }
    }
  }

  async function signOutFromFirebaseAuth() {
    if (!fb.value?.auth) return
    try {
      await signOut(fb.value.auth)
    } catch {
      // Ignore signout errors
    }
  }

  return {
    isConfigured,
    isStorageEnabled,
    projectId,
    isSyncing,
    lastSyncAt,
    syncError,
    setFirestoreNetworkEnabled,
    ensureFirebaseSession,
    syncWorkspaceToCloud,
    loadWorkspaceFromCloud,
    saveOrganizationToCloud,
    saveBranchToCloud,
    saveUserToCloud,
    saveTemplateToCloud,
    saveAuditAndItemsToCloud,
    saveActionItemToCloud,
    deleteAuditFromCloud,
    deleteBranchFromCloud,
    deleteUserFromCloud,
    subscribeToOrganizationCloud,
    stopCloudSubscriptions,
    uploadPhotoToStorage,
    signInWithFirebaseAuth,
    signOutFromFirebaseAuth
  }
}
