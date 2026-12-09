<template>
  <div class="w-full">
    <!-- Escenario Desktop / Tablet: Bolsa central + líneas conectoras SVG + etiquetas amplificadoras -->
    <div
      class="hidden sm:block relative w-full max-w-[640px] aspect-[640/520] mx-auto select-none"
      @mouseleave="handleStageLeave"
    >
      <!-- Atmósfera dorada de fondo y anillos concéntricos -->
      <div
        class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[58%] aspect-square rounded-full bg-primary/15 blur-3xl pointer-events-none"
      />
      <div
        class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[62%] aspect-square rounded-full border border-primary/15 pointer-events-none"
      />
      <div
        class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[82%] aspect-square rounded-full border border-primary/5 pointer-events-none"
      />
      <!-- Sombra de apoyo bajo la base del empaque -->
      <div
        class="absolute left-1/2 bottom-[7%] -translate-x-1/2 w-[36%] h-5 rounded-full bg-black/75 blur-lg pointer-events-none"
      />

      <!-- Imagen Real del Empaque ALTABRUMA 500 g -->
      <div
        class="absolute left-[23.4375%] top-[5.77%] w-[53.125%] h-[87.115%] z-10 flex items-center justify-center transition-transform duration-500 ease-out"
        :class="activeCallout ? 'scale-[1.025]' : 'hover:scale-[1.015]'"
      >
        <img
          src="/images/altabruma-bag-500g.png"
          alt="ALTABRUMA Café de Estricta Altura — Empaque 500 g en grano, Jaltenango, Chiapas"
          class="w-full h-full object-contain drop-shadow-[0_24px_38px_rgba(0,0,0,0.85)] pointer-events-none"
          width="768"
          height="1024"
        />
      </div>

      <!-- Capa SVG de Líneas Conectoras -->
      <svg
        viewBox="0 0 640 520"
        class="absolute inset-0 w-full h-full z-20 pointer-events-none"
        aria-hidden="true"
      >
        <g v-for="item in callouts" :key="item.id">
          <polyline
            :points="item.points"
            fill="none"
            stroke="rgb(var(--color-primary))"
            stroke-linecap="round"
            stroke-linejoin="round"
            :stroke-width="isActive(item.id) ? 1.75 : 1"
            :stroke-opacity="getLineOpacity(item.id)"
            class="transition-all duration-300"
          />
          <circle
            :cx="item.cardEnd.x"
            :cy="item.cardEnd.y"
            :r="isActive(item.id) ? 3.5 : 2.25"
            fill="rgb(var(--color-primary))"
            :fill-opacity="isActive(item.id) ? 1 : 0.65"
            class="transition-all duration-300"
          />
        </g>
      </svg>

      <!-- Puntos de Anclaje Interactivos (Hotspots) sobre los datos de la bolsa -->
      <button
        v-for="item in callouts"
        :key="`hotspot-${item.id}`"
        type="button"
        :aria-label="`Amplificar ${item.badge}: ${item.title}`"
        :aria-pressed="isActive(item.id)"
        class="absolute z-30 -translate-x-1/2 -translate-y-1/2 w-7 h-7 flex items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary group"
        :style="{ left: item.anchor.left, top: item.anchor.top }"
        @mouseenter="setActive(item.id)"
        @focus="setActive(item.id)"
        @blur="clearActiveIfUnpinned(item.id)"
        @click="togglePin(item.id)"
      >
        <span
          class="absolute w-5 h-5 rounded-full bg-primary/35 animate-ping"
          :class="isActive(item.id) ? 'opacity-90' : 'opacity-45'"
        />
        <span
          class="relative block rounded-full border border-obsidian transition-all duration-300"
          :class="
            isActive(item.id)
              ? 'w-3.5 h-3.5 bg-primary-hover shadow-[0_0_16px_rgb(var(--color-primary)/0.9)]'
              : 'w-2.5 h-2.5 bg-primary group-hover:scale-125'
          "
        />
      </button>

      <!-- 4 Tarjetas Amplificadoras en los 4 Cuadrantes Exteriores -->
      <button
        v-for="item in callouts"
        :key="`card-${item.id}`"
        type="button"
        class="absolute z-30 w-[29.375%] text-left rounded-lg px-3.5 py-2.5 border backdrop-blur-md transition-all duration-300 ease-out focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        :class="[
          item.positionClass,
          isActive(item.id)
            ? 'scale-[1.05] border-primary/80 bg-surface-container/95 shadow-[0_0_28px_rgb(var(--color-primary)/0.22)] z-40'
            : activeCallout
              ? 'opacity-60 border-outline-variant/25 bg-surface-container-low/85 shadow-lg'
              : 'border-outline-variant/35 bg-surface-container-low/92 shadow-xl hover:border-primary/60',
        ]"
        @mouseenter="setActive(item.id)"
        @focus="setActive(item.id)"
        @blur="clearActiveIfUnpinned(item.id)"
        @click="togglePin(item.id)"
      >
        <div class="flex items-center justify-between gap-1.5 mb-0.5">
          <span
            class="block font-label-caps text-[8.5px] lg:text-[9px] uppercase tracking-[0.14em] text-primary font-semibold truncate"
          >
            {{ item.badge }}
          </span>
          <span
            v-if="isActive(item.id)"
            class="shrink-0 w-1.5 h-1.5 rounded-full bg-primary animate-pulse"
          />
        </div>
        <span class="block font-body-sm text-xs lg:text-[13px] font-semibold text-on-surface leading-snug">
          {{ item.title }}
        </span>
        <span
          class="block font-body-sm text-[10.5px] lg:text-[11px] leading-snug mt-0.5 transition-colors duration-200"
          :class="isActive(item.id) ? 'text-silver' : 'text-silver-muted'"
        >
          {{ item.detail }}
        </span>
      </button>
    </div>

    <!-- Escenario Móvil (< sm): Bolsa centrada con hotspots + grid sincronizado -->
    <div class="sm:hidden space-y-5 select-none">
      <div class="relative w-full max-w-[260px] aspect-[3/4] mx-auto">
        <div
          class="absolute inset-4 rounded-full bg-primary/15 blur-2xl pointer-events-none"
        />
        <img
          src="/images/altabruma-bag-500g.png"
          alt="ALTABRUMA Café de Estricta Altura — Empaque 500 g en grano, Jaltenango, Chiapas"
          class="relative z-10 w-full h-full object-contain drop-shadow-[0_18px_28px_rgba(0,0,0,0.85)]"
          width="768"
          height="1024"
        />

        <!-- Hotspots sobre la bolsa móvil -->
        <button
          v-for="item in callouts"
          :key="`mob-hotspot-${item.id}`"
          type="button"
          :aria-label="`Seleccionar ${item.badge}: ${item.title}`"
          :aria-pressed="isActive(item.id)"
          class="absolute z-20 -translate-x-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full focus:outline-none"
          :style="{ left: item.mobileAnchor.left, top: item.mobileAnchor.top }"
          @click="togglePin(item.id)"
        >
          <span
            class="absolute w-4 h-4 rounded-full bg-primary/35 animate-ping"
            :class="isActive(item.id) ? 'opacity-90' : 'opacity-40'"
          />
          <span
            class="relative block rounded-full border border-obsidian transition-all duration-200"
            :class="
              isActive(item.id)
                ? 'w-3 h-3 bg-primary-hover shadow-[0_0_12px_rgb(var(--color-primary)/0.9)]'
                : 'w-2.5 h-2.5 bg-primary'
            "
          />
        </button>
      </div>

      <!-- Grid 2x2 de etiquetas sincronizado -->
      <div class="grid grid-cols-2 gap-3">
        <button
          v-for="item in callouts"
          :key="`mob-card-${item.id}`"
          type="button"
          class="text-left rounded-lg p-3 border backdrop-blur-md transition-all duration-200 focus:outline-none"
          :class="
            isActive(item.id)
              ? 'border-primary/80 bg-surface-container shadow-[0_0_20px_rgb(var(--color-primary)/0.2)] scale-[1.02]'
              : activeCallout
                ? 'opacity-65 border-outline-variant/25 bg-surface-container-low'
                : 'border-outline-variant/35 bg-surface-container-low/95'
          "
          @click="togglePin(item.id)"
        >
          <span class="block font-label-caps text-[8.5px] uppercase tracking-[0.12em] text-primary font-semibold">
            {{ item.badge }}
          </span>
          <span class="block font-body-sm text-xs font-semibold text-on-surface mt-0.5 leading-snug">
            {{ item.title }}
          </span>
          <span class="block font-body-sm text-[10.5px] text-silver-muted mt-0.5 leading-snug">
            {{ item.detail }}
          </span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
