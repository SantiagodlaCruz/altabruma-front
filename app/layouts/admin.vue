<template>
  <div
    class="min-h-screen bg-background text-on-surface font-jakarta antialiased flex flex-col lg:flex-row selection:bg-primary selection:text-on-primary"
  >
    <!-- Barra superior móvil (< lg) -->
    <header
      class="lg:hidden sticky top-0 z-40 h-16 px-4 bg-surface/95 backdrop-blur-md border-b border-outline-variant/20 flex items-center justify-between gap-3"
    >
      <button
        type="button"
        class="inline-flex items-center justify-center w-9 h-9 -ml-1 rounded-lg text-silver hover:text-primary hover:bg-surface-container-high/60 transition-colors focus:outline-none"
        :aria-expanded="isMobileSidebarOpen"
        aria-label="Abrir menú de administración"
        @click="isMobileSidebarOpen = !isMobileSidebarOpen"
      >
        <span class="material-symbols-outlined text-xl">
          {{ isMobileSidebarOpen ? 'close' : 'menu' }}
        </span>
      </button>

      <NuxtLink
        to="/admin/finanzas"
        class="inline-flex items-center justify-center focus:outline-none"
        aria-label="ALTABRUMA Admin"
        @click="isMobileSidebarOpen = false"
      >
        <img
          src="/images/altabruma-logo.png"
          alt="ALTABRUMA"
          width="804"
          height="569"
          class="h-10 w-auto object-contain"
        />
      </NuxtLink>

      <UserAvatar
        :src="authStore.user?.avatar_url"
        :name="authStore.user?.name"
        size="sm"
      />
    </header>

    <!-- Backdrop móvil -->
    <div
      v-if="isMobileSidebarOpen"
      class="lg:hidden fixed inset-0 z-40 bg-black/65 backdrop-blur-xs"
      @click="isMobileSidebarOpen = false"
    />

    <!-- Sidebar fija (desktop) / drawer (móvil) -->
    <aside
      class="fixed inset-y-0 left-0 z-50 w-64 bg-surface-container-lowest border-r border-outline-variant/20 flex flex-col transform transition-transform duration-200 lg:sticky lg:top-0 lg:translate-x-0 lg:h-screen lg:w-64 shrink-0"
      :class="isMobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'"
    >
      <!-- Marca / Cabecera sidebar -->
      <div class="relative px-5 py-5 border-b border-outline-variant/15 flex flex-col items-center justify-center gap-2.5 shrink-0">
        <NuxtLink
          to="/admin/finanzas"
          class="flex flex-col items-center gap-2.5 group focus:outline-none"
          @click="isMobileSidebarOpen = false"
        >
          <img
            src="/images/altabruma-logo.png"
            alt="ALTABRUMA"
            width="804"
            height="569"
            class="h-14 w-auto object-contain transition-opacity group-hover:opacity-90"
          />
          <span
            class="font-label-caps text-[9.5px] uppercase tracking-[0.18em] px-2.5 py-0.5 rounded-full bg-primary/12 text-primary border border-primary/25 font-semibold whitespace-nowrap"
          >
            {{ authStore.isSuperAdmin ? 'Super Admin' : 'Panel Admin' }}
          </span>
        </NuxtLink>

        <button
          type="button"
          class="lg:hidden absolute right-3 top-3 inline-flex items-center justify-center w-8 h-8 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-high/60 transition-colors"
          aria-label="Cerrar menú"
          @click="isMobileSidebarOpen = false"
        >
          <span class="material-symbols-outlined text-lg">close</span>
        </button>
      </div>

      <!-- Navegación agrupada -->
      <nav
        class="flex-1 overflow-y-auto px-3 py-5 space-y-6"
        aria-label="Menú del panel de administración"
      >
        <div v-for="group in navGroups" :key="group.title">
          <p class="text-[10px] font-label-caps uppercase tracking-[0.16em] text-outline px-3 mb-2">
            {{ group.title }}
          </p>
          <ul class="space-y-1">
            <li v-for="item in group.items" :key="item.to">
              <NuxtLink
                :to="item.to"
                class="flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] transition-colors border"
                :class="
                  item.isActive()
                    ? 'bg-primary/12 text-primary border-primary/25 font-medium'
                    : 'text-silver-muted hover:text-on-surface hover:bg-surface-container-high/55 border-transparent'
                "
              >
                <span
                  class="material-symbols-outlined text-[18px] shrink-0"
                  :class="item.isActive() ? 'text-primary' : 'text-outline'"
                >
                  {{ item.icon }}
                </span>
                <span class="truncate">{{ item.label }}</span>
              </NuxtLink>
            </li>
          </ul>
        </div>
      </nav>

      <!-- Pie de sidebar -->
      <div class="p-3 border-t border-outline-variant/15 space-y-2.5 shrink-0">
        <NuxtLink
          to="/"
          class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs text-silver-muted hover:text-on-surface hover:bg-surface-container-high/55 transition-colors"
        >
          <span class="flex items-center gap-2.5 min-w-0">
            <span class="material-symbols-outlined text-[17px] text-outline">storefront</span>
            <span class="truncate">Ir a la tienda</span>
          </span>
          <span class="material-symbols-outlined text-sm text-outline shrink-0">arrow_outward</span>
        </NuxtLink>

        <div class="flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg bg-surface-container-low/80 border border-outline-variant/20">
          <div class="flex items-center gap-2.5 min-w-0">
            <UserAvatar
              :src="authStore.user?.avatar_url"
              :name="authStore.user?.name"
              size="sm"
            />
            <div class="min-w-0">
              <p class="text-xs font-medium text-on-surface truncate">
                {{ authStore.user?.name || 'Administrador' }}
              </p>
              <p class="text-[10.5px] text-silver-muted truncate">
                {{ authStore.user?.email || '' }}
              </p>
            </div>
          </div>

          <button
            type="button"
            class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-outline hover:text-error hover:bg-error-container/25 transition-colors shrink-0"
            title="Cerrar sesión"
            aria-label="Cerrar sesión"
            @click="handleLogout"
          >
            <span class="material-symbols-outlined text-[18px]">logout</span>
          </button>
        </div>
      </div>
    </aside>

    <!-- Contenido principal -->
    <main class="flex-1 min-w-0">
      <slot />
    </main>
  </div>
