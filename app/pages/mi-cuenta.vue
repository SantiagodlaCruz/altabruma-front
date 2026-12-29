<template>
  <div class="max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-16 space-y-10">
    <!-- Verificando sesión -->
    <div v-if="isCheckingAuth" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando tu cuenta...
    </div>

    <template v-else-if="authStore.isAuthenticated && authStore.user">
      <!-- Cabecera Editorial de Cuenta -->
      <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-outline-variant/20 pb-7">
        <div class="space-y-2">
          <span class="font-label-caps text-[10.5px] uppercase tracking-[0.22em] text-primary block">
            Portal de Miembro &bull; {{ roleLabel }}
          </span>
          <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
            Mi Cuenta
          </h1>
          <p class="text-xs text-silver-muted">
            Administra tu perfil, pedidos, direcciones de envío y tarjetas guardadas.
          </p>
        </div>

        <NuxtLink to="/tienda" class="theme-btn-secondary px-6 py-3 shrink-0 hover:border-primary/60 hover:text-primary">
          <span>Explorar Tienda</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </NuxtLink>
      </div>

      <!-- Banner de verificación de correo pendiente -->
      <div
        v-if="authStore.user.is_email_verified === false"
        class="rounded-xl border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors duration-300"
        :class="
          resendStatus === 'sent'
            ? 'border-emerald-500/45 bg-emerald-500/10'
            : resendStatus === 'error'
              ? 'border-error/45 bg-error-container/30'
              : 'border-primary/40 bg-primary/10'
        "
      >
        <div class="flex items-start gap-3">
          <span
            class="material-symbols-outlined text-xl shrink-0 mt-0.5"
            :class="
              resendStatus === 'sent'
                ? 'text-emerald-400'
                : resendStatus === 'error'
                  ? 'text-error'
                  : 'text-primary'
            "
          >
            {{
              resendStatus === 'sent'
                ? 'mark_email_read'
                : resendStatus === 'error'
                  ? 'error'
                  : 'mail_lock'
            }}
          </span>
          <div class="space-y-1">
            <p class="text-xs font-semibold text-on-surface">
              {{
                resendStatus === 'sent'
                  ? '¡Correo de confirmación enviado!'
                  : resendStatus === 'error'
                    ? 'No se pudo reenviar el correo'
                    : 'Confirma tu correo electrónico'
              }}
            </p>
            <p
              v-if="resendStatus === 'sent'"
              class="text-[11px] text-emerald-200/90 leading-relaxed"
            >
              Enviamos un nuevo enlace a <strong class="text-on-surface">{{ authStore.user.email }}</strong>. Revisa tu bandeja de entrada y también la carpeta de spam o promociones.
            </p>
            <p
              v-else-if="resendStatus === 'error'"
              class="text-[11px] text-error leading-relaxed"
            >
              {{ resendMessage }}
            </p>
            <p
              v-else
              class="text-[11px] text-silver-muted leading-relaxed"
            >
              Enviamos un enlace de confirmación a <strong class="text-on-surface">{{ authStore.user.email }}</strong>.
            </p>
            <button
              v-if="activeTab !== 'perfil'"
              type="button"
              class="text-[11px] text-primary/90 hover:text-primary underline decoration-primary/40 underline-offset-4 transition-colors"
              @click="switchTab('perfil')"
            >
              ¿Correo incorrecto? Corregir en Mi Perfil
            </button>
          </div>
        </div>
        <button
          type="button"
          :disabled="isResendingVerification || resendCooldown > 0"
          class="px-4 py-2.5 text-[11px] shrink-0 transition-all duration-200 disabled:cursor-not-allowed"
          :class="
            resendCooldown > 0 && resendStatus === 'sent'
              ? 'inline-flex items-center justify-center gap-2 rounded-lg border border-emerald-500/45 bg-emerald-500/20 text-emerald-200 font-label-caps uppercase tracking-wider font-semibold'
              : 'theme-btn-primary disabled:opacity-60'
          "
          @click="handleResendVerification"
        >
          <span
            class="material-symbols-outlined text-sm"
            :class="isResendingVerification ? 'animate-spin' : ''"
          >
            {{
              isResendingVerification
                ? 'progress_activity'
                : resendCooldown > 0 && resendStatus === 'sent'
                  ? 'check_circle'
                  : 'send'
            }}
          </span>
          <span class="font-numeric">
            {{
              isResendingVerification
                ? 'Enviando...'
                : resendCooldown > 0 && resendStatus === 'sent'
                  ? `Enviado (${resendCooldown}s)`
                  : 'Reenviar correo'
            }}
          </span>
        </button>
      </div>

      <!-- Barra Horizontal Móvil (< lg) -->
      <div class="lg:hidden flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <button
          v-for="tab in accountTabs"
          :key="`mob-${tab.id}`"
          type="button"
          class="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border font-label-caps text-[10px] uppercase tracking-[0.14em] whitespace-nowrap transition-all duration-200"
          :class="
            activeTab === tab.id
              ? 'bg-primary text-on-primary border-primary font-semibold'
              : 'bg-surface-container-low/80 text-silver-muted border-outline-variant/25'
          "
          @click="switchTab(tab.id)"
        >
          <span class="material-symbols-outlined text-[16px]">{{ tab.icon }}</span>
          <span>{{ tab.label }}</span>
        </button>
      </div>

      <!-- Layout Luxury 2 Columnas -->
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Sidebar Izquierdo -->
        <aside class="hidden lg:block lg:col-span-3 lg:sticky lg:top-28 space-y-5">
          <div class="theme-card p-6 space-y-6">
            <!-- Avatar e Identidad -->
            <div class="flex flex-col items-center text-center space-y-3 border-b border-outline-variant/20 pb-6">
              <div
                class="w-16 h-16 rounded-full bg-gradient-to-b from-brand-gold to-brand-gold-dark text-on-primary font-headline-md text-xl font-semibold flex items-center justify-center shadow-lg shadow-black/40"
              >
                {{ userInitials }}
              </div>
              <div class="space-y-1 min-w-0 w-full">
                <h2 class="font-headline-md text-lg text-on-surface font-normal truncate">
                  {{ authStore.user.name }}
                </h2>
                <p class="text-[11px] text-silver-muted truncate">
                  {{ authStore.user.email }}
                </p>
              </div>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-[0.16em] px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/35 font-semibold"
              >
                {{ roleLabel }}
              </span>
              <span
                v-if="authStore.user.is_email_verified === true"
                class="inline-flex items-center gap-1 text-[10px] text-primary/90 font-medium"
              >
                <span class="material-symbols-outlined text-[13px]">verified</span>
                <span>Correo confirmado</span>
              </span>
              <span
                v-else-if="authStore.user.is_email_verified === false"
                class="inline-flex items-center gap-1 text-[10px] text-silver-muted"
              >
                <span class="material-symbols-outlined text-[13px] text-primary">schedule</span>
                <span>Correo pendiente de confirmar</span>
              </span>
            </div>

            <!-- Navegación Vertical -->
            <nav class="space-y-1.5" aria-label="Secciones de mi cuenta">
              <button
                v-for="tab in accountTabs"
                :key="tab.id"
                type="button"
                class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs transition-all duration-150 text-left"
                :class="
                  activeTab === tab.id
                    ? 'bg-primary/15 text-primary border border-primary/35 font-semibold'
                    : 'text-silver hover:text-on-surface hover:bg-surface-container-high/70 border border-transparent'
                "
                @click="switchTab(tab.id)"
              >
                <span class="material-symbols-outlined text-[18px]">{{ tab.icon }}</span>
                <span class="flex-1">{{ tab.label }}</span>
              </button>
            </nav>

            <!-- Cerrar Sesión -->
            <div class="pt-4 border-t border-outline-variant/20">
              <button
                type="button"
                :disabled="authStore.isLoading"
                class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs text-silver-muted hover:text-error hover:bg-error-container/20 transition-colors"
                @click="authStore.logout"
              >
                <span class="material-symbols-outlined text-[18px]">logout</span>
                <span>Cerrar Sesión</span>
              </button>
            </div>
          </div>
        </aside>

        <!-- Contenido Activo -->
        <section class="lg:col-span-9 min-w-0">
          <AccountProfileSection v-if="activeTab === 'perfil'" />
          <AccountOrdersSection v-else-if="activeTab === 'pedidos'" />
          <AccountSubscriptionsSection v-else-if="activeTab === 'suscripciones'" />
          <AccountAddressesSection v-else-if="activeTab === 'direcciones'" />
          <AccountCardsSection v-else-if="activeTab === 'tarjetas'" />
        </section>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import AccountAddressesSection from '~/components/account/AccountAddressesSection.vue'
