import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch
} from 'firebase/firestore'
import {
  getDownloadURL,
  ref as storageRef,
  uploadString
} from 'firebase/storage'
import { signInWithEmailAndPassword } from 'firebase/auth'
import type {
  ActionItem,
  AppUser,
  Audit,
  AuditTemplate,
  Branch,
  Organization
} from '~~/shared/types/audit'
import type { WorkspaceDataset } from '~~/shared/data/workspaces'
import type { FirebaseClientContext } from '~/plugins/firebase.client'

export function useFirebaseSync() {
  const nuxtApp = useNuxtApp()
  const fb = computed<FirebaseClientContext | null>(() =>
    import.meta.client ? (nuxtApp.$firebase as FirebaseClientContext | null) : null
  )

  const isSyncing = ref(false)
  const lastSyncAt = ref<string | null>(null)
  const syncError = ref<string | null>(null)

  const isConfigured = computed(() => Boolean(fb.value?.isConfigured))
  const projectId = computed(() => fb.value?.projectId || '')

  async function syncWorkspaceToCloud(workspace: WorkspaceDataset): Promise<{ ok: boolean; count: number; error?: string }> {
    if (!fb.value?.db) {
      return { ok: false, count: 0, error: 'Firebase no está inicializado en el cliente.' }
    }

    isSyncing.value = true
    syncError.value = null
    try {
      const db = fb.value.db
      const orgId = workspace.organization.id
      const orgRef = doc(db, 'organizations', orgId)

      await setDoc(orgRef, {
        ...workspace.organization,
        workspaceId: workspace.id,
        updatedAt: new Date().toISOString()
      }, { merge: true })

      const batch = writeBatch(db)
      let ops = 1

      for (const branch of workspace.branches) {
        batch.set(doc(db, 'organizations', orgId, 'branches', branch.id), branch, { merge: true })
        ops += 1
      }
      for (const tpl of workspace.templates) {
        batch.set(doc(db, 'organizations', orgId, 'templates', tpl.id), tpl, { merge: true })
        ops += 1
      }
      for (const user of workspace.users) {
        batch.set(doc(db, 'organizations', orgId, 'users', user.id), user, { merge: true })
        ops += 1
      }
      for (const audit of workspace.audits) {
        batch.set(doc(db, 'organizations', orgId, 'audits', audit.id), audit, { merge: true })
        ops += 1
      }
      for (const item of workspace.actionItems) {
        batch.set(
          doc(db, 'organizations', orgId, 'audits', item.auditId, 'actionItems', item.id),
          item,
          { merge: true }
        )
        ops += 1
      }

      await batch.commit()
      lastSyncAt.value = new Date().toISOString()
      return { ok: true, count: ops }
    } catch (err: any) {
      const msg = err?.message || 'Error al sincronizar con Firestore. Verifica las reglas o habilita Firestore en Firebase Console.'
      syncError.value = msg
      return { ok: false, count: 0, error: msg }
    } finally {
      isSyncing.value = false
    }
  }

  async function loadWorkspaceFromCloud(orgId: string): Promise<{
    ok: boolean
    data?: Partial<WorkspaceDataset>
    error?: string
  }> {
    if (!fb.value?.db) {
      return { ok: false, error: 'Firebase no está inicializado.' }
    }

    isSyncing.value = true
    syncError.value = null
    try {
      const db = fb.value.db
      const orgSnap = await getDoc(doc(db, 'organizations', orgId))
      if (!orgSnap.exists()) {
        return { ok: false, error: 'Aún no hay datos guardados en Firestore para esta organización.' }
      }

      const [branchesSnap, templatesSnap, usersSnap, auditsSnap] = await Promise.all([
        getDocs(collection(db, 'organizations', orgId, 'branches')),
        getDocs(collection(db, 'organizations', orgId, 'templates')),
        getDocs(collection(db, 'organizations', orgId, 'users')),
        getDocs(collection(db, 'organizations', orgId, 'audits'))
      ])

      const audits = auditsSnap.docs.map(d => d.data() as Audit)
      const actionItems: ActionItem[] = []
      for (const audit of audits) {
        const itemsSnap = await getDocs(collection(db, 'organizations', orgId, 'audits', audit.id, 'actionItems'))
        itemsSnap.docs.forEach(d => actionItems.push(d.data() as ActionItem))
      }

      lastSyncAt.value = new Date().toISOString()
      return {
        ok: true,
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

  async function uploadPhotoToStorage(
    orgId: string,
    scopeId: string,
    photoId: string,
    dataUrl: string
  ): Promise<string | null> {
    if (!fb.value?.storage) return null
    try {
      const fileRef = storageRef(fb.value.storage, `organizations/${orgId}/audits/${scopeId}/${photoId}.jpg`)
      await uploadString(fileRef, dataUrl, 'data_url')
      return await getDownloadURL(fileRef)
    } catch {
      return null
    }
  }

  async function signInWithFirebaseAuth(email: string, password: string): Promise<boolean> {
    if (!fb.value?.auth) return false
    try {
      await signInWithEmailAndPassword(fb.value.auth, email, password)
      return true
    } catch {
      return false
    }
  }

  return {
    isConfigured,
    projectId,
    isSyncing,
    lastSyncAt,
    syncError,
    syncWorkspaceToCloud,
    loadWorkspaceFromCloud,
    uploadPhotoToStorage,
    signInWithFirebaseAuth
  }
}
