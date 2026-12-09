import type { NitroFetchRequest, NitroFetchOptions } from 'nitropack'

export const useApi = () => {
  const config = useRuntimeConfig()
  const token = useCookie<string | null>('auth_token')
  const guestCartToken = useCookie<string | null>('guest_cart_token')

  const apiFetch = $fetch.create({
    baseURL: config.public.apiBase,
    onRequest({ options }) {
      options.headers = new Headers(options.headers || {})
      options.headers.set('Accept', 'application/json')

      if (token.value) {
        options.headers.set('Authorization', `Bearer ${token.value}`)
      }

      if (guestCartToken.value) {
        options.headers.set('X-Guest-Cart-Token', guestCartToken.value)
      }
    },
  })

  return {
    get: <T = any>(url: NitroFetchRequest, opts?: NitroFetchOptions<any>) =>
      apiFetch<T>(url, { method: 'GET', ...opts }),

    post: <T = any>(url: NitroFetchRequest, body?: any, opts?: NitroFetchOptions<any>) =>
      apiFetch<T>(url, { method: 'POST', body, ...opts }),

    put: <T = any>(url: NitroFetchRequest, body?: any, opts?: NitroFetchOptions<any>) =>
      apiFetch<T>(url, { method: 'PUT', body, ...opts }),

    patch: <T = any>(url: NitroFetchRequest, body?: any, opts?: NitroFetchOptions<any>) =>
      apiFetch<T>(url, { method: 'PATCH', body, ...opts }),

    delete: <T = any>(url: NitroFetchRequest, opts?: NitroFetchOptions<any>) =>
      apiFetch<T>(url, { method: 'DELETE', ...opts }),

    client: apiFetch,
  }
}

