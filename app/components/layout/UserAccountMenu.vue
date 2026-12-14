<template>
  <div ref="menuContainerRef" class="relative">
    <!-- Pill compacta de una sola línea en header -->
    <button
      type="button"
      class="inline-flex items-center gap-2 pl-1.5 pr-2.5 sm:pr-3 py-1.5 rounded-full border transition-all duration-200 whitespace-nowrap shrink-0 focus:outline-none"
      :class="
        isOpen
          ? 'border-primary bg-surface-container-high text-on-surface shadow-sm'
          : 'border-outline-variant/35 bg-surface-container-low/85 hover:border-primary/55 hover:bg-surface-container-high/80 text-silver hover:text-on-surface'
      "
      :aria-expanded="isOpen"
      aria-haspopup="menu"
      aria-label="Menú de cuenta de usuario"
      @click="isOpen = !isOpen"
    >
      <span
        class="w-7 h-7 rounded-full bg-gradient-to-b from-brand-gold to-brand-gold-dark text-on-primary font-label-caps text-[10px] font-bold flex items-center justify-center shrink-0 shadow-sm"
      >
        {{ userInitials }}
      </span>
      <span class="hidden sm:inline font-body-sm text-xs font-medium text-on-surface max-w-[110px] truncate">
        {{ firstName }}
      </span>
      <span
        class="material-symbols-outlined text-[16px] text-silver-muted transition-transform duration-200"
        :class="isOpen ? 'rotate-180 text-primary' : ''"
      >
        expand_more
      </span>
    </button>

    <!-- Dropdown Editorial de Cuenta -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="opacity-0 translate-y-1.5 scale-95"
      enter-to-class="opacity-100 translate-y-0 scale-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="opacity-100 translate-y-0 scale-100"
      leave-to-class="opacity-0 translate-y-1 scale-95"
    >
      <div
        v-if="isOpen"
        role="menu"
        class="absolute right-0 mt-2.5 w-72 rounded-xl bg-surface-container-low border border-outline-variant/40 shadow-2xl shadow-black/75 overflow-hidden z-50"
      >
        <!-- Línea superior decorativa dorada -->
        <div class="h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

        <!-- Cabecera del Usuario -->
        <div class="p-4 border-b border-outline-variant/20 flex items-center gap-3">
          <div
            class="w-10 h-10 rounded-full bg-gradient-to-b from-brand-gold to-brand-gold-dark text-on-primary font-label-caps text-xs font-bold flex items-center justify-center shrink-0"
          >
            {{ userInitials }}
          </div>
          <div class="min-w-0 flex-1 space-y-0.5">
            <p class="text-xs font-semibold text-on-surface truncate">
              {{ authStore.user?.name }}
            </p>
            <p class="text-[11px] text-silver-muted truncate">
              {{ authStore.user?.email }}
            </p>
            <span
              class="inline-block font-label-caps text-[9px] uppercase tracking-[0.14em] px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/30 font-semibold"
            >
              {{ roleLabel }}
            </span>
          </div>
        </div>

        <!-- Acceso Exclusivo Panel Admin -->
        <div v-if="authStore.isAdmin" class="p-2 pb-1.5 border-b border-outline-variant/20 bg-primary/10 space-y-0.5">
          <NuxtLink
            to="/admin/pedidos"
            role="menuitem"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-primary hover:bg-primary/15 transition-colors group"
            @click="isOpen = false"
          >
            <span class="material-symbols-outlined text-[18px] text-primary">admin_panel_settings</span>
            <span class="flex-1 font-semibold uppercase tracking-wider text-[11px]">Panel Admin &middot; Pedidos</span>
            <span class="material-symbols-outlined text-[15px] text-primary">chevron_right</span>
          </NuxtLink>
          <NuxtLink
            to="/admin/clientes"
            role="menuitem"
            class="flex items-center gap-3 px-3 py-2 rounded-lg text-xs text-primary hover:bg-primary/15 transition-colors group"
            @click="isOpen = false"
          >
            <span class="material-symbols-outlined text-[18px] text-primary">group</span>
            <span class="flex-1 font-semibold uppercase tracking-wider text-[11px]">Panel Admin &middot; Clientes</span>
            <span class="material-symbols-outlined text-[15px] text-primary">chevron_right</span>
          </NuxtLink>
        </div>

        <!-- Enlaces de Cuenta -->
        <div class="p-2 space-y-0.5">
          <NuxtLink
            v-for="item in menuItems"
            :key="item.to"
            :to="item.to"
            role="menuitem"
            class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs text-silver hover:text-on-surface hover:bg-surface-container-high/80 transition-colors group"
            @click="isOpen = false"
          >
            <span class="material-symbols-outlined text-[18px] text-outline group-hover:text-primary transition-colors">
              {{ item.icon }}
            </span>
            <span class="flex-1 font-medium">{{ item.label }}</span>
            <span class="material-symbols-outlined text-[15px] text-outline-variant group-hover:text-primary transition-colors">
              chevron_right
            </span>
          </NuxtLink>
        </div>

        <!-- Cerrar Sesión -->
        <div class="p-2 border-t border-outline-variant/20 bg-surface-container-lowest/40">
          <button
            type="button"
            role="menuitem"
            :disabled="authStore.isLoading"
            class="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs text-silver-muted hover:text-error hover:bg-error-container/20 transition-colors"
            @click="handleLogout"
          >
            <span class="material-symbols-outlined text-[18px]">logout</span>
            <span class="font-medium">Cerrar Sesión</span>
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const route = useRoute()

const isOpen = ref(false)
const menuContainerRef = ref<HTMLElement | null>(null)

const menuItems = [
  { label: 'Mi Perfil', icon: 'person', to: '/mi-cuenta?tab=perfil' },
  { label: 'Mis Pedidos', icon: 'receipt_long', to: '/mi-cuenta?tab=pedidos' },
  { label: 'Suscripciones', icon: 'autorenew', to: '/mi-cuenta?tab=suscripciones' },
  { label: 'Direcciones', icon: 'location_on', to: '/mi-cuenta?tab=direcciones' },
  { label: 'Tarjetas Guardadas', icon: 'credit_card', to: '/mi-cuenta?tab=tarjetas' },
]

const firstName = computed(() => {
  const full = authStore.user?.name?.trim() || 'Miembro'
  return full.split(/\s+/)[0] || full
})

const userInitials = computed(() => {
  const parts = (authStore.user?.name?.trim() || 'AL').split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return (parts[0] ?? 'AL').slice(0, 2).toUpperCase()
  }
  const first = parts[0]?.[0] ?? 'A'
  const second = parts[1]?.[0] ?? 'L'
  return `${first}${second}`.toUpperCase()
})

const roleLabel = computed(() => {
  if (authStore.isSuperAdmin || authStore.isAdmin) return 'Administrador'
  if (authStore.roles.includes('wholesale')) return 'Socio Mayorista'
  return 'Cliente'
})

function handleDocumentClick(event: MouseEvent) {
  if (!isOpen.value || !menuContainerRef.value) return
  if (!menuContainerRef.value.contains(event.target as Node)) {
    isOpen.value = false
  }
}

function handleEscapeKey(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    isOpen.value = false
  }
}

async function handleLogout() {
  isOpen.value = false
  await authStore.logout()
}

watch(
  () => route.fullPath,
  () => {
    isOpen.value = false
  }
)

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
  document.addEventListener('keydown', handleEscapeKey)
})

onUnmounted(() => {
  document.removeEventListener('click', handleDocumentClick)
  document.removeEventListener('keydown', handleEscapeKey)
})
</script>
