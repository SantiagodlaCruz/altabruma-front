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
          Nueva Contraseña
        </h1>
        <p
          v-if="hasValidParams && !isSuccess"
          class="font-body-sm text-body-sm text-on-surface-variant max-w-xs font-light leading-relaxed"
        >
          Elige una nueva contraseña segura para <strong class="text-on-surface font-medium">{{ emailParam }}</strong>.
        </p>
      </div>

      <!-- Enlace incompleto o inválido -->
      <div v-if="!hasValidParams" class="space-y-6 text-center">
        <div class="mx-auto w-14 h-14 rounded-full bg-error-container/30 border border-error/40 flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl text-error">link_off</span>
        </div>
        <div class="space-y-2">
          <h2 class="font-headline-md text-xl text-on-surface font-normal">Enlace incompleto o inválido</h2>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">
            El enlace para restablecer tu contraseña no contiene la información necesaria. Solicita uno nuevo.
          </p>
        </div>
        <NuxtLink to="/olvide-contrasena" class="theme-btn-primary w-full py-3.5 px-6">
          <span>Solicitar nuevo enlace</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </NuxtLink>
      </div>

      <!-- Éxito -->
      <div v-else-if="isSuccess" class="space-y-6 text-center">
        <div class="mx-auto w-14 h-14 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center">
          <span class="material-symbols-outlined text-2xl text-primary">verified_user</span>
        </div>
        <div class="space-y-2">
          <h2 class="font-headline-md text-xl text-on-surface font-normal">¡Contraseña actualizada!</h2>
          <p class="font-body-sm text-xs text-on-surface-variant leading-relaxed">
            {{ successMessage }}
          </p>
        </div>
        <NuxtLink to="/login" class="theme-btn-primary w-full py-3.5 px-6">
          <span>Iniciar Sesión ahora</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </NuxtLink>
      </div>

      <!-- Formulario -->
      <template v-else>
        <div v-if="generalError" class="mb-5">
          <div class="rounded p-3.5 bg-error-container/30 border border-error/40 text-error text-xs flex items-start gap-2.5">
            <span class="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
            <div class="flex-1">{{ generalError }}</div>
            <button type="button" class="text-error/70 hover:text-error text-sm" @click="generalError = null">&times;</button>
          </div>
        </div>

        <VeeForm
          :validation-schema="resetPasswordSchema"
          class="space-y-5"
          @submit="onSubmit"
        >
          <div class="space-y-1.5">
            <label
              class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
              for="reset-password"
            >
              Nueva Contraseña <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage }" name="password">
              <div class="relative">
                <input
                  id="reset-password"
                  v-bind="field"
                  :type="showPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Mínimo 8 caracteres (letras y números)"
                  :disabled="authStore.isLoading"
                  class="theme-input pr-11"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
                <button
                  type="button"
                  tabindex="-1"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
                  :aria-label="showPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                  @click="showPassword = !showPassword"
                >
                  <span class="material-symbols-outlined text-lg">
                    {{ showPassword ? 'visibility_off' : 'visibility' }}
                  </span>
                </button>
              </div>
            </VeeField>
            <VeeErrorMessage name="password" class="block text-[11px] text-error pt-0.5" />
          </div>

          <div class="space-y-1.5">
            <label
              class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
              for="reset-password-confirm"
            >
              Confirmar Contraseña <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage }" name="password_confirmation">
              <div class="relative">
                <input
                  id="reset-password-confirm"
                  v-bind="field"
                  :type="showConfirmPassword ? 'text' : 'password'"
                  autocomplete="new-password"
                  placeholder="Repite tu nueva contraseña"
                  :disabled="authStore.isLoading"
                  class="theme-input pr-11"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
                <button
                  type="button"
                  tabindex="-1"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
                  :aria-label="showConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                  @click="showConfirmPassword = !showConfirmPassword"
                >
                  <span class="material-symbols-outlined text-lg">
                    {{ showConfirmPassword ? 'visibility_off' : 'visibility' }}
                  </span>
                </button>
              </div>
            </VeeField>
            <VeeErrorMessage name="password_confirmation" class="block text-[11px] text-error pt-0.5" />
          </div>

          <button
            type="submit"
            :disabled="authStore.isLoading"
            class="theme-btn-primary w-full py-3.5 px-6"
          >
            <span>{{ authStore.isLoading ? 'Actualizando...' : 'Guardar nueva contraseña' }}</span>
            <span class="material-symbols-outlined text-base">lock_reset</span>
          </button>

          <div class="pt-4 border-t border-outline-variant/20 text-center">
            <NuxtLink
              to="/olvide-contrasena"
              class="inline-flex items-center gap-1.5 font-body-sm text-xs text-silver-muted hover:text-primary transition-colors"
            >
              <span>¿El enlace expiró? Solicitar uno nuevo</span>
            </NuxtLink>
          </div>
        </VeeForm>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import { resetPasswordSchema } from '~/schemas/auth'
import { useAuthStore } from '~/stores/auth'
import { applyLaravelErrors } from '~/utils/formErrors'

definePageMeta({
  layout: 'auth',
})

useHead({
  title: 'Restablecer Contraseña · ALTABRUMA Café de Estricta Altura',
})

const route = useRoute()
const authStore = useAuthStore()

const tokenParam = computed(() => String(route.query.token || '').trim())
const emailParam = computed(() => String(route.query.email || '').trim())
const hasValidParams = computed(() => Boolean(tokenParam.value && emailParam.value))

const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isSuccess = ref(false)
const successMessage = ref<string | null>(null)
const generalError = ref<string | null>(null)

async function onSubmit(values: any, { setErrors }: any) {
  generalError.value = null
  try {
    const response = await authStore.resetPassword({
      token: tokenParam.value,
      email: emailParam.value,
      password: values.password,
      password_confirmation: values.password_confirmation,
    })
    successMessage.value = response.message
    isSuccess.value = true
  } catch (err: any) {
    generalError.value = applyLaravelErrors(err, setErrors)
  }
}
</script>
