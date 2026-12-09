<template>
  <div class="min-h-screen bg-background text-on-surface font-jakarta antialiased flex flex-col relative overflow-hidden selection:bg-primary selection:text-on-primary">
    <!-- Interactive Subtle Hot Coffee Steam Canvas (60 FPS) -->
    <CoffeeSteamCanvas />

    <!-- Top Announcement Bar -->
    <div
      class="bg-surface-container-low border-b border-outline-variant/15 text-[11px] tracking-widest uppercase text-on-surface-variant py-2.5 px-4 text-center z-20 relative"
    >
      <span class="text-primary font-medium">Tostado Bajo Demanda</span> &bull; Envío
      gratis a todo México en pedidos a partir de $999 MXN
    </div>

    <!-- Sticky Navbar -->
    <header
      class="sticky top-0 z-40 bg-surface/85 backdrop-blur-md border-b border-outline-variant/15 transition-colors duration-200"
    >
      <div
        class="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between"
      >
        <!-- Brand Logo Left -->
        <NuxtLink to="/" class="flex items-center gap-3 group focus:outline-none">
          <AltabrumaLogo size="sm" :show-text="false" :show-subtitle="false" />
          <div class="flex flex-col">
            <span class="font-headline-md text-lg tracking-wider text-silver group-hover:text-primary transition-colors duration-200 uppercase leading-none font-medium">
              ALTABRUMA
            </span>
            <span class="font-label-caps text-[8px] tracking-[0.24em] text-silver-muted uppercase font-semibold mt-1">
              Café de Estricta Altura
            </span>
          </div>
        </NuxtLink>

        <!-- Center Nav -->
        <nav class="hidden md:flex items-center gap-8 font-body-sm text-body-sm text-on-surface-variant">
          <a href="#el-cafe" class="hover:text-primary transition-colors duration-200">El Café</a>
          <a href="#origen" class="hover:text-primary transition-colors duration-200">Origen &amp; Terroir</a>
          <a href="#ficha-tecnica" class="hover:text-primary transition-colors duration-200">Ficha Técnica</a>
          <a href="#suscripcion" class="hover:text-primary transition-colors duration-200 flex items-center gap-1.5">
            <span>Suscripción</span>
            <span class="text-[9px] px-1.5 py-0.2 rounded bg-primary/15 text-primary border border-primary/30 uppercase tracking-wider font-semibold">-10%</span>
          </a>
        </nav>

        <!-- Right User & Auth Section -->
        <div class="flex items-center gap-4">
          <!-- When Logged In -->
          <div
            v-if="authStore.isAuthenticated && authStore.user"
            class="flex items-center gap-3 sm:gap-4"
          >
            <div class="text-right hidden sm:block">
              <span class="block font-body-sm text-xs font-medium text-on-surface">
                {{ authStore.user.name }}
              </span>
              <span class="block font-label-caps text-[9px] text-primary uppercase tracking-wider">
                {{ authStore.roles.join(', ') || 'Miembro' }}
              </span>
            </div>

            <button
              type="button"
              :disabled="authStore.isLoading"
              @click="authStore.logout"
              class="font-label-caps text-label-caps uppercase px-3.5 py-2 rounded border border-outline-variant/30 text-on-surface-variant hover:text-on-surface hover:border-outline hover:bg-surface-container-high transition-all duration-200"
            >
              Cerrar Sesión
            </button>
          </div>

          <!-- When Guest: Clean "Ingresar" Button -->
          <div v-else class="flex items-center gap-3">
            <NuxtLink
              to="/login"
              class="inline-flex items-center gap-2 font-label-caps text-label-caps uppercase py-2.5 px-5 rounded border border-primary/50 text-primary hover:bg-primary hover:text-on-primary transition-all duration-200 font-semibold shadow-sm"
            >
              <span class="material-symbols-outlined text-sm">person</span>
              <span>Ingresar</span>
            </NuxtLink>
          </div>
        </div>
      </div>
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
          <a class="hover:text-primary transition-colors duration-150" href="#">Sello Estricta Altura</a>
          <span class="text-outline-variant">&bull;</span>
          <a class="hover:text-primary transition-colors duration-150" href="#">Privacidad &amp; Términos</a>
          <span class="text-outline-variant">&bull;</span>
          <a class="hover:text-primary transition-colors duration-150" href="#">Contacto</a>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import AltabrumaLogo from '~/components/ui/AltabrumaLogo.vue'
import CoffeeSteamCanvas from '~/components/ui/CoffeeSteamCanvas.vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
</script>