</template>

<script setup lang="ts">
import UserAvatar from '~/components/ui/UserAvatar.vue'
import { useAuthStore } from '~/stores/auth'

const route = useRoute()
const authStore = useAuthStore()

const isMobileSidebarOpen = ref(false)

watch(
  () => route.fullPath,
  () => {
    isMobileSidebarOpen.value = false
  }
)

function isPathActive(targetPath: string): boolean {
  return route.path === targetPath || route.path.startsWith(`${targetPath}/`)
}

function isFinanceTabActive(tab: string): boolean {
  if (route.path !== '/admin/finanzas') return false
  const currentTab = typeof route.query.tab === 'string' && route.query.tab ? route.query.tab : 'resumen'
  return currentTab === tab
}

const navGroups = [
  {
    title: 'Operación',
    items: [
      { label: 'Pedidos', icon: 'receipt_long', to: '/admin/pedidos', isActive: () => isPathActive('/admin/pedidos') },
      { label: 'Envíos', icon: 'local_shipping', to: '/admin/envios', isActive: () => isPathActive('/admin/envios') },
      { label: 'Clientes', icon: 'group', to: '/admin/clientes', isActive: () => isPathActive('/admin/clientes') },
      { label: 'Inventario', icon: 'inventory_2', to: '/admin/inventario', isActive: () => isPathActive('/admin/inventario') },
      { label: 'Equipo Interno', icon: 'home_repair_service', to: '/admin/equipo', isActive: () => isPathActive('/admin/equipo') },
    ],
  },
  {
    title: 'Finanzas',
    items: [
      { label: 'Resumen', icon: 'dashboard', to: '/admin/finanzas', isActive: () => isFinanceTabActive('resumen') },
      { label: 'Ventas en Línea', icon: 'storefront', to: '/admin/finanzas?tab=online', isActive: () => isFinanceTabActive('online') },
      { label: 'Ventas Directas', icon: 'point_of_sale', to: '/admin/finanzas?tab=ventas', isActive: () => isFinanceTabActive('ventas') },
      { label: 'Gastos', icon: 'payments', to: '/admin/finanzas?tab=gastos', isActive: () => isFinanceTabActive('gastos') },
      { label: 'Cierres de Caja', icon: 'receipt', to: '/admin/finanzas?tab=cortes', isActive: () => isFinanceTabActive('cortes') },
      { label: 'Costos y Tarifas', icon: 'price_change', to: '/admin/finanzas?tab=tarifas', isActive: () => isFinanceTabActive('tarifas') },
    ],
  },
]

async function handleLogout() {
  isMobileSidebarOpen.value = false
  await authStore.logout()
  await navigateTo('/login')
}
</script>
