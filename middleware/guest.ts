import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  if (!import.meta.client) {
    return
  }

  const authStore = useAuthStore()
  if (!authStore.initialized) {
    await authStore.init()
  }

  if (authStore.isAuthenticated) {
    const rawRedirect = typeof to.query.redirect === 'string' ? to.query.redirect : ''
    const redirect =
      rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && !rawRedirect.startsWith('/\\')
        ? rawRedirect
        : '/hesabim'
    return navigateTo(redirect)
  }
})
