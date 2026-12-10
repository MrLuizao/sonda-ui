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
  app: FirebaseApp | null
  auth: Auth | null
  db: Firestore | null
  storage: FirebaseStorage | null
  analytics: Analytics | null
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

  if (!isConfigured) {
    return {
      provide: {
        firebase: {
          isConfigured: false,
          projectId: '',
          app: null,
          auth: null,
          db: null,
          storage: null,
          analytics: null
        } satisfies FirebaseClientContext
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

  return {
    provide: {
      firebase: {
        isConfigured: true,
        projectId: firebaseConfig.projectId,
        app,
        auth,
        db,
        storage,
        analytics
      } satisfies FirebaseClientContext
    }
  }
})
