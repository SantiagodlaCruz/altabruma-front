import { useAuthStore } from '~/stores/auth'

export default defineNuxtRouteMiddleware(async (to) => {
  const authStore = useAuthStore()
  const token = useCookie<string | null>('auth_token')

  if (!token.value) return

  if (!authStore.user) {
    await authStore.fetchUser()
  }

  if (!authStore.isAuthenticated) return

  const rawRedirect = typeof to.query.redirect === 'string' ? to.query.redirect : ''
  const safeRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') && rawRedirect !== '/login'
    ? rawRedirect
    : null

  if (safeRedirect) {
    return navigateTo(safeRedirect, { replace: true })
  }

  return navigateTo(authStore.isAdmin ? '/admin/finanzas' : '/mi-cuenta', { replace: true })
})
