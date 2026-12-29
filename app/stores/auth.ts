import { acceptHMRUpdate, defineStore } from 'pinia'
import type { User, AuthResponse } from '~/types/auth'

export const useAuthStore = defineStore('auth', () => {
  const user = ref<User | null>(null)
  const token = useCookie<string | null>('auth_token', {
    maxAge: 60 * 60 * 24 * 30, // 30 días
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })
  const isLoading = ref(false)

  const isAuthenticated = computed(() => Boolean(token.value && user.value))
  const roles = computed(() => user.value?.roles || [])
  const isSuperAdmin = computed(() => roles.value.includes('super_admin'))
  const isAdmin = computed(() => isSuperAdmin.value || roles.value.includes('admin'))

  const api = useApi()

  async function login(credentials: { email: string; password: string; device_name?: string }) {
    isLoading.value = true
    try {
      const response = await api.post<AuthResponse>('/auth/login', {
        ...credentials,
        device_name: credentials.device_name || 'web-browser',
      })

      token.value = response.token
      user.value = response.user

      return response
    } finally {
      isLoading.value = false
    }
  }

  async function register(payload: {
    name: string
    email: string
    password: string
    password_confirmation: string
    phone?: string
  }) {
    isLoading.value = true
    try {
      const response = await api.post<AuthResponse>('/auth/register', payload)

      token.value = response.token
      user.value = response.user

      return response
    } finally {
      isLoading.value = false
    }
  }

  async function loginWithGoogle(credential: string) {
    isLoading.value = true
    try {
      const response = await api.post<AuthResponse>('/auth/google', { credential })

      token.value = response.token
      user.value = response.user

      return response
    } finally {
      isLoading.value = false
    }
  }

  async function loginWithGoogleAccessToken(accessToken: string) {
    isLoading.value = true
    try {
      const response = await api.post<AuthResponse>('/auth/google', { access_token: accessToken })

      token.value = response.token
      user.value = response.user

      return response
    } finally {
      isLoading.value = false
    }
  }

  async function convertGuestOrder(payload: {
    public_tracking_token: string
    password: string
    password_confirmation: string
  }) {
    isLoading.value = true
    try {
      const response = await api.post<AuthResponse & { order_number: string }>(
        '/auth/convert-guest-order',
        payload
      )

      token.value = response.token
      user.value = response.user

      return response
    } finally {
      isLoading.value = false
    }
  }

  async function fetchUser() {
    if (!token.value) {
      user.value = null
      return null
    }

    try {
      const response = await api.get<{ user: User }>('/auth/me')
      user.value = response.user
      return response.user
    } catch (error) {
      token.value = null
      user.value = null
      return null
    }
  }

  async function logout() {
    isLoading.value = true
    try {
      if (token.value) {
        await api.post('/auth/logout')
      }
    } catch (error) {
      // Ignorar errores al cerrar sesión si el token ya expiró
    } finally {
      token.value = null
      user.value = null
      isLoading.value = false
      navigateTo('/login')
    }
  }

  async function forgotPassword(email: string) {
    isLoading.value = true
    try {
      return await api.post<{ message: string }>('/auth/forgot-password', { email })
    } finally {
      isLoading.value = false
    }
  }

  async function resetPassword(payload: {
    token: string
    email: string
    password: string
    password_confirmation: string
  }) {
    isLoading.value = true
    try {
      return await api.post<{ message: string }>('/auth/reset-password', payload)
    } finally {
      isLoading.value = false
    }
  }

  async function verifyEmail(payload: {
    id: number
    hash: string
    expires: number
    signature: string
  }) {
    isLoading.value = true
    try {
      const response = await api.post<{
        message: string
        already_verified: boolean
        user: User
      }>('/auth/email/verify', payload)

      if (user.value && user.value.id === response.user.id) {
        user.value = response.user
      }

      return response
    } finally {
      isLoading.value = false
    }
  }

  async function resendVerificationEmail() {
    isLoading.value = true
    try {
      return await api.post<{
        message: string
        already_verified: boolean
      }>('/auth/email/resend')
    } finally {
      isLoading.value = false
    }
  }

  return {
    user,
    token,
    isLoading,
    isAuthenticated,
    roles,
    isAdmin,
    isSuperAdmin,
    login,
    register,
    loginWithGoogle,
    loginWithGoogleAccessToken,
    convertGuestOrder,
    fetchUser,
    logout,
    forgotPassword,
    resetPassword,
    verifyEmail,
    resendVerificationEmail,
  }
})

if (import.meta.hot) {
  import.meta.hot.accept(acceptHMRUpdate(useAuthStore, import.meta.hot))
}

