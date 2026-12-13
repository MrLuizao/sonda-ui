import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import {
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  type Firestore
} from 'firebase/firestore'
import { getStorage, type FirebaseStorage } from 'firebase/storage'
import { getAnalytics, isSupported as isAnalyticsSupported, type Analytics } from 'firebase/analytics'

export interface FirebaseClientContext {
  isConfigured: boolean
  projectId: string
  enableStorage: boolean
  app: FirebaseApp | null
  auth: Auth | null
  db: Firestore | null
  storage: FirebaseStorage | null
  analytics: Analytics | null
}

const GLOBAL_KEY = '__sondaFirebaseClient'

function setCachedFirebaseClient(ctx: FirebaseClientContext) {
  ;(globalThis as Record<string, unknown>)[GLOBAL_KEY] = ctx
}

export function getFirebaseClient(): FirebaseClientContext | null {
  return ((globalThis as Record<string, unknown>)[GLOBAL_KEY] as FirebaseClientContext | undefined) ?? null
}

export default defineNuxtPlugin(async () => {
  const config = useRuntimeConfig().public

  const firebaseConfig = {
    apiKey: String(config.firebaseApiKey || ''),
    authDomain: String(config.firebaseAuthDomain || ''),
    projectId: String(config.firebaseProjectId || ''),
    storageBucket: String(config.firebaseStorageBucket || ''),
    messagingSenderId: String(config.firebaseMessagingSenderId || ''),
    appId: String(config.firebaseAppId || ''),
    measurementId: String(config.firebaseMeasurementId || '')
  }

  const isConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId)
  const enableStorage = Boolean(config.enableFirebaseStorage)

  if (!isConfigured) {
    const emptyCtx: FirebaseClientContext = {
      isConfigured: false,
      projectId: '',
      enableStorage: false,
      app: null,
      auth: null,
      db: null,
      storage: null,
      analytics: null
    }
    setCachedFirebaseClient(emptyCtx)
    return {
      provide: {
        firebase: emptyCtx
      }
    }
  }

  const existingApps = getApps()
  const app = existingApps.length > 0 ? getApp() : initializeApp(firebaseConfig)
  const auth = getAuth(app)

  let db: Firestore
  if (existingApps.length > 0) {
    db = getFirestore(app)
  } else {
    try {
      db = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager()
        })
      })
    } catch {
      db = getFirestore(app)
    }
  }

  const storage = getStorage(app)
  let analytics: Analytics | null = null
  try {
    if (firebaseConfig.measurementId && await isAnalyticsSupported()) {
      analytics = getAnalytics(app)
    }
  } catch {
    analytics = null
  }

  const ctx: FirebaseClientContext = {
    isConfigured: true,
    projectId: firebaseConfig.projectId,
    enableStorage,
    app,
    auth,
    db,
    storage,
    analytics
  }
  setCachedFirebaseClient(ctx)

  return {
    provide: {
      firebase: ctx
    }
  }
})
