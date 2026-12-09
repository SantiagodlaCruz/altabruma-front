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
          <button @click="generalError = null" class="text-error/70 hover:text-error text-sm">&times;</button>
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
          @click="switchTab('login')"
          class="py-2 text-label-caps font-label-caps rounded transition-all duration-150 uppercase"
          :class="[
            activeTab === 'login'
              ? 'text-primary bg-surface-container-high shadow-sm font-semibold'
              : 'text-on-surface-variant hover:text-on-surface',
          ]"
        >
          Iniciar Sesión
        </button>
        <button
          type="button"
          @click="switchTab('register')"
          class="py-2 text-label-caps font-label-caps rounded transition-all duration-150 uppercase"
          :class="[
            activeTab === 'register'
              ? 'text-primary bg-surface-container-high shadow-sm font-semibold'
              : 'text-on-surface-variant hover:text-on-surface',
          ]"
        >
          Crear Cuenta
        </button>
      </div>

      <!-- FORMULARIO 1: INICIAR SESIÓN -->
      <form
        v-if="activeTab === 'login'"
        class="space-y-5"
        @submit="onLoginSubmit"
        novalidate
      >
        <!-- Campo Correo -->
        <div class="space-y-1.5">
          <label
            class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
            for="email"
          >
            Correo Electrónico
          </label>
          <div class="relative">
            <input
              id="email"
              type="email"
              name="email"
              v-model="loginValues.email"
              @blur="validateLoginField('email')"
              placeholder="nombre@ejemplo.com"
              :disabled="authStore.isLoading"
              class="w-full bg-surface-container-lowest border rounded px-4 py-3 text-body-md font-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200"
              :class="[
                loginErrors.email
                  ? 'border-error focus:border-error focus:ring-error'
                  : 'border-outline-variant/35',
              ]"
            />
          </div>
          <p v-if="loginErrors.email" class="text-[11px] text-error flex items-center gap-1 pt-0.5">
            <span>&bull;</span>
            <span>{{ loginErrors.email }}</span>
          </p>
        </div>

        <!-- Campo Contraseña -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between">
            <label
              class="block font-label-caps text-label-caps text-outline uppercase tracking-wider"
              for="password"
            >
              Contraseña
            </label>
            <NuxtLink
              to="/recuperar-clave"
              class="font-body-sm text-[12px] text-primary/80 hover:text-primary transition-colors underline decoration-outline-variant/50 underline-offset-4"
            >
              ¿Olvidaste tu contraseña?
            </NuxtLink>
          </div>
          <div class="relative">
            <input
              id="password"
              :type="showPassword ? 'text' : 'password'"
              name="password"
              v-model="loginValues.password"
              @blur="validateLoginField('password')"
              placeholder="••••••••••••"
              :disabled="authStore.isLoading"
              class="w-full bg-surface-container-lowest border rounded px-4 py-3 pr-11 text-body-md font-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200"
              :class="[
                loginErrors.password
                  ? 'border-error focus:border-error focus:ring-error'
                  : 'border-outline-variant/35',
              ]"
            />
            <button
              type="button"
              @click="showPassword = !showPassword"
              class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
              tabindex="-1"
            >
              <span class="material-symbols-outlined text-lg">
                {{ showPassword ? 'visibility_off' : 'visibility' }}
              </span>
            </button>
          </div>
          <p v-if="loginErrors.password" class="text-[11px] text-error flex items-center gap-1 pt-0.5">
            <span>&bull;</span>
            <span>{{ loginErrors.password }}</span>
          </p>
        </div>

        <!-- Botón Principal Dorado Altabruma -->
        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="w-full bg-primary text-on-primary font-label-caps text-label-caps uppercase py-3.5 px-6 rounded font-semibold hover:bg-primary-hover transition-all duration-200 shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:cursor-not-allowed select-none"
        >
          <span>{{ authStore.isLoading ? 'Verificando...' : 'Acceder a mi cuenta' }}</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </form>

      <!-- FORMULARIO 2: CREAR CUENTA DE MIEMBRO -->
      <form
        v-else
        class="space-y-4"
        @submit="onRegisterSubmit"
        novalidate
      >
        <!-- Nombre -->
        <div class="space-y-1">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="reg-name">
            Nombre Completo
          </label>
          <input
            id="reg-name"
            type="text"
            v-model="registerValues.name"
            placeholder="Santiago De La Cruz"
            :disabled="authStore.isLoading"
            class="w-full bg-surface-container-lowest border rounded px-4 py-2.5 text-body-md font-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200 border-outline-variant/35"
          />
          <p v-if="registerErrors.name" class="text-[11px] text-error pt-0.5">&bull; {{ registerErrors.name }}</p>
        </div>

        <!-- Correo Electrónico -->
        <div class="space-y-1">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="reg-email">
            Correo Electrónico
          </label>
          <input
            id="reg-email"
            type="email"
            v-model="registerValues.email"
            placeholder="nombre@ejemplo.com"
            :disabled="authStore.isLoading"
            class="w-full bg-surface-container-lowest border rounded px-4 py-2.5 text-body-md font-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200 border-outline-variant/35"
          />
          <p v-if="registerErrors.email" class="text-[11px] text-error pt-0.5">&bull; {{ registerErrors.email }}</p>
        </div>

        <!-- Teléfono (opcional) -->
        <div class="space-y-1">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="reg-phone">
            Teléfono Móvil (Opcional)
          </label>
          <input
            id="reg-phone"
            type="tel"
            v-model="registerValues.phone"
            placeholder="5512345678"
            :disabled="authStore.isLoading"
            class="w-full bg-surface-container-lowest border rounded px-4 py-2.5 text-body-md font-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200 border-outline-variant/35"
          />
        </div>

        <!-- Contraseña -->
        <div class="space-y-1">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="reg-password">
            Contraseña
          </label>
          <input
            id="reg-password"
            type="password"
            v-model="registerValues.password"
            placeholder="Mínimo 8 caracteres"
            :disabled="authStore.isLoading"
            class="w-full bg-surface-container-lowest border rounded px-4 py-2.5 text-body-md font-body-md text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-colors duration-200 border-outline-variant/35"
          />
          <p v-if="registerErrors.password" class="text-[11px] text-error pt-0.5">&bull; {{ registerErrors.password }}</p>
        </div>

        <!-- Botón Registrar -->
        <button
          type="submit"
          :disabled="authStore.isLoading"
          class="w-full bg-primary text-on-primary font-label-caps text-label-caps uppercase py-3.5 px-6 rounded font-semibold hover:bg-primary-hover transition-all duration-200 shadow-sm active:scale-[0.99] flex items-center justify-center gap-2 mt-2 disabled:opacity-50 select-none"
        >
          <span>{{ authStore.isLoading ? 'Creando membresía...' : 'Completar Registro' }}</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </form>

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
import { z } from 'zod'
import AltabrumaLogo from '~/components/ui/AltabrumaLogo.vue'
import { useAuthStore } from '~/stores/auth'

