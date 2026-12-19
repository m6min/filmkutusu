import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  // Oturum kontrolu yalnizca istemcide yapilir (SSR: false sayfalar).
  if (!import.meta.client) {
    return
  }

  const authStore = useAuthStore()
  if (!authStore.initialized) {
    await authStore.init()
  }

  if (!authStore.isAuthenticated) {
    return navigateTo({
      path: '/giris',
      query: { redirect: to.fullPath },
    })
  }
})
