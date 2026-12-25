import { acceptHMRUpdate, defineStore } from 'pinia'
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
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
  type Firestore,
} from 'firebase/firestore'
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

function normalizeUsername(raw: string, fallbackSeed: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9._-]/g, '')
    .slice(0, 24)
  if (cleaned.length >= 3) {
    return cleaned
  }
  return (slugifyTr(fallbackSeed) || 'sinefil').slice(0, 24)
}

function buildFallbackProfile(user: User, usernameOverride?: string): UserProfile {
  const now = new Date().toISOString()
  const email = user.email ?? ''
  const fallbackSeed = user.displayName?.trim() || email.split('@')[0] || 'sinefil'
  return {
    uid: user.uid,
    email,
    username: normalizeUsername(usernameOverride ?? '', fallbackSeed),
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
  const username = computed(() => profile.value?.username ?? '')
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
        username:
          typeof data.username === 'string' && data.username.trim()
            ? data.username
            : normalizeUsername('', user.displayName || user.email?.split('@')[0] || 'sinefil'),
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
    username: string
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
      const now = new Date().toISOString()
      const cleanUsername = normalizeUsername(
        input.username,
        input.email.split('@')[0] || 'sinefil',
      )

      await updateProfile(credential.user, {
        displayName: cleanUsername,
      })

      const nextProfile: UserProfile = {
        uid: credential.user.uid,
        email: credential.user.email ?? input.email.trim(),
        username: cleanUsername,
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
      const prevUsername = profile.value.username
      const prevAvatarColor = profile.value.avatarColor
      const updatedFields = {
        username:
          patch.username !== undefined
            ? normalizeUsername(patch.username, profile.value.username)
            : profile.value.username,
        bio: patch.bio !== undefined ? patch.bio.trim() : profile.value.bio,
        avatarColor: patch.avatarColor ?? profile.value.avatarColor,
        favoriteGenreSlugs: patch.favoriteGenreSlugs ?? profile.value.favoriteGenreSlugs,
        updatedAt: new Date().toISOString(),
      }

      await updateDoc(doc(db, 'users', uid.value), updatedFields)

      if (auth?.currentUser && patch.username !== undefined) {
        await updateProfile(auth.currentUser, {
          displayName: updatedFields.username,
        })
      }

      profile.value = {
        ...profile.value,
        ...updatedFields,
      }

      if (
        updatedFields.avatarColor !== prevAvatarColor ||
        updatedFields.username !== prevUsername
      ) {
        try {
          const snap = await getDocs(
            query(collection(db, 'reviews'), where('uid', '==', uid.value)),
          )
          await Promise.allSettled(
            snap.docs.map((docSnap) =>
              updateDoc(docSnap.ref, {
                authorAvatarColor: updatedFields.avatarColor,
                authorUsername: updatedFields.username,
              }),
            ),
          )
        } catch {
          // Profil guncellemesi tamamlandigi icin yorum senkron hatasi akisi bozmaz.
        }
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
    username,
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

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}
