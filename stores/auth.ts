import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  type Auth,
  type Unsubscribe,
  type User,
} from 'firebase/auth'
import { doc, getDoc, setDoc, updateDoc, type Firestore } from 'firebase/firestore'
import type { UserProfile } from '~/types'
import { mapFirebaseError } from '~/utils/firebaseErrors'
import { slugifyTr } from '~/utils/format'

const AVATAR_PALETTE = [
  '#FF7854',
  '#BC3D3A',
  '#D97706',
  '#0F766E',
  '#2563EB',
  '#7C3AED',
]

function pickAvatarColor(seed: string): string {
  let hash = 0
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0
  }
  return AVATAR_PALETTE[hash % AVATAR_PALETTE.length] ?? '#FF7854'
}

function getFirebaseClients(): { auth: Auth | null; db: Firestore | null; ready: boolean } {
  if (!import.meta.client) {
    return { auth: null, db: null, ready: false }
  }
  const nuxtApp = useNuxtApp()
  return {
    auth: nuxtApp.$firebaseAuth ?? null,
    db: nuxtApp.$firebaseDb ?? null,
    ready: Boolean(nuxtApp.$firebaseReady),
  }
}

function buildFallbackProfile(user: User, displayNameOverride?: string): UserProfile {
  const now = new Date().toISOString()
  const email = user.email ?? ''
  const baseName = displayNameOverride?.trim() || user.displayName?.trim() || email.split('@')[0] || 'Sinefil'
  const usernameSeed = slugifyTr(baseName) || 'sinefil'
  return {
    uid: user.uid,
    email,
    displayName: baseName,
    username: usernameSeed.slice(0, 20),
    bio: '',
    avatarColor: pickAvatarColor(user.uid),
    favoriteGenreSlugs: [],
    createdAt: now,
    updatedAt: now,
  }
}