interface CalloutItem {
  id: string
  badge: string
  title: string
  detail: string
  anchor: { left: string; top: string }
  mobileAnchor: { left: string; top: string }
  cardEnd: { x: number; y: number }
  points: string
  positionClass: string
}

const callouts: CalloutItem[] = [
  {
    id: 'origin',
    badge: 'ORIGEN · ESTRICTA ALTURA',
    title: 'Jaltenango, Chiapas',
    detail: '1,300 – 1,600 msnm · Sierra Madre',
    anchor: { left: '43.4%', top: '57.7%' },
    mobileAnchor: { left: '37.6%', top: '59.6%' },
    cardEnd: { x: 188, y: 148 },
    points: '188,148 228,148 278,300',
    positionClass: 'left-0 top-[20.4%]',
  },
  {
    id: 'notes',
    badge: 'NOTAS DE CATA',
    title: 'Chocolate, Vainilla & Cítricos',
    detail: 'Taza limpia · Acidez cítrica brillante',
    anchor: { left: '63.1%', top: '60.4%' },
    mobileAnchor: { left: '74.7%', top: '62.7%' },
    cardEnd: { x: 452, y: 148 },
    points: '452,148 424,148 404,314',
    positionClass: 'right-0 top-[20.4%]',
  },
  {
    id: 'process',
    badge: '100% ARÁBIGO · EN GRANO',
    title: 'Proceso Lavado',
    detail: 'Granos seleccionados · Tueste fresco',
    anchor: { left: '44.1%', top: '66.3%' },
    mobileAnchor: { left: '38.9%', top: '69.5%' },
    cardEnd: { x: 188, y: 378 },
    points: '188,378 232,378 282,345',
    positionClass: 'left-0 top-[64.6%]',
  },
  {
    id: 'lot',
    badge: 'CONT. NETO 500 g',
    title: 'Lote 02122026',
    detail: 'Pref. 02-06-2027 · Micro-lote trazable',
    anchor: { left: '61.25%', top: '75.8%' },
    mobileAnchor: { left: '71.2%', top: '80.4%' },
    cardEnd: { x: 452, y: 378 },
    points: '452,378 418,378 392,394',
    positionClass: 'right-0 top-[64.6%]',
  },
]

const hoveredCallout = ref<string | null>(null)
const pinnedCallout = ref<string | null>(null)

const activeCallout = computed(() => hoveredCallout.value ?? pinnedCallout.value)

function isActive(id: string): boolean {
  return activeCallout.value === id
}

function setActive(id: string) {
  hoveredCallout.value = id
}

function clearActiveIfUnpinned(id: string) {
  if (hoveredCallout.value === id) {
    hoveredCallout.value = null
  }
}

function togglePin(id: string) {
  pinnedCallout.value = pinnedCallout.value === id ? null : id
}

function handleStageLeave() {
  hoveredCallout.value = null
}

function getLineOpacity(id: string): number {
  if (!activeCallout.value) return 0.35
  return activeCallout.value === id ? 0.95 : 0.15
}
</script>
