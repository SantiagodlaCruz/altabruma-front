<template>
  <div>
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
    <BaseConfirmModal />
  </div>
</template>

<script setup lang="ts">
import BaseConfirmModal from '~/components/ui/BaseConfirmModal.vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'

const authStore = useAuthStore()
const cartStore = useCartStore()

// Hidratar la sesión y la bolsa (invitado o autenticado) si existen cookies activas
onMounted(async () => {
  if (authStore.token && !authStore.user) {
    await authStore.fetchUser()
  }

  if (cartStore.guestCartToken || authStore.token) {
    await cartStore.fetchCart()
  }
})
</script>
