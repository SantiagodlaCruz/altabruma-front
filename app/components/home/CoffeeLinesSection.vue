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
          :style="cardCursorStyle(line.id)"
          class="group relative overflow-hidden flex flex-col justify-between rounded-xl p-7 lg:p-8 border transition-all duration-300 ease-out will-change-transform"
          :class="cardContainerClasses(line)"
          @mouseenter="handleCardMouseMove(line.id, $event)"
          @mousemove="handleCardMouseMove(line.id, $event)"
          @mouseleave="handleCardLeave(line.id)"
        >
          <!-- Capa atmosférica: halo de crema/espuma bajo el cursor + vapor ascendente (100% CSS gradient, compatible Safari/Chrome) -->
          <div
            class="absolute inset-0 pointer-events-none z-0 transition-opacity duration-500 ease-out"
            :class="hoveredCardId === line.id ? 'opacity-100' : 'opacity-0'"
            aria-hidden="true"
          >
            <!-- Halo dinámico tipo crema/espuma que sigue al cursor -->
            <div class="coffee-crema-spotlight absolute inset-0" />

            <!-- Borde superior aterciopelado tipo crema caliente -->
            <div class="coffee-crema-rim absolute inset-x-0 top-0 h-28" />

            <!-- Columnas orgánicas de vapor/espuma ascendiendo -->
            <span class="coffee-vapor-plume coffee-vapor-plume-1" />
            <span class="coffee-vapor-plume coffee-vapor-plume-2" />
            <span class="coffee-vapor-plume coffee-vapor-plume-3" />
            <span class="coffee-vapor-plume coffee-vapor-plume-4" />
          </div>

          <!-- Acento superior sutil en la tarjeta activa o destacada en reposo -->
          <div
            v-if="hoveredCardId === line.id || (!hoveredCardId && line.featured)"
            class="absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent z-20 pointer-events-none transition-opacity duration-300"
          />

          <div class="relative z-10 space-y-5">
            <!-- Número + Tag de categoría -->
            <div class="flex items-center justify-between gap-2">
              <span
                class="font-label-numeric text-xs transition-colors duration-200"
                :class="hoveredCardId === line.id ? 'text-primary font-semibold' : 'text-outline'"
              >
                0{{ index + 1 }}
              </span>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-[0.14em] px-2.5 py-1 rounded border transition-all duration-200"
                :class="
                  hoveredCardId === line.id || (!hoveredCardId && line.featured)
                    ? 'bg-primary/15 text-primary border-primary/35'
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

          <!-- Pie de tarjeta con gramaje activo, precio en vivo y botón Ordenar -->
          <div class="relative z-10 pt-7 mt-7 border-t border-outline-variant/20 flex items-center justify-between gap-4">
            <div>
              <span class="block font-label-caps text-[9px] uppercase tracking-wider text-outline">
                Presentación
              </span>
              <span class="font-label-numeric text-sm font-semibold text-on-surface">
                {{ currentWeightInfo.label }}
                <template v-if="getVariantForLine(line)">
                  <span class="text-outline-variant mx-1">&middot;</span>
                  <span class="text-primary">{{ formatMxn(getVariantForLine(line)!.pricing.unit_price_mxn) }}</span>
                </template>
              </span>
            </div>

            <button
              type="button"
              :disabled="addingLineId !== null"
              class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider transition-colors duration-200 disabled:opacity-60 focus:outline-none"
              :class="
                hoveredCardId === line.id || (!hoveredCardId && line.featured)
                  ? 'text-primary hover:text-primary-hover font-semibold'
                  : 'text-silver group-hover:text-primary'
              "
              @click="orderLine(line)"
            >
              <span>{{ addingLineId === line.id ? 'Agregando...' : 'Ordenar' }}</span>
              <span
                class="material-symbols-outlined text-sm transition-transform duration-200"
                :class="hoveredCardId === line.id ? 'translate-x-1' : 'group-hover:translate-x-0.5'"
              >
                arrow_forward
              </span>
            </button>
          </div>
        </article>
      </div>

      <p
        v-if="orderError"
        class="text-center text-xs text-error pt-1"
      >
        {{ orderError }}
      </p>
    </div>
  </section>
</template>

<script setup lang="ts">
import { useCartStore } from '~/stores/cart'
import type { CatalogProduct, ProductVariant } from '~/types/shop'

interface WeightOption {
  grams: 250 | 500 | 1000
  label: string
  cups: string
}

interface CoffeeLine {
  id: string
  productSlug: string
  name: string
  format: string
  tag: string
  description: string
  highlights: string[]
  featured?: boolean
}

const api = useApi()
const router = useRouter()
const cartStore = useCartStore()

const { data: catalogData } = await useAsyncData('home-coffee-lines-catalog', () =>
  api.get<{ data: CatalogProduct[] }>('/catalog/products')
)

const catalogProducts = computed(() => catalogData.value?.data ?? [])

const weights: WeightOption[] = [
  { grams: 250, label: '250 g', cups: '~16 tazas' },
  { grams: 500, label: '500 g', cups: '~33 tazas' },
  { grams: 1000, label: '1 kg', cups: '~66 tazas' },
]

const selectedWeight = ref<250 | 500 | 1000>(500)
const addingLineId = ref<string | null>(null)
const orderError = ref<string | null>(null)