export const useAuthStore = defineStore('auth', () => {
  const profile = ref<UserProfile | null>(null)
  const uid = ref<string | null>(null)
  const loading = ref(false)
  const initialized = ref(false)
  const error = ref<string | null>(null)
  const isConfigured = ref(false)

  let unsubscribeAuth: Unsubscribe | null = null
  let initPromise: Promise<void> | null = null
  let registering = false

  const isAuthenticated = computed(() => Boolean(uid.value))
  const displayName = computed(() => profile.value?.displayName ?? '')
  const userEmail = computed(() => profile.value?.email ?? '')

  async function loadUserProfile(user: User, db: Firestore | null): Promise<UserProfile> {
    if (!db) {
      return buildFallbackProfile(user)
    }
    const profileRef = doc(db, 'users', user.uid)
    const snapshot = await getDoc(profileRef)

    if (snapshot.exists()) {
      const data = snapshot.data() as Partial<UserProfile>
      const now = new Date().toISOString()
      return {
        uid: user.uid,
        email: typeof data.email === 'string' ? data.email : (user.email ?? ''),
        displayName:
          typeof data.displayName === 'string' && data.displayName.trim()
            ? data.displayName
            : (user.displayName ?? 'Sinefil'),
        username:
          typeof data.username === 'string' && data.username.trim()
            ? data.username
            : slugifyTr(user.displayName || user.email?.split('@')[0] || 'sinefil'),
        bio: typeof data.bio === 'string' ? data.bio : '',
        avatarColor:
          typeof data.avatarColor === 'string' && data.avatarColor
            ? data.avatarColor
            : pickAvatarColor(user.uid),
        favoriteGenreSlugs: Array.isArray(data.favoriteGenreSlugs)
          ? data.favoriteGenreSlugs.filter((item): item is string => typeof item === 'string')
          : [],
        createdAt: typeof data.createdAt === 'string' ? data.createdAt : now,
        updatedAt: typeof data.updatedAt === 'string' ? data.updatedAt : now,
      }
    }

    const created = buildFallbackProfile(user)
    await setDoc(profileRef, created)
    return created
  }

  function init(): Promise<void> {
    if (!import.meta.client) {
      return Promise.resolve()
    }
    if (initialized.value) {
      return Promise.resolve()
    }
    if (initPromise) {
      return initPromise
    }

    const { auth, db, ready } = getFirebaseClients()
    isConfigured.value = ready

    if (!auth || !ready) {
      initialized.value = true
      return Promise.resolve()
    }

    initPromise = new Promise<void>((resolve) => {
      if (unsubscribeAuth) {
        unsubscribeAuth()
      }

      unsubscribeAuth = onAuthStateChanged(auth, async (user) => {
        if (registering) {
          return
        }
        if (!user) {
          uid.value = null
          profile.value = null
          initialized.value = true
          resolve()
          return
        }

        uid.value = user.uid
        try {
          profile.value = await loadUserProfile(user, db)
        } catch (err) {
          error.value = mapFirebaseError(err, 'Profil bilgileri yüklenemedi.')
          profile.value = buildFallbackProfile(user)
        } finally {
          initialized.value = true
          resolve()
        }
      })
    })

    return initPromise
  }

  async function login(email: string, password: string): Promise<boolean> {
    const { auth, db, ready } = getFirebaseClients()
    if (!auth || !ready) {
      error.value = 'Firebase yapılandırması eksik olduğu için giriş yapılamıyor.'
      return false
    }

    loading.value = true
    error.value = null

    try {
      const credential = await signInWithEmailAndPassword(auth, email.trim(), password)
      uid.value = credential.user.uid
      profile.value = await loadUserProfile(credential.user, db)
      initialized.value = true
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Giriş yapılırken bir hata oluştu.')
      return false
    } finally {
      loading.value = false
    }
  }

  async function register(input: {
    email: string
    password: string
    displayName: string
    username?: string
  }): Promise<boolean> {
    const { auth, db, ready } = getFirebaseClients()
    if (!auth || !ready) {
      error.value = 'Firebase yapılandırması eksik olduğu için kayıt olunamıyor.'
      return false
    }

    loading.value = true
    error.value = null
    registering = true

    try {
      const credential = await createUserWithEmailAndPassword(auth, input.email.trim(), input.password)
      const trimmedName = input.displayName.trim()

      await updateProfile(credential.user, {
        displayName: trimmedName,
      })

      const now = new Date().toISOString()
      const cleanUsername =
        slugifyTr(input.username?.trim() || trimmedName || input.email.split('@')[0] || 'sinefil')
        || 'sinefil'

      const nextProfile: UserProfile = {
        uid: credential.user.uid,
        email: credential.user.email ?? input.email.trim(),
        displayName: trimmedName || cleanUsername,
        username: cleanUsername.slice(0, 24),
        bio: '',
        avatarColor: pickAvatarColor(credential.user.uid),
        favoriteGenreSlugs: [],
        createdAt: now,
        updatedAt: now,
      }

      if (db) {
        await setDoc(doc(db, 'users', credential.user.uid), nextProfile)
      }

      uid.value = credential.user.uid
      profile.value = nextProfile
      initialized.value = true
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Kayıt olurken bir hata oluştu.')
      return false
    } finally {
      registering = false
      loading.value = false
    }
  }

  async function logout(): Promise<void> {
    const { auth } = getFirebaseClients()
    loading.value = true
    error.value = null

    try {
      if (auth) {
        await signOut(auth)
      }
      uid.value = null
      profile.value = null
    } catch (err) {
      error.value = mapFirebaseError(err, 'Çıkış yapılırken bir hata oluştu.')
    } finally {
      loading.value = false
    }
  }

  async function resetPassword(email: string): Promise<boolean> {
    const { auth, ready } = getFirebaseClients()
    if (!auth || !ready) {
      error.value = 'Firebase yapılandırması eksik olduğu için şifre sıfırlanamıyor.'
      return false
    }

    loading.value = true
    error.value = null

    try {
      await sendPasswordResetEmail(auth, email.trim())
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Şifre sıfırlama bağlantısı gönderilemedi.')
      return false
    } finally {
      loading.value = false
    }
  }

  async function updateUserProfile(patch: {
    displayName?: string
    username?: string
    bio?: string
    avatarColor?: string
    favoriteGenreSlugs?: string[]
  }): Promise<boolean> {
    const { auth, db, ready } = getFirebaseClients()
    if (!uid.value || !profile.value) {
      error.value = 'Profil güncellemek için oturum açmanız gerekiyor.'
      return false
    }
    if (!db || !ready) {
      error.value = 'Firebase bağlantısı hazır değil.'
      return false
    }

    loading.value = true
    error.value = null

    try {
      const updatedFields = {
        displayName: patch.displayName !== undefined ? patch.displayName.trim() : profile.value.displayName,
        username:
          patch.username !== undefined
            ? slugifyTr(patch.username).slice(0, 24) || profile.value.username
            : profile.value.username,
        bio: patch.bio !== undefined ? patch.bio.trim() : profile.value.bio,
        avatarColor: patch.avatarColor ?? profile.value.avatarColor,
        favoriteGenreSlugs: patch.favoriteGenreSlugs ?? profile.value.favoriteGenreSlugs,
        updatedAt: new Date().toISOString(),
      }

      await updateDoc(doc(db, 'users', uid.value), updatedFields)

      if (auth?.currentUser && patch.displayName !== undefined) {
        await updateProfile(auth.currentUser, {
          displayName: updatedFields.displayName,
        })
      }

      profile.value = {
        ...profile.value,
        ...updatedFields,
      }
      return true
    } catch (err) {
      error.value = mapFirebaseError(err, 'Profil güncellenirken bir hata oluştu.')
      return false
    } finally {
      loading.value = false
    }
  }

  function clearError(): void {
    error.value = null
  }

  return {
    profile,
    uid,
    loading,
    initialized,
    error,
    isConfigured,
    isAuthenticated,
    displayName,
    userEmail,
    init,
    login,
    register,
    logout,
    resetPassword,
    updateUserProfile,
    clearError,
  }
})
