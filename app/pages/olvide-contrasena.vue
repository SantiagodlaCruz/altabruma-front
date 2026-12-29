<template>
  <div class="w-full max-w-md relative z-10">
    <div
      class="bg-surface-container-low border border-outline-variant/20 rounded-lg p-8 md:p-10 shadow-2xl backdrop-blur-sm relative overflow-hidden"
    >
      <div class="flex flex-col items-center text-center mb-7">
        <div class="mb-4 relative flex items-center justify-center">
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

        <h1 class="font-headline-lg text-headline-lg text-on-surface mb-2 font-normal tracking-tight">
          Recuperar Contraseña
        </h1>
        <p class="font-body-sm text-body-sm text-on-surface-variant max-w-xs font-light leading-relaxed">
          Ingresa tu correo electrónico y te enviaremos un enlace seguro para crear una nueva contraseña.
        </p>
      </div>

      <div v-if="generalError" class="mb-5">
        <div class="rounded p-3.5 bg-error-container/30 border border-error/40 text-error text-xs flex items-start gap-2.5">
          <span class="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
          <div class="flex-1">{{ generalError }}</div>
          <button type="button" class="text-error/70 hover:text-error text-sm" @click="generalError = null">&times;</button>
        </div>
      </div>

      <div v-if="isSubmitted" class="space-y-6 text-center">
        <div class="mx-auto w-14 h-14 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl text-primary">mark_email_read</span>
        </div>

        <div class="space-y-2">
          <h2 class="font-headline-md text-xl text-on-surface font-normal">Revisa tu bandeja de entrada</h2>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">
            {{ successMessage }}
          </p>
          <p class="font-body-sm text-[11px] text-outline leading-relaxed">
            Si no lo ves en unos minutos, revisa también tu carpeta de spam o promociones.
          </p>
        </div>

        <NuxtLink to="/login" class="theme-btn-primary w-full py-3.5 px-6">
          <span class="material-symbols-outlined text-base">west</span>
          <span>Volver a iniciar sesión</span>
        </NuxtLink>
      </div>

      <VeeForm
        v-else
        :validation-schema="forgotPasswordSchema"
        class="space-y-5"
        @submit="onSubmit"
      >
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="forgot-email"
          >
            Correo Electrónico <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="email">
            <input
              id="forgot-email"
              v-bind="field"
              type="email"
              autocomplete="email"
              placeholder="nombre@ejemplo.com"
              :disabled="authStore.isLoading"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="email" class="block text-[11px] text-error pt-0.5" />
        </div>

        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="theme-btn-primary w-full py-3.5 px-6"
        >
          <span>{{ authStore.isLoading ? 'Enviando enlace...' : 'Enviar enlace de recuperación' }}</span>
          <span class="material-symbols-outlined text-base">send</span>
        </button>

        <div class="pt-4 border-t border-outline-variant/20 text-center">
          <NuxtLink
            to="/login"
            class="inline-flex items-center gap-1.5 font-body-sm text-xs text-silver-muted hover:text-primary transition-colors"
          >
            <span class="material-symbols-outlined text-base">west</span>
            <span>Volver a iniciar sesión</span>
          </NuxtLink>
        </div>
      </VeeForm>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import { forgotPasswordSchema } from '~/schemas/auth'
import { useAuthStore } from '~/stores/auth'
import { applyLaravelErrors } from '~/utils/formErrors'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useHead({
  title: 'Recuperar Contraseña · ALTABRUMA Café de Estricta Altura',
})

const authStore = useAuthStore()

const isSubmitted = ref(false)
const successMessage = ref<string | null>(null)
const generalError = ref<string | null>(null)

async function onSubmit(values: any, { setErrors }: any) {
  generalError.value = null
  try {
    const response = await authStore.forgotPassword(values.email)
    successMessage.value = response.message
    isSubmitted.value = true
  } catch (err: any) {
    generalError.value = applyLaravelErrors(err, setErrors)
  }
}
</script>
