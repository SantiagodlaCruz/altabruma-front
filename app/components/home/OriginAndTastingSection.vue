<template>
  <section id="origen" class="max-w-7xl mx-auto px-6 md:px-12">
    <div class="border-t border-outline-variant/20 pt-16 md:pt-20 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
      <!-- Columna Izquierda: Historia del Origen -->
      <div class="lg:col-span-6 space-y-8">
        <div class="space-y-4">
          <div class="flex items-center gap-3">
            <span class="w-8 h-px bg-primary"></span>
            <span class="font-label-caps text-[10px] uppercase tracking-[0.22em] text-primary">
              Origen &bull; Jaltenango, Chiapas
            </span>
          </div>

          <h2 class="font-headline-lg text-2xl sm:text-4xl text-on-surface font-normal tracking-tight leading-tight">
            Cultivado entre la neblina de montaña.
          </h2>

          <p class="font-body-md text-body-md text-on-surface-variant font-light leading-relaxed">
            En las zonas altas de Jaltenango, el clima fresco hace que cada fruto madure más despacio. Esa pausa natural concentra los azúcares del grano y da origen a un café más aromático, limpio y balanceado.
          </p>

          <p class="font-body-sm text-body-sm text-outline font-light leading-relaxed">
            Trabajamos con cosecha seleccionada y beneficio lavado con agua de manantial, secado lentamente al sol para eliminar asperezas y respetar el perfil natural de cada lote.
          </p>
        </div>

        <!-- 3 Métricas Tipográficas Editoriales (sin cajas repetitivas) -->
        <div class="grid grid-cols-3 gap-6 pt-6 border-t border-outline-variant/20">
          <div class="space-y-1">
            <span class="block font-headline-md text-xl sm:text-2xl text-on-surface font-normal">
              1,300–1,600
            </span>
            <span class="block font-label-caps text-[9.5px] uppercase tracking-[0.14em] text-silver-muted">
              msnm de altura
            </span>
          </div>

          <div class="space-y-1 border-l border-outline-variant/20 pl-5">
            <span class="block font-headline-md text-xl sm:text-2xl text-primary font-normal">
              100%
            </span>
            <span class="block font-label-caps text-[9.5px] uppercase tracking-[0.14em] text-silver-muted">
              Café Arábigo
            </span>
          </div>

          <div class="space-y-1 border-l border-outline-variant/20 pl-5">
            <span class="block font-headline-md text-xl sm:text-2xl text-on-surface font-normal">
              Lavado
            </span>
            <span class="block font-label-caps text-[9.5px] uppercase tracking-[0.14em] text-silver-muted">
              Proceso limpio
            </span>
          </div>
        </div>
      </div>

      <!-- Columna Derecha: Perfil en Taza Minimalista -->
      <div class="lg:col-span-6">
        <div class="theme-card p-7 sm:p-9 space-y-8">
          <div class="flex items-start justify-between gap-4">
            <div class="space-y-1">
              <span class="font-label-caps text-[10px] uppercase tracking-[0.2em] text-primary block">
                Perfil en Taza
              </span>
              <h3 class="font-headline-md text-xl sm:text-2xl text-on-surface font-normal">
                Tueste Medio Balanceado
              </h3>
            </div>
            <span class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-1 rounded bg-surface-container-highest text-silver">
              Lote Fresco
            </span>
          </div>

          <!-- Notas Sensoriales Principales -->
          <div class="space-y-3">
            <span class="font-label-caps text-[9.5px] uppercase tracking-[0.18em] text-outline block">
              Notas predominantes
            </span>
            <div class="flex flex-wrap gap-2.5">
              <span
                v-for="note in tastingNotes"
                :key="note"
                class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-xs text-on-surface"
              >
                <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
                <span>{{ note }}</span>
              </span>
            </div>
          </div>

          <!-- Atributos en Taza con líneas delgadas -->
          <div class="space-y-5 pt-2 border-t border-outline-variant/20">
            <div
              v-for="attr in cupAttributes"
              :key="attr.label"
              class="space-y-2"
            >
              <div class="flex items-baseline justify-between text-xs">
                <span class="text-on-surface font-medium">{{ attr.label }}</span>
                <span class="text-silver-muted text-[11px]">{{ attr.descriptor }}</span>
              </div>
              <div class="w-full h-[2px] bg-surface-container-highest rounded-full overflow-hidden">
                <div
                  class="h-full bg-primary rounded-full"
                  :style="{ width: attr.level }"
                />
              </div>
            </div>
          </div>

          <!-- Métodos Recomendados -->
          <div class="pt-5 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-3">
            <span class="font-label-caps text-[9.5px] uppercase tracking-[0.16em] text-outline">
              Ideal para
            </span>
            <div class="flex flex-wrap gap-x-4 gap-y-1 text-xs text-silver">
              <span>Filtro / V60</span>
              <span class="text-outline-variant">&bull;</span>
              <span>Prensa Francesa</span>
              <span class="text-outline-variant">&bull;</span>
              <span>Espresso</span>
              <span class="text-outline-variant">&bull;</span>
              <span>Cafetera</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
const tastingNotes = ['Chocolate', 'Vainilla', 'Frutos Cítricos']

const cupAttributes = [
  { label: 'Cuerpo', descriptor: 'Redondo y sedoso', level: '88%' },
  { label: 'Acidez', descriptor: 'Cítrica limpia y brillante', level: '80%' },
  { label: 'Dulzor', descriptor: 'Vainilla suave y caramelo', level: '90%' },
]
</script>
