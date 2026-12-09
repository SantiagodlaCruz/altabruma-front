<template>
  <div class="bg-background text-on-surface antialiased min-h-screen flex flex-col justify-between selection:bg-primary selection:text-on-primary relative overflow-hidden">
    <!-- Interactive Subtle Hot Coffee Steam Canvas (preservado como solicitó el usuario) -->
    <CoffeeSteamCanvas />

    <!-- Luz atmosférica sutil de fondo -->
    <div class="absolute -top-32 left-1/2 -translate-x-1/2 w-[32rem] h-[32rem] bg-primary/10 rounded-full blur-3xl pointer-events-none z-0"></div>

    <!-- Header Superior Minimalista -->
    <header class="w-full border-b border-outline-variant/15 bg-surface/80 backdrop-blur-md sticky top-0 z-40 transition-colors duration-200">
      <div class="max-w-7xl mx-auto px-6 md:px-12 h-20 flex items-center justify-between">
        <!-- Regreso sutil a tienda -->
        <NuxtLink
          to="/"
          class="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors duration-200 font-label-caps text-label-caps uppercase group"
        >
          <span class="material-symbols-outlined text-base transition-transform group-hover:-translate-x-1">west</span>
          <span>Volver a la tienda</span>
        </NuxtLink>

        <!-- Logotipo Central -->
        <NuxtLink to="/" class="flex flex-col items-center group">
          <span class="font-headline-md text-headline-md tracking-wider text-silver group-hover:text-primary transition-colors duration-200 uppercase leading-tight font-medium">ALTABRUMA</span>
          <span class="font-label-caps text-[9px] tracking-[0.24em] text-silver-muted uppercase font-semibold">Café de Estricta Altura</span>
        </NuxtLink>

        <!-- Navegación complementaria sutil -->
        <nav class="hidden md:flex items-center gap-8 font-body-sm text-body-sm text-on-surface-variant">
          <NuxtLink to="/" class="hover:text-primary transition-colors duration-200">El Café</NuxtLink>
          <NuxtLink to="/" class="hover:text-primary transition-colors duration-200">Origen</NuxtLink>
          <NuxtLink to="/" class="hover:text-primary transition-colors duration-200">Contacto</NuxtLink>
        </nav>
        <div class="md:hidden w-6"></div>
      </div>
    </header>

    <!-- Contenedor Principal: Centro Editorial Espacioso -->
    <main class="flex-grow flex items-center justify-center px-6 py-12 md:py-16 relative z-10">
      <slot />
    </main>

    <!-- Pie de Página Discreto y Horizontal -->
    <footer class="w-full border-t border-outline-variant/15 bg-surface-container-lowest py-6 px-6 md:px-12 relative z-10">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <p class="font-body-sm text-[12px] text-outline">
          &copy; {{ new Date().getFullYear() }} ALTABRUMA &bull; Café de Estricta Altura. Cosecha Sostenible &amp; Micro-lotes de Especialidad.
        </p>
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
import CoffeeSteamCanvas from '~/components/ui/CoffeeSteamCanvas.vue'
</script>