import AccountCardsSection from '~/components/account/AccountCardsSection.vue'
import AccountOrdersSection from '~/components/account/AccountOrdersSection.vue'
import AccountProfileSection from '~/components/account/AccountProfileSection.vue'
import AccountSubscriptionsSection from '~/components/account/AccountSubscriptionsSection.vue'
import { useAuthStore } from '~/stores/auth'

type AccountTabId = 'perfil' | 'pedidos' | 'suscripciones' | 'direcciones' | 'tarjetas'

useHead({
  title: 'Mi Cuenta · ALTABRUMA Café de Estricta Altura',
})

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()

const isCheckingAuth = ref(true)
const resendStatus = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
const resendMessage = ref<string | null>(null)
const resendCooldown = ref(0)
let cooldownTimer: ReturnType<typeof setInterval> | null = null

const isResendingVerification = computed(() => resendStatus.value === 'sending')

function startResendCooldown(seconds = 60) {
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
  }
  resendCooldown.value = seconds
  cooldownTimer = setInterval(() => {
    resendCooldown.value -= 1
    if (resendCooldown.value <= 0) {
      resendCooldown.value = 0
      if (cooldownTimer) {
        clearInterval(cooldownTimer)
        cooldownTimer = null
      }
      if (resendStatus.value === 'sent') {
        resendStatus.value = 'idle'
      }
    }
  }, 1000)
}

