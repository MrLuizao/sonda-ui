import { canAccessRoute, getDefaultHomeForRole } from '~~/shared/utils/permissions'

export default defineNuxtRouteMiddleware((to) => {
  const store = useAuditStore()
  const sessionCookie = useCookie<string | null>('sonda_session', { default: () => null })

  if (import.meta.client && !store.hydrated) {
    store.hydrateFromStorage()
  }

  // Sync SSR + Client auth state strictly from session cookie
  if (sessionCookie.value) {
    store.isAuthenticated = true
    if (store.users.some(u => u.id === sessionCookie.value)) {
      store.currentUserId = sessionCookie.value
    }
  } else {
    store.isAuthenticated = false
  }

  if (to.path === '/login') {
    return
  }

  if (!store.isAuthenticated) {
    return navigateTo('/login')
  }

  const role = store.currentUser.role
  if (!canAccessRoute(role, to.path)) {
    const target = getDefaultHomeForRole(role)
    if (target !== to.path) {
      return navigateTo(target)
    }
  }
})