const router = useRouter()
const route = useRoute()
const authStore = useAuthStore()

const activeTab = ref<'login' | 'register'>('login')
const showPassword = ref(false)
const generalError = ref<string | null>(null)
const successMessage = ref<string | null>(null)

// ---------------- LOGIN STATE & VALIDATION ----------------
const loginValues = reactive({
  email: '',
  password: '',
})

const loginErrors = reactive<Record<string, string>>({})

const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'El correo electrónico es requerido.')
    .email('Ingresa un correo electrónico válido (ej. tu@correo.com).')
    .trim(),
  password: z
    .string()
    .min(8, 'La contraseña debe contener al menos 8 caracteres.'),
})

function validateLoginField(field: 'email' | 'password') {
  const result = loginSchema.safeParse(loginValues)
  if (!result.success) {
    const issue = result.error.issues.find((i) => i.path[0] === field)
    loginErrors[field] = issue ? issue.message : ''
  } else {
    loginErrors[field] = ''
  }
}

async function onLoginSubmit(e: Event) {
  e.preventDefault()
  generalError.value = null
  successMessage.value = null
  loginErrors.email = ''
  loginErrors.password = ''

  const validation = loginSchema.safeParse(loginValues)
  if (!validation.success) {
    for (const issue of validation.error.issues) {
      const field = issue.path[0] as string
      if (!loginErrors[field]) {
        loginErrors[field] = issue.message
      }
    }
    return
  }

  try {
    const response = await authStore.login({
      email: loginValues.email,
      password: loginValues.password,
    })

    successMessage.value = response.message || 'Sesión iniciada correctamente.'
    const redirectPath = (route.query.redirect as string) || '/'
    setTimeout(() => {
      router.push(redirectPath)
    }, 500)
  } catch (err: any) {
    handleApiError(err, loginErrors)
  }
}

// ---------------- REGISTER STATE & VALIDATION ----------------
const registerValues = reactive({
  name: '',
  email: '',
  phone: '',
  password: '',
})

const registerErrors = reactive<Record<string, string>>({})

const registerSchema = z.object({
  name: z.string().min(2, 'El nombre debe tener al menos 2 caracteres.'),
  email: z.string().email('Ingresa un correo electrónico válido.'),
  phone: z.string().optional(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres.'),
})

async function onRegisterSubmit(e: Event) {
  e.preventDefault()
  generalError.value = null
  successMessage.value = null
  Object.keys(registerErrors).forEach((k) => delete registerErrors[k])

  const validation = registerSchema.safeParse(registerValues)
  if (!validation.success) {
    for (const issue of validation.error.issues) {
      const field = issue.path[0] as string
      if (!registerErrors[field]) {
        registerErrors[field] = issue.message
      }
    }
    return
  }

  try {
    const response = await authStore.register({
      name: registerValues.name,
      email: registerValues.email,
      phone: registerValues.phone || undefined,
      password: registerValues.password,
    })

    successMessage.value = response.message || 'Cuenta creada exitosamente.'
    setTimeout(() => {
      router.push('/')
    }, 600)
  } catch (err: any) {
    handleApiError(err, registerErrors)
  }
}

// Helper para alternar pestaña
function switchTab(tab: 'login' | 'register') {
  activeTab.value = tab
  generalError.value = null
  successMessage.value = null
}

// Mapeo unificado de errores HTTP de Laravel API
function handleApiError(err: any, fieldErrorsTarget: Record<string, string>) {
  const status = err.response?.status || err.statusCode

  if (status === 422 && err.data?.errors) {
    for (const [field, messages] of Object.entries(err.data.errors)) {
      if (Array.isArray(messages) && messages.length > 0) {
        fieldErrorsTarget[field] = messages[0] as string
      }
    }
    if (err.data?.message && !fieldErrorsTarget.email && !fieldErrorsTarget.password) {
      generalError.value = err.data.message
    }
  } else if (status === 403) {
    generalError.value =
      err.data?.message || 'Tu cuenta está inactiva. Comunícate con atención a clientes.'
  } else if (status === 401) {
    generalError.value =
      err.data?.message || 'Las credenciales proporcionadas son incorrectas.'
  } else if (!err.response && !err.status && !err.statusCode) {
    generalError.value =
      'No se pudo conectar con el servidor de Altabruma. Asegúrate de que el backend esté en ejecución.'
  } else {
    generalError.value =
      err.data?.message || 'Ocurrió un error inesperado al procesar la solicitud.'
  }
}
</script>
