<template>
  <div
    class="min-h-screen bg-background text-on-surface font-jakarta antialiased flex flex-col relative overflow-x-clip selection:bg-primary selection:text-on-primary"
  >
    <!-- Interactive Subtle Hot Coffee Steam Canvas (60 FPS) -->
    <CoffeeSteamCanvas />

    <!-- Micro-barra Superior de Anuncio -->
    <div
      class="bg-surface-container-lowest/95 border-b border-outline-variant/15 text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-silver-muted py-2 px-4 text-center z-50 relative"
    >
      <span class="text-primary font-medium">Tostado Bajo Demanda</span>
      <span class="mx-2 text-outline-variant">&bull;</span>
      <span>Envío gratis a todo México desde $999 MXN</span>
    </div>

    <!-- Header Editorial Centrado (Propuesta A) -->
    <header
      class="sticky top-0 z-40 transition-all duration-300 border-b"
      :class="
        isScrolled
          ? 'bg-surface/95 backdrop-blur-md border-outline-variant/25 shadow-xl shadow-black/25'
          : 'bg-surface/65 backdrop-blur-sm border-outline-variant/15'
      "
    >
      <div
        class="max-w-7xl mx-auto px-5 sm:px-8 lg:px-12 grid grid-cols-3 items-center transition-all duration-300"
        :class="isScrolled ? 'h-[72px]' : 'h-[100px]'"
      >
        <!-- Columna Izquierda: Navegación Editorial (Desktop) / Botón Menú (Móvil) -->
        <div class="flex items-center justify-start">
          <!-- Botón menú móvil (< lg) -->
          <button
            type="button"
            class="lg:hidden inline-flex items-center justify-center w-10 h-10 -ml-2 rounded-full text-silver hover:text-primary hover:bg-surface-container-high/60 transition-colors focus:outline-none"
            :aria-expanded="isMobileMenuOpen"
            aria-label="Abrir menú de navegación"
            @click="isMobileMenuOpen = !isMobileMenuOpen"
          >
            <span class="material-symbols-outlined text-xl">
              {{ isMobileMenuOpen ? 'close' : 'menu' }}
            </span>
          </button>

          <!-- Enlaces Desktop -->
          <nav
            class="hidden lg:flex items-center gap-8 font-label-caps text-[11px] uppercase tracking-[0.16em] text-silver-muted"
            aria-label="Navegación principal"
          >
            <NuxtLink
              v-for="link in leftNavLinks"
              :key="link.to"
              :to="link.to"
              class="relative py-1 hover:text-on-surface transition-colors duration-200 after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-px after:w-0 after:bg-primary after:transition-all after:duration-300 hover:after:w-full"
            >
              {{ link.label }}
            </NuxtLink>
          </nav>
        </div>

        <!-- Columna Central: Logotipo Oficial Transparente como Protagonista -->
        <div class="flex items-center justify-center">
          <NuxtLink
            to="/"
            class="inline-flex items-center justify-center group focus:outline-none"
            aria-label="ALTABRUMA Inicio"
            @click="isMobileMenuOpen = false"
          >
            <img
              src="/images/altabruma-logo.png"
              alt="ALTABRUMA"
              width="768"
              height="546"
              class="w-auto object-contain transition-all duration-300 group-hover:opacity-90"
              :class="isScrolled ? 'h-11 sm:h-12' : 'h-14 sm:h-[70px]'"
            />
          </NuxtLink>
        </div>

        <!-- Columna Derecha: Suscripción + Bolsa + Acceso de Cuenta -->
        <div class="flex items-center justify-end gap-3 sm:gap-4">
          <!-- Enlace Suscripción (Desktop) -->
          <NuxtLink
            :to="authStore.isAuthenticated ? '/mi-cuenta?tab=suscripciones' : '/#suscripcion'"
            class="hidden xl:inline-flex items-center gap-2 font-label-caps text-[11px] uppercase tracking-[0.16em] text-silver-muted hover:text-on-surface transition-colors duration-200"
          >
            <span>Suscripción</span>
            <span
              class="text-[9px] px-1.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/35 font-semibold tracking-wider"
            >
              -10%
            </span>
          </NuxtLink>

          <!-- Separador vertical hairline -->
          <div class="hidden xl:block h-4 w-px bg-outline-variant/30" />

          <!-- Botón Bolsa de Compras -->
          <button
            type="button"
            class="relative inline-flex items-center gap-2 px-3 py-2 rounded-full border border-outline-variant/30 bg-surface-container-low/80 hover:border-primary/50 hover:bg-surface-container-high/80 text-silver hover:text-on-surface transition-all duration-200"
            aria-label="Abrir bolsa de compras"
            @click="cartStore.openDrawer()"
          >
            <span class="material-symbols-outlined text-[17px] text-primary">shopping_bag</span>
            <span class="hidden sm:inline font-label-caps text-[10px] uppercase tracking-[0.14em]">
              Bolsa
            </span>
            <span
              class="min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-on-primary font-label-numeric text-[10px] font-bold flex items-center justify-center"
            >
              {{ cartStore.itemsCount }}
            </span>
          </button>

          <!-- Cuando el usuario está autenticado: Menú de cuenta estilizado de una línea -->
          <UserAccountMenu v-if="authStore.isAuthenticated && authStore.user" />

          <!-- Cuando es invitado: Botón Ingresar refinado -->
          <NuxtLink
            v-else
            to="/login"
            class="inline-flex items-center gap-1.5 font-label-caps text-[10.5px] uppercase tracking-[0.16em] py-2 px-3.5 sm:px-4 rounded-full border border-primary/50 text-primary hover:bg-primary hover:text-on-primary transition-all duration-200 font-semibold"
          >
            <span class="material-symbols-outlined text-[15px]">person</span>
            <span class="hidden sm:inline">Ingresar</span>
          </NuxtLink>
        </div>
      </div>

      <!-- Menú Desplegable Móvil (< lg) -->
      <Transition
        enter-active-class="transition duration-200 ease-out"
        enter-from-class="opacity-0 -translate-y-2"
        enter-to-class="opacity-100 translate-y-0"
        leave-active-class="transition duration-150 ease-in"
        leave-from-class="opacity-100 translate-y-0"
        leave-to-class="opacity-0 -translate-y-2"
      >
        <nav
          v-if="isMobileMenuOpen"
          class="lg:hidden border-t border-outline-variant/20 bg-surface-container-low/95 backdrop-blur-md px-6 py-5 space-y-3"
          aria-label="Navegación móvil"
        >
          <NuxtLink
            v-for="link in leftNavLinks"
            :key="`mob-${link.to}`"
            :to="link.to"
            class="block py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
            @click="isMobileMenuOpen = false"
          >
            {{ link.label }}
          </NuxtLink>
          <NuxtLink
            :to="authStore.isAuthenticated ? '/mi-cuenta?tab=suscripciones' : '/#suscripcion'"
            class="flex items-center justify-between py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
            @click="isMobileMenuOpen = false"
          >
            <span>Suscripción</span>
            <span class="text-[9px] px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/35 font-semibold">
              -10%
            </span>
          </NuxtLink>
          <div v-if="authStore.isAuthenticated" class="pt-3 mt-2 border-t border-outline-variant/20 space-y-1">
            <NuxtLink
              v-if="authStore.isAdmin"
              to="/admin/pedidos"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-primary hover:text-primary-light transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">admin_panel_settings</span>
              <span>Panel Admin &middot; Pedidos</span>
            </NuxtLink>
            <NuxtLink
              v-if="authStore.isAdmin"
              to="/admin/clientes"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-primary hover:text-primary-light transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">group</span>
              <span>Panel Admin &middot; Clientes</span>
            </NuxtLink>
            <NuxtLink
              to="/mi-cuenta?tab=perfil"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">person</span>
              <span>Mi Perfil</span>
            </NuxtLink>
            <NuxtLink
              to="/mi-cuenta?tab=pedidos"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">receipt_long</span>
              <span>Mis Pedidos</span>
            </NuxtLink>
            <NuxtLink
              to="/mi-cuenta?tab=suscripciones"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">autorenew</span>
              <span>Suscripciones</span>
            </NuxtLink>
            <NuxtLink
              to="/mi-cuenta?tab=direcciones"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">location_on</span>
              <span>Direcciones</span>
            </NuxtLink>
            <NuxtLink
              to="/mi-cuenta?tab=tarjetas"
              class="flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver hover:text-primary transition-colors"
              @click="isMobileMenuOpen = false"
            >
              <span class="material-symbols-outlined text-base text-primary">credit_card</span>
              <span>Tarjetas</span>
            </NuxtLink>
            <button
              type="button"
              class="w-full flex items-center gap-2.5 py-2 font-label-caps text-xs uppercase tracking-[0.18em] text-silver-muted hover:text-error transition-colors text-left"
              @click="isMobileMenuOpen = false; authStore.logout()"
            >
              <span class="material-symbols-outlined text-base">logout</span>
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </nav>
      </Transition>
    </header>

    <!-- Main Page Content -->
    <main class="flex-1 relative z-10">
      <slot />
    </main>

    <!-- Pie de Página Editorial -->
    <footer class="w-full border-t border-outline-variant/15 bg-surface-container-lowest py-8 px-6 md:px-12 mt-20 relative z-10">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
        <div class="space-y-1">
          <p class="font-headline-md text-base text-silver uppercase tracking-wider">ALTABRUMA</p>
          <p class="font-body-sm text-[12px] text-outline">
            &copy; {{ new Date().getFullYear() }} ALTABRUMA &bull; Café de Estricta Altura. Cosecha Sostenible &amp; Micro-lotes de Especialidad.
          </p>
        </div>
        <div class="flex items-center gap-6 font-label-caps text-[10px] tracking-wider uppercase text-outline">
          <NuxtLink class="hover:text-primary transition-colors duration-150" to="/tienda">Tienda</NuxtLink>
          <span class="text-outline-variant">&bull;</span>
          <a class="hover:text-primary transition-colors duration-150" href="#">Privacidad &amp; Términos</a>
          <span class="text-outline-variant">&bull;</span>
          <a class="hover:text-primary transition-colors duration-150" href="#">Contacto</a>
        </div>
      </div>
    </footer>

    <!-- Cart Drawer Lateral -->
    <CartDrawer />
  </div>
</template>

<script setup lang="ts">
import CartDrawer from '~/components/cart/CartDrawer.vue'
import UserAccountMenu from '~/components/layout/UserAccountMenu.vue'
import CoffeeSteamCanvas from '~/components/ui/CoffeeSteamCanvas.vue'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'

const authStore = useAuthStore()
const cartStore = useCartStore()

const isScrolled = ref(false)
const isMobileMenuOpen = ref(false)

const leftNavLinks = [
  { label: 'Inicio', to: '/' },
  { label: 'Tienda', to: '/tienda' },
  { label: 'Origen', to: '/#origen' },
]

function handleScroll() {
  isScrolled.value = window.scrollY > 24
}

onMounted(() => {
  handleScroll()
  window.addEventListener('scroll', handleScroll, { passive: true })
})

onUnmounted(() => {
  window.removeEventListener('scroll', handleScroll)
})
</script>
