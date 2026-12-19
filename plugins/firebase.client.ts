import { getApps, initializeApp, type FirebaseOptions } from 'firebase/app'
import { getAuth, type Auth } from 'firebase/auth'
import { getFirestore, type Firestore } from 'firebase/firestore'

export default defineNuxtPlugin(() => {
  const config = useRuntimeConfig().public

  const apiKey = String(config.firebaseApiKey || '').trim()
  const authDomain = String(config.firebaseAuthDomain || '').trim()
  const projectId = String(config.firebaseProjectId || '').trim()
  const storageBucket = String(config.firebaseStorageBucket || '').trim()
  const messagingSenderId = String(config.firebaseMessagingSenderId || '').trim()
  const appId = String(config.firebaseAppId || '').trim()

  const hasRequiredKeys = Boolean(apiKey && authDomain && projectId && appId)

  let firebaseAuth: Auth | null = null
  let firebaseDb: Firestore | null = null
  let firebaseReady = false

  if (hasRequiredKeys) {
    try {
      const options: FirebaseOptions = {
        apiKey,
        authDomain,
        projectId,
        appId,
      }
      if (storageBucket) {
        options.storageBucket = storageBucket
      }
      if (messagingSenderId) {
        options.messagingSenderId = messagingSenderId
      }

      const app = getApps().length > 0 ? getApps()[0] : initializeApp(options)
      firebaseAuth = getAuth(app)
      firebaseDb = getFirestore(app)
      firebaseReady = true
    } catch {
      firebaseAuth = null
      firebaseDb = null
      firebaseReady = false
    }
  }

  return {
    provide: {
      firebaseAuth,
      firebaseDb,
      firebaseReady,
    },
  }
})
