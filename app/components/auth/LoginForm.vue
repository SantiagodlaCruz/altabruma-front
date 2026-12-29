<template>
  <div class="w-full max-w-md relative z-10">
    <!-- Tarjeta / Módulo de Autenticación Editorial -->
    <div
      class="bg-surface-container-low border border-outline-variant/20 rounded-lg p-8 md:p-10 shadow-2xl backdrop-blur-sm relative overflow-hidden"
    >
      <!-- Emblema Oficial ALTABRUMA -->
      <div class="flex flex-col items-center text-center mb-8">
        <h1 class="sr-only">
          {{ activeTab === 'login' ? 'Bienvenido a ALTABRUMA' : 'Crear cuenta en ALTABRUMA' }}
        </h1>
        <span class="font-label-caps text-[11px] uppercase tracking-[0.26em] text-primary font-semibold mb-3">
          {{ activeTab === 'login' ? 'Bienvenido a' : 'Crear cuenta en' }}
        </span>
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
              class="h-20 sm:h-24 w-auto object-contain select-none"
            />
          </NuxtLink>
        </div>

        <p
          class="font-body-sm text-body-sm text-on-surface-variant max-w-xs font-light leading-relaxed"
        >
          {{
            activeTab === 'login'
              ? 'Inicia sesión para gestionar tus pedidos y suscripciones'
              : 'Crea tu cuenta para gestionar tus pedidos y suscripciones'
          }}
        </p>
      </div>

      <!-- Alertas de estado API -->
      <div v-if="generalError" class="mb-5">
        <div class="rounded p-3.5 bg-error-container/30 border border-error/40 text-error text-xs flex items-start gap-2.5">
          <span class="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
          <div class="flex-1">{{ generalError }}</div>
          <button type="button" class="text-error/70 hover:text-error text-sm" @click="generalError = null">&times;</button>
        </div>
      </div>

      <div v-if="successMessage" class="mb-5">
        <div class="rounded p-3.5 bg-primary/15 border border-primary/40 text-primary text-xs flex items-center gap-2.5">
          <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
          <span>{{ successMessage }}</span>
        </div>
      </div>

      <!-- Toggle Limpio Iniciar Sesión / Crear Cuenta -->
      <div
        class="grid grid-cols-2 p-1 bg-surface-container-lowest border border-outline-variant/20 rounded-lg mb-7 text-center select-none"
      >
        <button
          type="button"
          class="py-2 text-label-caps font-label-caps rounded transition-all duration-150 uppercase"
          :class="[
            activeTab === 'login'
              ? 'text-primary bg-surface-container-high shadow-sm font-semibold'
              : 'text-on-surface-variant hover:text-on-surface',
          ]"
          @click="switchTab('login')"
        >
          Iniciar Sesión
        </button>
        <button
          type="button"
          class="py-2 text-label-caps font-label-caps rounded transition-all duration-150 uppercase"
          :class="[
            activeTab === 'register'
              ? 'text-primary bg-surface-container-high shadow-sm font-semibold'
              : 'text-on-surface-variant hover:text-on-surface',
          ]"
          @click="switchTab('register')"
        >
          Crear Cuenta
        </button>
      </div>

      <!-- FORMULARIO 1: INICIAR SESIÓN -->
      <VeeForm
        v-if="activeTab === 'login'"
        key="login-form"
        :validation-schema="loginSchema"
        class="space-y-5"
        @submit="onLoginSubmit"
      >
        <!-- Correo Electrónico -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="login-email"
          >
            Correo Electrónico <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="email">
            <input
              id="login-email"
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

        <!-- Contraseña -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <label
              class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
              for="login-password"
            >
              Contraseña <span class="text-primary">*</span>
            </label>
            <NuxtLink
              to="/olvide-contrasena"
              class="font-body-sm text-[12px] text-primary/80 hover:text-primary transition-colors underline decoration-outline-variant/50 underline-offset-4"
            >
              ¿Olvidaste tu contraseña?
            </NuxtLink>
          </div>
          <VeeField v-slot="{ field, errorMessage }" name="password">
            <div class="relative">
              <input
                id="login-password"
                v-bind="field"
                :type="showLoginPassword ? 'text' : 'password'"
                autocomplete="current-password"
                placeholder="••••••••••••"
                :disabled="authStore.isLoading"
                class="theme-input pr-11"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
                :aria-label="showLoginPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                @click="showLoginPassword = !showLoginPassword"
              >
                <span class="material-symbols-outlined text-lg">
                  {{ showLoginPassword ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </VeeField>
          <VeeErrorMessage name="password" class="block text-[11px] text-error pt-0.5" />
        </div>

        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="theme-btn-primary w-full py-3.5 px-6 mt-2"
        >
          <span>{{ authStore.isLoading ? 'Verificando...' : 'Acceder a mi cuenta' }}</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </VeeForm>

      <!-- FORMULARIO 2: CREAR CUENTA DE MIEMBRO -->
      <VeeForm
        v-else
        key="register-form"
        :validation-schema="registerSchema"
        class="space-y-4"
        @submit="onRegisterSubmit"
      >
        <!-- Nombre Completo -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="reg-name"
          >
            Nombre Completo <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="name">
            <input
              id="reg-name"
              v-bind="field"
              type="text"
              autocomplete="name"
              placeholder="Santiago De La Cruz"
              :disabled="authStore.isLoading"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="name" class="block text-[11px] text-error pt-0.5" />
        </div>

        <!-- Correo Electrónico -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="reg-email"
          >
            Correo Electrónico <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="email">
            <input
              id="reg-email"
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

        <!-- Teléfono Móvil (Opcional, solo 10 dígitos numéricos) -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="reg-phone"
          >
            Teléfono Móvil (Opcional, 10 dígitos)
          </label>
          <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="phone">
            <input
              id="reg-phone"
              :name="field.name"
              :value="field.value ?? ''"
              type="tel"
              inputmode="numeric"
              maxlength="10"
              autocomplete="tel"
              placeholder="5512345678"
              :disabled="authStore.isLoading"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              @keydown="blockNonDigitKeys"
              @input="sanitizeDigits($event, handleChange, 10)"
              @blur="handleBlur"
            />
          </VeeField>
          <VeeErrorMessage name="phone" class="block text-[11px] text-error pt-0.5" />
        </div>

        <!-- Contraseña -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="reg-password"
          >
            Contraseña <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="password">
            <div class="relative">
              <input
                id="reg-password"
                v-bind="field"
                :type="showRegisterPassword ? 'text' : 'password'"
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
                :aria-label="showRegisterPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                @click="showRegisterPassword = !showRegisterPassword"
              >
                <span class="material-symbols-outlined text-lg">
                  {{ showRegisterPassword ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </VeeField>
          <VeeErrorMessage name="password" class="block text-[11px] text-error pt-0.5" />
        </div>

        <!-- Confirmar Contraseña -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="reg-password-confirmation"
          >
            Confirmar Contraseña <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="password_confirmation">
            <div class="relative">
              <input
                id="reg-password-confirmation"
                v-bind="field"
                :type="showRegisterConfirmPassword ? 'text' : 'password'"
                autocomplete="new-password"
                placeholder="Repite tu contraseña"
                :disabled="authStore.isLoading"
                class="theme-input pr-11"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              />
              <button
                type="button"
                tabindex="-1"
                class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
                :aria-label="showRegisterConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                @click="showRegisterConfirmPassword = !showRegisterConfirmPassword"
              >
                <span class="material-symbols-outlined text-lg">
                  {{ showRegisterConfirmPassword ? 'visibility_off' : 'visibility' }}
                </span>
              </button>
            </div>
          </VeeField>
          <VeeErrorMessage name="password_confirmation" class="block text-[11px] text-error pt-0.5" />
        </div>

        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="theme-btn-primary w-full py-3.5 px-6 mt-2"
        >
          <span>{{ authStore.isLoading ? 'Creando cuenta...' : 'Completar Registro' }}</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </VeeForm>

      <!-- Opción explícita: Comprar o Continuar como Invitado -->
      <div class="pt-6 mt-6 border-t border-outline-variant/20 space-y-2.5 text-center">
        <NuxtLink
          :to="guestContinueRoute"
          class="theme-btn-secondary w-full py-3 px-5 hover:border-primary/60 hover:text-primary"
        >
          <span class="material-symbols-outlined text-base text-primary">shopping_bag</span>
          <span>
            {{
              cartStore.itemsCount > 0
                ? `Continuar como invitado (${cartStore.itemsCount} en tu bolsa)`
                : 'Continuar como invitado'
            }}
          </span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </NuxtLink>
        <p class="font-body-sm text-[11px] text-outline leading-relaxed">
          Compra sin crear cuenta previa; al finalizar podrás guardar tu pedido si lo deseas.
        </p>
      </div>
    </div>

    <!-- Distintivo Inferior Sutil: Edición Única SHB -->
    <div class="mt-8 flex items-center justify-center gap-3 text-center opacity-80">
      <span class="inline-block w-1.5 h-1.5 rounded-full bg-primary"></span>
      <p class="font-label-caps text-[10px] tracking-[0.2em] text-outline uppercase font-medium">
        Edición Única SHB &bull; 1,980 msnm &bull; Tueste Fresco Bajo Demanda
      </p>
      <span class="inline-block w-1.5 h-1.5 rounded-full bg-primary"></span>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import { loginSchema, registerSchema } from '~/schemas/auth'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { applyLaravelErrors, blockNonDigitKeys, sanitizeDigits } from '~/utils/formErrors'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()
const cartStore = useCartStore()

const activeTab = ref<'login' | 'register'>('login')
const showLoginPassword = ref(false)
const showRegisterPassword = ref(false)
const showRegisterConfirmPassword = ref(false)
const generalError = ref<string | null>(null)
const successMessage = ref<string | null>(null)

const guestContinueRoute = computed(() =>
  cartStore.itemsCount > 0 ? '/checkout' : '/tienda'
)

function switchTab(tab: 'login' | 'register') {
  activeTab.value = tab
  generalError.value = null
  successMessage.value = null
}

async function onLoginSubmit(values: any, { setErrors }: any) {
  generalError.value = null
  successMessage.value = null

  try {
    const response = await authStore.login({
      email: values.email,
      password: values.password,
    })

    await cartStore.fetchCart()
    successMessage.value = response.message || 'Sesión iniciada correctamente.'
    const redirectPath = (route.query.redirect as string) || '/mi-cuenta?tab=pedidos'
    setTimeout(() => {
      router.push(redirectPath)
    }, 500)
  } catch (err: any) {
    generalError.value = applyLaravelErrors(err, setErrors)
  }
}

async function onRegisterSubmit(values: any, { setErrors }: any) {
  generalError.value = null
  successMessage.value = null

  try {
    const response = await authStore.register({
      name: values.name,
      email: values.email,
      phone: values.phone || undefined,
      password: values.password,
      password_confirmation: values.password_confirmation,
    })

    await cartStore.fetchCart()
    successMessage.value = response.message || 'Cuenta creada exitosamente.'
    const redirectPath = (route.query.redirect as string) || '/'
    setTimeout(() => {
      router.push(redirectPath)
    }, 1200)
  } catch (err: any) {
    generalError.value = applyLaravelErrors(err, setErrors)
  }
}
</script>
