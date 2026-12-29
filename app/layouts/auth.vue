<template>
  <div class="bg-background text-on-surface antialiased min-h-screen flex flex-col justify-between selection:bg-primary selection:text-on-primary relative overflow-hidden">
    <!-- Interactive Subtle Hot Coffee Steam Canvas (preservado como solicitó el usuario) -->
    <CoffeeSteamCanvas />

    <!-- Luz atmosférica sutil de fondo -->
    <div class="absolute -top-32 left-1/2 -translate-x-1/2 w-[32rem] h-[32rem] bg-primary/10 rounded-full blur-3xl pointer-events-none z-0"></div>

    <!-- Enlace discreto de regreso sin navbar ni logo duplicado -->
    <div class="w-full px-6 md:px-12 pt-6 relative z-20">
      <div class="max-w-7xl mx-auto flex items-center justify-start">
        <NuxtLink
          to="/tienda"
          class="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors duration-200 font-label-caps text-label-caps uppercase group"
        >
          <span class="material-symbols-outlined text-base transition-transform group-hover:-translate-x-1">west</span>
          <span>Volver a la tienda</span>
        </NuxtLink>
      </div>
    </div>

    <!-- Contenedor Principal: Centro Editorial Espacioso -->
    <main class="flex-grow flex items-center justify-center px-6 py-8 md:py-12 relative z-10">
      <slot />
    </main>

    <!-- Pie de Página Discreto y Horizontal -->
    <footer class="w-full border-t border-outline-variant/15 bg-surface-container-lowest py-6 px-6 md:px-12 relative z-10">
      <div class="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4 text-center md:text-left">
        <p class="font-body-sm text-[12px] text-outline">
          &copy; {{ Math.max(2027, new Date().getFullYear()) }} ALTABRUMA &bull; Café de Estricta Altura &bull; Chiapas, México.
        </p>
        <div class="flex flex-wrap items-center justify-center gap-5 sm:gap-6 font-label-caps text-[10px] tracking-wider uppercase text-outline">
          <NuxtLink class="hover:text-primary transition-colors duration-150" to="/privacidad">Privacidad</NuxtLink>
          <span class="text-outline-variant">&bull;</span>
          <NuxtLink class="hover:text-primary transition-colors duration-150" to="/terminos">Términos</NuxtLink>
          <span class="text-outline-variant">&bull;</span>
          <NuxtLink class="hover:text-primary transition-colors duration-150" to="/contacto">Contacto</NuxtLink>
        </div>
      </div>
    </footer>
  </div>
</template>

<script setup lang="ts">
import CoffeeSteamCanvas from '~/components/ui/CoffeeSteamCanvas.vue'
</script>
