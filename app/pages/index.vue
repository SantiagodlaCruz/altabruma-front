<template>
  <div class="space-y-24 md:space-y-32 pb-20">
    <!-- HERO SECTION: EL CAFÉ DE ESTRICTA ALTURA -->
    <section id="el-cafe" class="pt-10 md:pt-16 max-w-7xl mx-auto px-6 md:px-12 relative">
      <!-- Glow ambiental dorado en el fondo -->
      <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[36rem] h-[36rem] bg-primary/10 rounded-full blur-3xl pointer-events-none -z-10"></div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
        <!-- Columna Izquierda: Información de Marca & CTA -->
        <div class="lg:col-span-5 space-y-6 text-center lg:text-left">
          <div class="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-surface-container-low border border-outline-variant/25 shadow-sm">
            <span class="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
            <span class="font-label-caps text-[10px] tracking-[0.2em] text-silver-muted uppercase font-medium">
              Cosecha de Altura &bull; Sierra Madre de Chiapas
            </span>
          </div>

          <div class="space-y-3">
            <h1 class="font-headline-xl text-3xl sm:text-5xl lg:text-[52px] text-on-surface font-normal tracking-tight leading-tight">
              Café de <span class="italic text-primary font-playfair">Estricta Altura</span>.
            </h1>
            <p class="font-headline-md text-base sm:text-lg text-primary tracking-wider uppercase font-medium">
              ALTABRUMA &bull; JALTENANGO, CHIAPAS
            </p>
          </div>

          <p class="font-body-md text-body-md text-on-surface-variant font-light leading-relaxed max-w-xl mx-auto lg:mx-0">
            Café 100% arábigo en grano seleccionado, cultivado entre la neblina de Jaltenango de 1,300 a 1,600 msnm. Beneficio lavado con agua de manantial para revelar una taza limpia con notas a chocolate, vainilla y frutos cítricos.
          </p>

          <!-- Micro-especificaciones técnicas de altura -->
          <div class="pt-3 flex flex-wrap items-center justify-center lg:justify-start gap-5 text-xs text-on-surface border-t border-outline-variant/20 max-w-lg mx-auto lg:mx-0">
            <div>
              <span class="text-outline block font-label-caps text-[9px] uppercase tracking-wider">Altitud</span>
              <span class="font-medium text-on-surface font-label-numeric">1,300 – 1,600 MSNM</span>
            </div>
            <div class="h-6 w-px bg-outline-variant/30"></div>
            <div>
              <span class="text-outline block font-label-caps text-[9px] uppercase tracking-wider">Beneficio</span>
              <span class="font-medium text-on-surface font-label-numeric">Proceso Lavado</span>
            </div>
            <div class="h-6 w-px bg-outline-variant/30"></div>
            <div>
              <span class="text-outline block font-label-caps text-[9px] uppercase tracking-wider">Variedad</span>
              <span class="font-medium text-on-surface font-label-numeric">100% Arábigo</span>
            </div>
            <div class="h-6 w-px bg-outline-variant/30"></div>
            <div>
              <span class="text-outline block font-label-caps text-[9px] uppercase tracking-wider">Presentación</span>
              <span class="font-medium text-primary font-label-numeric">En Grano &bull; 500 g</span>
            </div>
          </div>

          <!-- CTAs Principales -->
          <div class="pt-4 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
            <NuxtLink
              to="/login"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-7 py-4 rounded bg-primary text-on-primary font-label-caps text-label-caps uppercase font-semibold hover:bg-primary-hover transition-all duration-200 shadow-sm active:scale-[0.99]"
            >
              <span class="material-symbols-outlined text-base">person</span>
              <span>Ingresar a mi Cuenta</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>

            <a
              href="#ficha-tecnica"
              class="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-4 rounded bg-surface-container-lowest border border-outline-variant/35 text-on-surface font-label-caps text-label-caps uppercase hover:bg-surface-container-high hover:border-outline transition-all duration-200"
            >
              <span>Ver Ficha Técnica</span>
            </a>
          </div>
        </div>

        <!-- Columna Derecha: Empaque Real ALTABRUMA con Etiquetas Amplificadoras -->
        <div class="lg:col-span-7 flex items-center justify-center py-2">
          <CoffeeBagShowcase />
        </div>
      </div>
    </section>

    <!-- SECCIÓN DE TRAZABILIDAD Y TERROIR (4 Pilares) -->
    <section id="origen" class="py-16 bg-surface-container-low/60 border-y border-outline-variant/15">
      <div class="max-w-7xl mx-auto px-6 md:px-12 space-y-12">
        <div class="text-center max-w-2xl mx-auto space-y-3">
          <span class="font-label-caps text-[11px] uppercase tracking-[0.22em] text-primary block">Trazabilidad de Origen</span>
          <h2 class="font-headline-lg text-2xl sm:text-4xl text-on-surface font-normal">
            El Terroir de la Sierra Madre
          </h2>
          <p class="font-body-md text-body-md text-on-surface-variant font-light">
            Cada lote de ALTABRUMA proviene de cafetales en Ángel Albino Corzo (Jaltenango), donde la bruma de montaña ralentiza la maduración de la cereza para concentrar sus azúcares naturales.
          </p>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <!-- Card 1 -->
          <div class="bg-surface-container border border-outline-variant/20 hover:border-primary/50 rounded-xl p-6 transition-all duration-200 group">
            <span class="font-label-caps text-[10px] uppercase tracking-widest text-primary block mb-2">01 &bull; Terroir</span>
            <h3 class="font-headline-sm text-lg text-on-surface mb-2">Jaltenango, Chiapas</h3>
            <p class="font-body-sm text-xs text-on-surface-variant font-light leading-relaxed">
              En las faldas de la Reserva de la Biósfera El Triunfo, con suelos volcánicos ricos en minerales y sombra de bosque de niebla.
            </p>
          </div>

          <!-- Card 2 -->
          <div class="bg-surface-container border border-outline-variant/20 hover:border-primary/50 rounded-xl p-6 transition-all duration-200 group">
            <span class="font-label-caps text-[10px] uppercase tracking-widest text-primary block mb-2">02 &bull; Altitud</span>
            <h3 class="font-headline-sm text-lg text-on-surface mb-2">1,300 – 1,600 MSNM</h3>
            <p class="font-body-sm text-xs text-on-surface-variant font-light leading-relaxed">
              Clasificación internacional Strictly High Bean (SHB). La altitud extrema aporta una densidad óptima al grano verde.
            </p>
          </div>

          <!-- Card 3 -->
          <div class="bg-surface-container border border-outline-variant/20 hover:border-primary/50 rounded-xl p-6 transition-all duration-200 group">
            <span class="font-label-caps text-[10px] uppercase tracking-widest text-primary block mb-2">03 &bull; Variedad</span>
            <h3 class="font-headline-sm text-lg text-on-surface mb-2">100% Arábigo</h3>
            <p class="font-body-sm text-xs text-on-surface-variant font-light leading-relaxed">
              Granos seleccionados en su maduración óptima y presentación en grano entero para conservar íntegro su aroma hasta la molienda.
            </p>
          </div>

          <!-- Card 4 -->
          <div class="bg-surface-container border border-outline-variant/20 hover:border-primary/50 rounded-xl p-6 transition-all duration-200 group">
            <span class="font-label-caps text-[10px] uppercase tracking-widest text-primary block mb-2">04 &bull; Beneficio</span>
            <h3 class="font-headline-sm text-lg text-on-surface mb-2">Proceso Lavado</h3>
            <p class="font-body-sm text-xs text-on-surface-variant font-light leading-relaxed">
              Despulpado el mismo día de cosecha, fermentación controlada y lavado con agua pura de montaña para una taza sin asperezas.
            </p>
          </div>
        </div>
      </div>
    </section>

    <!-- FICHA TÉCNICA SENSORIAL -->
    <section id="ficha-tecnica" class="max-w-7xl mx-auto px-6 md:px-12 space-y-10">
      <div class="text-center max-w-xl mx-auto space-y-2">
        <span class="font-label-caps text-[11px] uppercase tracking-[0.22em] text-primary block">Perfil de Taza</span>
        <h2 class="font-headline-lg text-2xl sm:text-4xl text-on-surface font-normal">
          Ficha Técnica de Cata
        </h2>
      </div>

      <div class="bg-surface-container-low border border-outline-variant/20 rounded-2xl p-8 sm:p-10 grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
        <div class="space-y-3">
          <span class="font-label-caps text-[10px] uppercase tracking-widest text-primary">Tueste Artesanal</span>
          <h3 class="font-headline-md text-xl text-on-surface">Tueste Medio de Precisión</h3>
          <p class="font-body-sm text-xs text-on-surface-variant font-light leading-relaxed">
            Calibrado para resaltar la dulzura caramelizada y las notas a chocolate sin opacar la frescura aromática del origen.
          </p>
        </div>

        <div class="md:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div class="bg-surface-container p-4 rounded-xl border border-outline-variant/20 space-y-2">
            <div class="flex justify-between items-center text-xs">
              <span class="text-on-surface font-medium">Cuerpo y Textura</span>
              <span class="text-primary font-label-numeric font-semibold">4.5 / 5</span>
            </div>
            <div class="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
              <div class="bg-primary h-full rounded-full" style="width: 90%"></div>
            </div>
            <span class="text-[10px] text-outline block">Notas de Chocolate y Vainilla</span>
          </div>

          <div class="bg-surface-container p-4 rounded-xl border border-outline-variant/20 space-y-2">
            <div class="flex justify-between items-center text-xs">
              <span class="text-on-surface font-medium">Acidez Cítrica</span>
              <span class="text-primary font-label-numeric font-semibold">4.0 / 5</span>
            </div>
            <div class="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
              <div class="bg-primary h-full rounded-full" style="width: 80%"></div>
            </div>
            <span class="text-[10px] text-outline block">Frutos Cítricos Brillantes</span>
          </div>

          <div class="bg-surface-container p-4 rounded-xl border border-outline-variant/20 space-y-2">
            <div class="flex justify-between items-center text-xs">
              <span class="text-on-surface font-medium">Dulzor Natural</span>
              <span class="text-primary font-label-numeric font-semibold">4.5 / 5</span>
            </div>
            <div class="w-full bg-surface-container-highest h-1.5 rounded-full overflow-hidden">
              <div class="bg-primary h-full rounded-full" style="width: 90%"></div>
            </div>
            <span class="text-[10px] text-outline block">Vainilla Suave y Limpia</span>
          </div>
        </div>
      </div>
    </section>

    <!-- BANNER DE MEMBRESÍA & ACCESO -->
    <section id="suscripcion" class="max-w-7xl mx-auto px-6 md:px-12">
      <div class="bg-gradient-to-r from-surface-container-low via-surface-container to-surface-container-low border border-primary/30 rounded-2xl p-8 md:p-14 text-center space-y-6 relative overflow-hidden shadow-2xl">
        <div class="w-1.5 h-1.5 rounded-full bg-primary mx-auto"></div>

        <div class="max-w-2xl mx-auto space-y-3">
          <span class="font-label-caps text-[11px] uppercase tracking-[0.25em] text-primary block">
            Club de Cosecha Privada &bull; Tueste Semanal
          </span>
          <h2 class="font-headline-lg text-2xl sm:text-4xl text-on-surface font-normal">
            Acceso a Micro-lotes Exclusivos
          </h2>
          <p class="font-body-md text-body-md text-on-surface-variant font-light">
            Inicia sesión o crea tu membresía para programar tus envíos recurrentes de café fresco tostado exclusivamente para ti.
          </p>
        </div>

        <div class="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
          <NuxtLink
            to="/login"
            class="w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-3.5 rounded bg-primary text-on-primary font-label-caps text-label-caps uppercase font-semibold hover:bg-primary-hover transition-all duration-200 shadow-sm"
          >
            <span>Acceder o Registrarse</span>
            <span class="material-symbols-outlined text-base">arrow_forward</span>
          </NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import CoffeeBagShowcase from '~/components/home/CoffeeBagShowcase.vue'

useHead({
  title: 'ALTABRUMA — Café de Estricta Altura | Jaltenango, Chiapas',
  meta: [
    {
      name: 'description',
      content:
        'Café 100% arábigo en grano de estricta altura cultivado en Jaltenango, Chiapas a 1,300 – 1,600 msnm. Proceso lavado con notas a chocolate, vainilla y frutos cítricos.',
    },
  ],
})
</script>
