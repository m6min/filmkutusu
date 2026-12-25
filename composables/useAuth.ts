import { storeToRefs } from 'pinia'
import { useAuthStore } from '~/stores/auth'
import { useLibraryStore } from '~/stores/library'
import { useListsStore } from '~/stores/lists'

export function useAuth() {
  const authStore = useAuthStore()
  const libraryStore = useLibraryStore()
  const listsStore = useListsStore()

  const {
    profile,
    uid,
    loading,
    initialized,
    error,
    isConfigured,
    isAuthenticated,
    username,
    userEmail,
  } = storeToRefs(authStore)

  async function init(): Promise<void> {
    await authStore.init()
    if (authStore.isAuthenticated) {
      await Promise.all([
        libraryStore.loadUserLibrary(),
        listsStore.loadUserLists(),
      ])
    }
  }

  async function login(email: string, password: string): Promise<boolean> {
    const ok = await authStore.login(email, password)
    if (ok) {
      await Promise.all([
        libraryStore.loadUserLibrary(true),
        listsStore.loadUserLists(true),
      ])
    }
    return ok
  }

  async function register(input: {
    email: string
    password: string
    username: string
  }): Promise<boolean> {
    const ok = await authStore.register(input)
    if (ok) {
      libraryStore.reset()
      listsStore.reset()
    }
    return ok
  }

  async function logout(): Promise<void> {
    await authStore.logout()
    libraryStore.reset()
    listsStore.reset()
  }

  async function updateUserProfile(patch: {
    username?: string
    bio?: string
    avatarColor?: string
    favoriteGenreSlugs?: string[]
  }): Promise<boolean> {
    const ok = await authStore.updateUserProfile(patch)
    if (ok && authStore.uid && authStore.profile) {
      libraryStore.syncAuthorProfile(authStore.uid, {
        authorUsername: authStore.profile.username,
        authorAvatarColor: authStore.profile.avatarColor,
      })
    }
    return ok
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
    resetPassword: authStore.resetPassword,
    updateUserProfile,
    clearError: authStore.clearError,
  }
}