async function handleResendVerification() {
  if (isResendingVerification.value || resendCooldown.value > 0) return

  resendStatus.value = 'sending'
  resendMessage.value = null

  try {
    const response = await authStore.resendVerificationEmail()
    resendMessage.value = response.message
    if (response.already_verified) {
      await authStore.fetchUser()
      resendStatus.value = 'idle'
      return
    }
    resendStatus.value = 'sent'
    startResendCooldown(60)
  } catch (err: any) {
    const status = err?.response?.status ?? err?.statusCode ?? err?.status
    if (status === 429) {
      resendMessage.value = 'Has solicitado varios reenvíos seguidos. Espera un minuto antes de intentar de nuevo.'
    } else {
      resendMessage.value = err?.data?.message || 'No se pudo reenviar el correo de confirmación. Intenta de nuevo en unos minutos.'
    }
    resendStatus.value = 'error'
  }
}

onUnmounted(() => {
  if (cooldownTimer) {
    clearInterval(cooldownTimer)
    cooldownTimer = null
  }
})

const accountTabs: Array<{ id: AccountTabId; label: string; icon: string }> = [
  { id: 'perfil', label: 'Mi Perfil', icon: 'person' },
  { id: 'pedidos', label: 'Mis Pedidos', icon: 'receipt_long' },
  { id: 'suscripciones', label: 'Suscripciones', icon: 'autorenew' },
  { id: 'direcciones', label: 'Direcciones', icon: 'location_on' },
  { id: 'tarjetas', label: 'Tarjetas', icon: 'credit_card' },
]

function normalizeTab(raw: unknown): AccountTabId {
  const val = String(raw ?? '').toLowerCase()
  if (val === 'pedidos' || val === 'suscripciones' || val === 'direcciones' || val === 'tarjetas' || val === 'perfil') {
    return val
  }
  return 'perfil'
}

const activeTab = computed<AccountTabId>(() => normalizeTab(route.query.tab))

const userInitials = computed(() => {
  const parts = (authStore.user?.name?.trim() || 'AL').split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return (parts[0] ?? 'AL').slice(0, 2).toUpperCase()
  }
  return `${parts[0]?.[0] ?? 'A'}${parts[1]?.[0] ?? 'L'}`.toUpperCase()
})

const roleLabel = computed(() => {
  if (authStore.isSuperAdmin || authStore.isAdmin) return 'Administrador'
  if (authStore.roles.includes('wholesale')) return 'Socio Mayorista'
  return 'Cliente'
})

function switchTab(tab: AccountTabId) {
  void router.replace({
    query: { ...route.query, tab },
  })
}

onMounted(async () => {
  if (!authStore.token) {
    await navigateTo('/login?redirect=/mi-cuenta')
    return
  }

  if (!authStore.user) {
    await authStore.fetchUser()
  }

  if (!authStore.isAuthenticated) {
    await navigateTo('/login?redirect=/mi-cuenta')
    return
  }

  isCheckingAuth.value = false
})
</script>
