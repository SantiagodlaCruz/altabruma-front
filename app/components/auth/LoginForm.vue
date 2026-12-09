<template>
  <div class="w-full max-w-md relative z-10">
    <!-- Tarjeta / Módulo de Autenticación Editorial -->
    <div
      class="bg-surface-container-low border border-outline-variant/20 rounded-lg p-8 md:p-10 shadow-2xl backdrop-blur-sm relative overflow-hidden"
    >
      <!-- Emblema Solar / Grano de Café Identitario -->
      <div class="flex flex-col items-center text-center mb-8">
        <div class="mb-5 relative flex items-center justify-center">
          <AltabrumaLogo size="lg" :show-text="false" :show-subtitle="false" />
        </div>

        <!-- Título y Subtítulo Editorial -->
        <h1
          class="font-headline-lg text-headline-lg text-on-surface mb-2 font-normal tracking-tight"
        >
          {{ activeTab === 'login' ? 'Acceso Exclusivo' : 'Crear Cuenta de Miembro' }}
        </h1>
        <p
          class="font-body-sm text-body-sm text-on-surface-variant max-w-xs font-light leading-relaxed"
        >
          {{
            activeTab === 'login'
              ? 'Gestiona tu suscripción y pedidos de café molido de estricta altura.'
              : 'Regístrate para reservar lotes de cata y pedidos de origen.'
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
              to="/recuperar-clave"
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
          <span>{{ authStore.isLoading ? 'Creando membresía...' : 'Completar Registro' }}</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </VeeForm>

      <!-- Separador de hairline -->
      <div class="relative my-7 flex items-center justify-center">
        <div class="absolute inset-0 flex items-center">
          <div class="w-full border-t border-outline-variant/20"></div>
        </div>
        <span
          class="relative px-3 bg-surface-container-low font-label-caps text-[10px] text-outline uppercase tracking-widest"
        >
          O continuar con
        </span>
      </div>

      <!-- Alternativas sutiles de acceso rápido -->
      <div class="grid grid-cols-2 gap-3">
        <button
          type="button"
          class="flex items-center justify-center gap-2.5 py-2.5 px-4 bg-surface-container-lowest/80 border border-outline-variant/30 hover:border-outline hover:bg-surface-container-high rounded transition-all duration-200 text-on-surface"
        >
          <svg aria-hidden="true" class="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path
              d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.61-.75 1.04-1.8 0.91-2.84-.91.04-2 .6-2.63 1.34-.56.64-1.05 1.71-.92 2.73 1.02.08 2.03-.49 2.64-1.23z"
            />
          </svg>
          <span class="font-label-caps text-[11px] font-medium tracking-wider uppercase">Apple</span>
        </button>

        <button
          type="button"
          class="flex items-center justify-center gap-2.5 py-2.5 px-4 bg-surface-container-lowest/80 border border-outline-variant/30 hover:border-outline hover:bg-surface-container-high rounded transition-all duration-200 text-on-surface"
        >
          <svg aria-hidden="true" class="w-4 h-4" viewBox="0 0 24 24">
            <path
              d="M12 5c1.6 0 3 .6 4.1 1.7l3.1-3.1C17.3 1.8 14.8 1 12 1 7.5 1 3.7 3.6 1.9 7.3l3.7 2.9C6.5 7.4 9 5 12 5z"
              fill="#EA4335"
            />
            <path
              d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.7l3.7 2.9c2.2-2 3.7-5 3.7-8.8z"
              fill="#4285F4"
            />
            <path
              d="M5.6 14.8c-.2-.7-.4-1.5-.4-2.8s.2-2.1.4-2.8L1.9 6.3C.7 8.7 0 10.3 0 12s.7 3.3 1.9 5.7l3.7-2.9z"
              fill="#FBBC05"
            />
            <path
              d="M12 23c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3 0-5.5-2.4-6.4-5.2L1.9 16c1.8 3.7 5.6 7 10.1 7z"
              fill="#34A853"
            />
          </svg>
          <span class="font-label-caps text-[11px] font-medium tracking-wider uppercase">Google</span>
        </button>
      </div>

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
import AltabrumaLogo from '~/components/ui/AltabrumaLogo.vue'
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
    }, 600)
  } catch (err: any) {
    generalError.value = applyLaravelErrors(err, setErrors)
  }
}
</script>
