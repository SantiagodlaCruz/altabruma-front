<template>
  <div class="space-y-20 md:space-y-28 pb-16">
    <!-- HERO EDITORIAL: LIMPIO Y PROTAGONISTA -->
    <section id="el-cafe" class="pt-8 md:pt-14 max-w-7xl mx-auto px-6 md:px-12 relative">
      <!-- Luz ambiental dorada muy sutil -->
      <div
        class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10"
      />

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
        <!-- Columna Izquierda: Propuesta Editorial -->
        <div class="lg:col-span-5 space-y-7 text-center lg:text-left">
          <!-- Línea editorial mínima -->
          <div class="inline-flex items-center gap-3 justify-center lg:justify-start">
            <span class="w-8 h-px bg-primary"></span>
            <span class="font-label-caps text-[10px] uppercase tracking-[0.22em] text-silver-muted">
              Jaltenango, Chiapas &bull; 1,300 – 1,600 msnm
            </span>
          </div>

          <!-- Titular principal -->
          <h1 class="font-headline-xl text-4xl sm:text-5xl lg:text-[54px] text-on-surface font-normal tracking-tight leading-[1.12]">
            El arte del café de
            <span class="italic text-primary font-playfair block sm:inline">estricta altura</span>.
          </h1>

          <!-- Descripción directa y comprensible -->
          <p class="font-body-md text-body-md text-on-surface-variant font-light leading-relaxed max-w-md mx-auto lg:mx-0">
            Café 100% arábigo de proceso lavado, tostado en pequeños lotes para destacar sus notas naturales de chocolate, vainilla y frutos cítricos.
          </p>

          <!-- CTAs Principales -->
          <div class="pt-1 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
            <a
              href="#presentaciones"
              class="theme-btn-primary w-full sm:w-auto px-7 py-3.5"
            >
              <span>Explorar Presentaciones</span>
              <span class="material-symbols-outlined text-base">arrow_downward</span>
            </a>

            <NuxtLink
              to="/tienda"
              class="theme-btn-secondary w-full sm:w-auto px-6 py-3.5"
            >
              <span class="material-symbols-outlined text-base text-primary">shopping_bag</span>
              <span>Ir a la Tienda</span>
            </NuxtLink>
          </div>

          <!-- Resumen sutil de líneas disponibles -->
          <p class="pt-4 border-t border-outline-variant/20 font-label-caps text-[10px] uppercase tracking-[0.16em] text-outline leading-relaxed">
            <span>Tradicional &bull; Molido Premium &bull; Grano de Primera</span>
            <span class="mx-1.5 text-outline-variant">&mdash;</span>
            <span class="whitespace-nowrap text-silver-muted">250 g / 500 g / 1 kg</span>
          </p>
        </div>

        <!-- Columna Derecha: Empaque Real ALTABRUMA con Etiquetas Amplificadoras -->
        <div class="lg:col-span-7 flex items-center justify-center py-2">
          <CoffeeBagShowcase />
        </div>
      </div>
    </section>

    <!-- SECCIÓN 2: NUESTRAS LÍNEAS Y GRAMAJES -->
    <CoffeeLinesSection />

    <!-- SECCIÓN 3: ORIGEN Y PERFIL EN TAZA -->
    <OriginAndTastingSection />

    <!-- SECCIÓN 4: CIERRE EDITORIAL DE MEMBRESÍA Y ACCESO -->
    <section id="suscripcion" class="max-w-7xl mx-auto px-6 md:px-12">
      <div class="border-t border-outline-variant/20 pt-16 md:pt-20">
        <div class="theme-card p-8 sm:p-12 lg:p-14 flex flex-col lg:flex-row lg:items-center justify-between gap-8 relative overflow-hidden">
          <div class="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />

          <div class="max-w-2xl space-y-3">
            <div class="flex items-center gap-3">
              <span class="w-6 h-px bg-primary"></span>
              <span class="font-label-caps text-[10px] uppercase tracking-[0.22em] text-primary">
                Suscripción &bull; 10% de Descuento
              </span>
            </div>
            <h2 class="font-headline-lg text-2xl sm:text-4xl text-on-surface font-normal tracking-tight">
              Recibe café recién tostado en tu puerta.
            </h2>
            <p class="font-body-md text-body-md text-on-surface-variant font-light leading-relaxed">
              {{
                authStore.isAuthenticated
                  ? 'Elige tu café favorito en 250 g, 500 g o 1 kg, define tu frecuencia de tueste y ahorra 10% en cada entrega automática.'
                  : 'Ingresa a tu cuenta para gestionar tus pedidos, elegir tu línea favorita en 250 g, 500 g o 1 kg y programar entregas frescas sin complicaciones.'
              }}
            </p>
          </div>

          <div v-if="authStore.isAuthenticated" class="shrink-0 flex flex-col items-stretch sm:items-end gap-3">
            <NuxtLink
              to="/mi-cuenta?tab=suscripciones"
              class="theme-btn-primary w-full sm:w-auto px-8 py-4"
            >
              <span class="material-symbols-outlined text-base">autorenew</span>
              <span>Gestionar mi Suscripción</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>

            <NuxtLink
              to="/tienda"
              class="inline-flex items-center justify-center sm:justify-end gap-1.5 text-xs text-silver-muted hover:text-primary transition-colors"
            >
              <span>explorar el catálogo en la tienda</span>
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </NuxtLink>
          </div>

          <div v-else class="shrink-0 flex flex-col items-stretch sm:items-end gap-3">
            <NuxtLink
              to="/login?redirect=/mi-cuenta?tab=suscripciones"
              class="theme-btn-primary w-full sm:w-auto px-8 py-4"
            >
              <span>Ingresar a mi Cuenta</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>

            <NuxtLink
              to="/tienda"
              class="inline-flex items-center justify-center sm:justify-end gap-1.5 text-xs text-silver-muted hover:text-primary transition-colors"
            >
              <span>o comprar como invitado en la tienda</span>
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import CoffeeBagShowcase from '~/components/home/CoffeeBagShowcase.vue'
import CoffeeLinesSection from '~/components/home/CoffeeLinesSection.vue'
import OriginAndTastingSection from '~/components/home/OriginAndTastingSection.vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()

useHead({
  title: 'ALTABRUMA — Café de Estricta Altura | Jaltenango, Chiapas',
  meta: [
    {
      name: 'description',
      content:
        'Café 100% arábigo de Jaltenango, Chiapas (1,300 – 1,600 msnm). Líneas Tradicional, Molido Premium y En Grano de Primera en 250 g, 500 g y 1 kg.',
    },
  ],
})
</script>
