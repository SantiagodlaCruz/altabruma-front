<template>
  <section id="presentaciones" class="max-w-7xl mx-auto px-6 md:px-12">
    <div class="border-t border-outline-variant/20 pt-16 md:pt-20 space-y-12">
      <!-- Encabezado Editorial + Selector Interactivo de Gramaje -->
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
        <div class="max-w-xl space-y-3">
          <div class="flex items-center gap-3">
            <span class="w-8 h-px bg-primary"></span>
            <span class="font-label-caps text-[10px] uppercase tracking-[0.22em] text-primary">
              Nuestras Líneas
            </span>
          </div>
          <h2 class="font-headline-lg text-2xl sm:text-4xl text-on-surface font-normal tracking-tight">
            Tres formas de disfrutar <span class="italic font-playfair text-silver">Altabruma</span>.
          </h2>
          <p class="font-body-md text-body-md text-on-surface-variant font-light">
            Desde nuestro café molido tradicional para todos los días hasta grano entero de primera selección, disponible en tres gramajes.
          </p>
        </div>

        <!-- Selector Segmentado de Gramaje -->
        <div class="flex flex-col sm:items-end gap-2">
          <span class="font-label-caps text-[9.5px] uppercase tracking-[0.18em] text-outline">
            Elige el tamaño del empaque
          </span>
          <div
            class="inline-flex items-center p-1 rounded-lg bg-surface-container-lowest border border-outline-variant/30"
            role="radiogroup"
            aria-label="Seleccionar gramaje"
          >
            <button
              v-for="w in weights"
              :key="w.grams"
              type="button"
              role="radio"
              :aria-checked="selectedWeight === w.grams"
              @click="selectedWeight = w.grams"
              class="px-4 py-2 rounded font-label-caps text-[11px] uppercase tracking-wider transition-all duration-200 focus:outline-none"
              :class="
                selectedWeight === w.grams
                  ? 'bg-primary text-on-primary font-semibold shadow-sm'
                  : 'text-on-surface-variant hover:text-on-surface'
              "
            >
              {{ w.label }}
            </button>
          </div>
          <span class="font-body-sm text-[11px] text-silver-muted">
            Rendimiento estimado: <span class="text-on-surface font-medium">{{ currentWeightInfo.cups }}</span>
          </span>
        </div>
      </div>

      <!-- Grid Editorial de las 3 Líneas -->
      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
        <article
          v-for="(line, index) in coffeeLines"
          :key="line.id"
          class="group relative flex flex-col justify-between rounded-xl p-7 lg:p-8 border transition-all duration-300"
          :class="
            line.featured
              ? 'bg-surface-container/90 border-primary/40 hover:border-primary/80 shadow-xl'
              : 'bg-surface-container-low/80 border-outline-variant/25 hover:border-outline-variant/60 hover:bg-surface-container/70'
          "
        >
          <!-- Acento superior sutil en la línea destacada -->
          <div
            v-if="line.featured"
            class="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent"
          />

          <div class="space-y-5">
            <!-- Número + Tag de categoría -->
            <div class="flex items-center justify-between gap-2">
              <span class="font-label-numeric text-xs text-outline">0{{ index + 1 }}</span>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-[0.14em] px-2.5 py-1 rounded border"
                :class="
                  line.featured
                    ? 'bg-primary/15 text-primary border-primary/30'
                    : 'bg-surface-container-lowest text-silver-muted border-outline-variant/25'
                "
              >
                {{ line.tag }}
              </span>
            </div>

            <!-- Título y Subtítulo -->
            <div class="space-y-1.5">
              <h3 class="font-headline-md text-xl lg:text-2xl text-on-surface font-normal">
                {{ line.name }}
              </h3>
              <p class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary">
                {{ line.format }}
              </p>
            </div>

            <!-- Descripción -->
            <p class="font-body-sm text-body-sm text-on-surface-variant font-light leading-relaxed">
              {{ line.description }}
            </p>

            <!-- Atributos clave -->
            <ul class="pt-3 border-t border-outline-variant/20 space-y-2 text-xs text-silver">
              <li
                v-for="highlight in line.highlights"
                :key="highlight"
                class="flex items-center gap-2.5"
              >
                <span class="w-1 h-1 rounded-full bg-primary shrink-0"></span>
                <span>{{ highlight }}</span>
              </li>
            </ul>
          </div>

          <!-- Pie de tarjeta con gramaje activo y enlace -->
          <div class="pt-7 mt-7 border-t border-outline-variant/20 flex items-center justify-between gap-4">
            <div>
              <span class="block font-label-caps text-[9px] uppercase tracking-wider text-outline">
                Presentación
              </span>
              <span class="font-label-numeric text-sm font-semibold text-on-surface">
                {{ currentWeightInfo.label }}
              </span>
            </div>

            <NuxtLink
              to="/tienda"
              class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider transition-colors duration-200"
              :class="
                line.featured
                  ? 'text-primary hover:text-primary-hover'
                  : 'text-silver group-hover:text-primary'
              "
            >
              <span>Ordenar</span>
              <span class="material-symbols-outlined text-sm transition-transform duration-200 group-hover:translate-x-0.5">
                arrow_forward
              </span>
            </NuxtLink>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
interface WeightOption {
  grams: 250 | 500 | 1000
  label: string
  cups: string
}

interface CoffeeLine {
  id: string
  name: string
  format: string
  tag: string
  description: string
  highlights: string[]
  featured?: boolean
}

const weights: WeightOption[] = [
  { grams: 250, label: '250 g', cups: '~16 tazas' },
  { grams: 500, label: '500 g', cups: '~33 tazas' },
  { grams: 1000, label: '1 kg', cups: '~66 tazas' },
]

const selectedWeight = ref<250 | 500 | 1000>(500)

const currentWeightInfo = computed(
  () => weights.find((w) => w.grams === selectedWeight.value) ?? weights[1]
)

const coffeeLines: CoffeeLine[] = [
  {
    id: 'tradicional',
    name: 'Café Tradicional',
    format: 'Café Molido',
    tag: 'Uso diario',
    description:
      'Nuestra opción más accesible para disfrutar todos los días. Café molido con balance agradable, aroma constante y excelente rendimiento.',
    highlights: [
      'Molido listo para cafetera o prensa',
      'Sabor equilibrado y suave',
      'Disponible en 250 g, 500 g y 1 kg',
    ],
  },
  {
    id: 'molido-premium',
    name: 'Molido Premium',
    format: 'Primera Selección · Molido',
    tag: 'Listo para preparar',
    description:
      'Elaborado con granos de primera selección recién molidos. Conserva la dulzura natural y las notas limpias del origen sin necesidad de molino en casa.',
    highlights: [
      'Grano de primera selección lavado',
      'Notas a chocolate, vainilla y cítricos',
      'Disponible en 250 g, 500 g y 1 kg',
    ],
  },
  {
    id: 'grano-primera',
    name: 'En Grano de Primera',
    format: 'Grano Entero · Primera Selección',
    tag: 'Máxima frescura',
    featured: true,
    description:
      'Nuestra presentación insignia en grano entero 100% arábigo. Muele justo antes de preparar para liberar todo el aroma y carácter de la altura.',
    highlights: [
      'Grano entero seleccionado a mano',
      'Ideal para espresso, V60 o prensa',
      'Disponible en 250 g, 500 g y 1 kg',
    ],
  },
]
</script>
