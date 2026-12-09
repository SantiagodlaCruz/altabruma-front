import { defineStore } from 'pinia'
import type { Cart, CartResponse } from '~/types/shop'
import { useAuthStore } from '~/stores/auth'

const FREE_SHIPPING_THRESHOLD_MXN = 999

export const useCartStore = defineStore('cart', () => {
  const cart = ref<Cart | null>(null)
  const isLoading = ref(false)
  const isUpdating = ref(false)
  const isDrawerOpen = ref(false)
  const error = ref<string | null>(null)

  const guestCartToken = useCookie<string | null>('guest_cart_token', {
    maxAge: 60 * 60 * 24 * 14, // 14 días
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  })

  const api = useApi()
  const authStore = useAuthStore()

  const itemsCount = computed(() => cart.value?.items_count ?? 0)
  const isEmpty = computed(() => itemsCount.value === 0)
  const lines = computed(() => cart.value?.totals?.lines ?? [])
  const totals = computed(() => cart.value?.totals ?? null)
  const coupon = computed(() => cart.value?.coupon ?? null)

  const freeShippingRemaining = computed(() => {
    const subtotal = totals.value?.subtotal_mxn ?? 0
    if (totals.value?.is_free_shipping) return 0
    return Math.max(0, Math.round((FREE_SHIPPING_THRESHOLD_MXN - subtotal) * 100) / 100)
  })

  const freeShippingProgress = computed(() => {
    if (totals.value?.is_free_shipping) return 100
    const subtotal = totals.value?.subtotal_mxn ?? 0
    return Math.min(100, Math.round((subtotal / FREE_SHIPPING_THRESHOLD_MXN) * 100))
  })

  function syncCart(cartData: Cart) {
    cart.value = cartData
    if (!authStore.isAuthenticated && cartData.guest_token) {
      guestCartToken.value = cartData.guest_token
    }
  }

  function extractErrorMessage(err: any, fallback: string): string {
    if (err?.data?.errors) {
      const firstKey = Object.keys(err.data.errors)[0]
      if (firstKey && Array.isArray(err.data.errors[firstKey])) {
        return err.data.errors[firstKey][0]
      }
    }
    return err?.data?.message || fallback
  }

  async function fetchCart() {
    isLoading.value = true
    error.value = null
    try {
      const response = await api.get<CartResponse>('/cart')
      syncCart(response.cart)
      return response.cart
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'No se pudo cargar tu bolsa de compras.')
      return null
    } finally {
      isLoading.value = false
    }
  }

  async function addItem(payload: {
    productVariantId: number
    quantity: number
    isSubscription?: boolean
    subscriptionIntervalDays?: 7 | 14 | 21 | 30 | null
  }) {
    isUpdating.value = true
    error.value = null
    try {
      const response = await api.post<CartResponse>('/cart/items', {
        product_variant_id: payload.productVariantId,
        quantity: payload.quantity,
        is_subscription: payload.isSubscription ?? false,
        subscription_interval_days: payload.isSubscription
          ? payload.subscriptionIntervalDays ?? 30
          : null,
      })

      syncCart(response.cart)
      isDrawerOpen.value = true
      return response
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'No fue posible agregar el producto al carrito.')
      throw err
    } finally {
      isUpdating.value = false
    }
  }

  async function updateQuantity(cartItemId: number, quantity: number) {
    if (quantity <= 0) {
      return removeItem(cartItemId)
    }

    isUpdating.value = true
    error.value = null
    try {
      const response = await api.patch<CartResponse>(`/cart/items/${cartItemId}`, {
        quantity,
      })
      syncCart(response.cart)
      return response
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'No fue posible actualizar la cantidad.')
      throw err
    } finally {
      isUpdating.value = false
    }
  }

  async function removeItem(cartItemId: number) {
    isUpdating.value = true
    error.value = null
    try {
      const response = await api.delete<CartResponse>(`/cart/items/${cartItemId}`)
      syncCart(response.cart)
      return response
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'No fue posible eliminar el producto.')
      throw err
    } finally {
      isUpdating.value = false
    }
  }

  async function applyCoupon(code: string) {
    isUpdating.value = true
    error.value = null
    try {
      const response = await api.post<CartResponse>('/cart/coupon', { code })
      syncCart(response.cart)
      return response
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'Cupón inválido o no aplicable.')
      throw err
    } finally {
      isUpdating.value = false
    }
  }

  async function removeCoupon() {
    isUpdating.value = true
    error.value = null
    try {
      const response = await api.delete<CartResponse>('/cart/coupon')
      syncCart(response.cart)
      return response
    } catch (err: any) {
      error.value = extractErrorMessage(err, 'No se pudo quitar el cupón.')
      throw err
    } finally {
      isUpdating.value = false
    }
  }

  function clearLocalCart() {
    cart.value = null
    guestCartToken.value = null
    isDrawerOpen.value = false
    error.value = null
  }

  function openDrawer() {
    isDrawerOpen.value = true
  }

  function closeDrawer() {
    isDrawerOpen.value = false
  }

  return {
    cart,
    guestCartToken,
    isLoading,
    isUpdating,
    isDrawerOpen,
    error,
    itemsCount,
    isEmpty,
    lines,
    totals,
    coupon,
    freeShippingRemaining,
    freeShippingProgress,
    fetchCart,
    addItem,
    updateQuantity,
    removeItem,
    applyCoupon,
    removeCoupon,
    clearLocalCart,
    openDrawer,
    closeDrawer,
  }
})
