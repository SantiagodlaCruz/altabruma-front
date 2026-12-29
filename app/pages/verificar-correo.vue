<template>
  <div class="w-full max-w-md relative z-10">
    <div
      class="bg-surface-container-low border border-outline-variant/20 rounded-lg p-8 md:p-10 shadow-2xl backdrop-blur-sm text-center space-y-6"
    >
      <div class="flex justify-center">
        <NuxtLink
          to="/"
          class="inline-flex items-center justify-center transition-opacity duration-200 hover:opacity-90"
        >
          <img
            src="/images/altabruma-logo.png"
            alt="ALTABRUMA"
            width="768"
            height="546"
            class="h-16 sm:h-20 w-auto object-contain select-none"
          />
        </NuxtLink>
      </div>

      <!-- Verificando -->
      <template v-if="status === 'loading'">
        <div class="mx-auto w-14 h-14 rounded-full bg-primary/15 border border-primary/35 flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl text-primary animate-spin">progress_activity</span>
        </div>
        <div class="space-y-2">
          <h1 class="font-headline-lg text-2xl text-on-surface font-normal">Confirmando tu correo...</h1>
          <p class="font-body-sm text-xs text-on-surface-variant">
            Espera un momento mientras validamos tu enlace de verificación.
          </p>
        </div>
      </template>

      <!-- Verificado -->
      <template v-else-if="status === 'success'">
        <div class="mx-auto w-14 h-14 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl text-primary">verified</span>
        </div>
        <div class="space-y-2">
          <h1 class="font-headline-lg text-2xl text-on-surface font-normal">¡Correo confirmado!</h1>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">
            {{ statusMessage }}
          </p>
        </div>
        <div class="space-y-3 pt-2">
          <NuxtLink to="/mi-cuenta" class="theme-btn-primary w-full py-3.5 px-6">
            <span>Ir a Mi Cuenta</span>
            <span class="material-symbols-outlined text-base">arrow_forward</span>
          </NuxtLink>
          <NuxtLink to="/tienda" class="theme-btn-secondary w-full py-3 px-6">
            <span>Explorar la tienda</span>
          </NuxtLink>
        </div>
      </template>

      <!-- Error / Expirado -->
      <template v-else>
        <div class="mx-auto w-14 h-14 rounded-full bg-error-container/30 border border-error/40 flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl text-error">error_outline</span>
        </div>
        <div class="space-y-2">
          <h1 class="font-headline-lg text-2xl text-on-surface font-normal">No se pudo confirmar</h1>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">
            {{ statusMessage }}
          </p>
        </div>
        <div class="space-y-3 pt-2">
          <NuxtLink to="/mi-cuenta" class="theme-btn-primary w-full py-3.5 px-6">
            <span>Ir a Mi Cuenta para reenviar</span>
            <span class="material-symbols-outlined text-base">arrow_forward</span>
          </NuxtLink>
          <NuxtLink to="/login" class="theme-btn-secondary w-full py-3 px-6">
            <span>Iniciar sesión</span>
          </NuxtLink>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

definePageMeta({
  layout: 'auth',
})

useHead({
  title: 'Confirmar Correo · ALTABRUMA Café de Estricta Altura',
})

const route = useRoute()
const authStore = useAuthStore()

const status = ref<'loading' | 'success' | 'error'>('loading')
const statusMessage = ref('')

onMounted(async () => {
  const id = Number(route.query.id)
  const hash = String(route.query.hash || '').trim()
  const expires = Number(route.query.expires)
  const signature = String(route.query.signature || '').trim()

  if (!id || !hash || !expires || !signature) {
    status.value = 'error'
    statusMessage.value = 'El enlace de confirmación está incompleto o no es válido.'
    return
  }

  try {
    const response = await authStore.verifyEmail({ id, hash, expires, signature })
    statusMessage.value = response.message
    status.value = 'success'
  } catch (err: any) {
    const apiErrors = err?.data?.errors
    const firstValidationError = apiErrors?.signature?.[0]
    statusMessage.value =
      firstValidationError ||
      err?.data?.message ||
      'El enlace de confirmación no es válido o ya expiró.'
    status.value = 'error'
  }
})
</script>