const hoveredCardId = ref<string | null>(null)
const cursorPos = reactive<Record<string, { x: number; y: number }>>({})

const currentWeightInfo = computed(
  () => weights.find((w) => w.grams === selectedWeight.value) ?? weights[1]
)

function getVariantForLine(line: CoffeeLine): ProductVariant | null {
  const product = catalogProducts.value.find((p) => p.slug === line.productSlug)
  if (!product) return null
  return (
    product.variants.find(
      (v) => v.is_active && Math.round(Number(v.weight_grams)) === selectedWeight.value
    ) ?? null
  )
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

async function orderLine(line: CoffeeLine) {
  if (addingLineId.value) return
  orderError.value = null

  const variant = getVariantForLine(line)
  if (!variant) {
    await router.push('/tienda')
    return
  }

  addingLineId.value = line.id
  try {
    await cartStore.addItem({
      productVariantId: variant.id,
      quantity: 1,
    })
    await router.push('/tienda')
  } catch {
    orderError.value = cartStore.error || 'No se pudo agregar a la bolsa. Intenta desde la tienda.'
    await router.push('/tienda')
  } finally {
    addingLineId.value = null
  }
}

function handleCardMouseMove(id: string, event: MouseEvent) {
  const el = event.currentTarget as HTMLElement | null
  if (!el) return
  const rect = el.getBoundingClientRect()
  hoveredCardId.value = id
  cursorPos[id] = {
    x: Math.round(event.clientX - rect.left),
    y: Math.round(event.clientY - rect.top),
  }
}

function handleCardLeave(id: string) {
  if (hoveredCardId.value === id) {
    hoveredCardId.value = null
  }
}

function cardCursorStyle(id: string): Record<string, string> {
  const pos = cursorPos[id] ?? { x: 180, y: 180 }
  return {
    '--mx': `${pos.x}px`,
    '--my': `${pos.y}px`,
  }
}

function cardContainerClasses(line: CoffeeLine): string {
  if (hoveredCardId.value === line.id) {
    return '-translate-y-1.5 bg-surface-container/95 border-primary/85 shadow-[0_22px_50px_-14px_rgba(208,172,84,0.28)]'
  }

  if (hoveredCardId.value !== null) {
    return 'opacity-75 border-outline-variant/20 bg-surface-container-low/70'
  }

  return line.featured
    ? 'bg-surface-container/90 border-primary/40 shadow-xl'
    : 'bg-surface-container-low/80 border-outline-variant/25'
}

const coffeeLines: CoffeeLine[] = [
  {
    id: 'tradicional',
    productSlug: 'cafe-tradicional',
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
    productSlug: 'cafe-molido-premium',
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
    productSlug: 'cafe-premium-en-grano',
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

<style scoped>
.coffee-crema-spotlight {
  background: radial-gradient(
    260px circle at var(--mx, 50%) var(--my, 50%),
    rgba(243, 224, 178, 0.16) 0%,
    rgba(208, 172, 84, 0.10) 38%,
    rgba(208, 172, 84, 0.03) 65%,
    transparent 82%
  );
}

.coffee-crema-rim {
  background: radial-gradient(
    ellipse 85% 90% at 50% 0%,
    rgba(243, 224, 178, 0.14) 0%,
    rgba(208, 172, 84, 0.05) 48%,
    transparent 80%
  );
}

.coffee-vapor-plume {
  position: absolute;
  bottom: -20%;
  border-radius: 9999px;
  pointer-events: none;
  will-change: transform, opacity;
  background: radial-gradient(
    ellipse at center,
    rgba(243, 224, 178, 0.14) 0%,
    rgba(223, 190, 107, 0.07) 42%,
    rgba(200, 198, 197, 0.02) 70%,
    transparent 88%
  );
  animation: coffee-vapor-rise 5.4s ease-in-out infinite;
}

.coffee-vapor-plume-1 {
  left: 8%;
  width: 48%;
  height: 56%;
  animation-duration: 5.2s;
  animation-delay: 0s;
}

.coffee-vapor-plume-2 {
  left: 34%;
  width: 52%;
  height: 62%;
  animation-duration: 6.1s;
  animation-delay: -1.7s;
}

.coffee-vapor-plume-3 {
  left: 52%;
  width: 44%;
  height: 52%;
  animation-duration: 4.9s;
  animation-delay: -3.1s;
}

.coffee-vapor-plume-4 {
  left: 20%;
  width: 58%;
  height: 46%;
  animation-duration: 6.6s;
  animation-delay: -4.2s;
}

@keyframes coffee-vapor-rise {
  0% {
    opacity: 0;
    transform: translate3d(0, 18%, 0) scale(0.88);
  }
  25% {
    opacity: 0.9;
    transform: translate3d(10px, -18%, 0) scale(1);
  }
  60% {
    opacity: 0.75;
    transform: translate3d(-12px, -68%, 0) scale(1.12);
  }
  100% {
    opacity: 0;
    transform: translate3d(6px, -130%, 0) scale(1.24);
  }
}

@media (prefers-reduced-motion: reduce) {
  .coffee-vapor-plume {
    animation: none;
    opacity: 0.35;
    transform: translate3d(0, -35%, 0);
  }
}
</style>
