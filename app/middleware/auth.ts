export default defineNuxtRouteMiddleware(async (to, from) => {
  const auth = useAuthStore()
  if (auth.isAuthenticated) return
  if (process.client) {
    const token = localStorage.getItem('auth_token')
    if (token) {
      try {
        await auth.fetchUser()
        if (auth.isAuthenticated) return
      } catch (err) {
      }
    }
  }
  return navigateTo('/login')
})