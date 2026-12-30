<template>
  <div class="max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-16 space-y-12">
    <!-- Encabezado Editorial de Tienda -->
    <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-outline-variant/20 pb-8">
      <div class="space-y-3 max-w-2xl">
        <div class="flex items-center gap-3">
          <span class="w-8 h-px bg-primary"></span>
          <span class="font-label-caps text-[10px] uppercase tracking-[0.22em] text-primary">
            Tienda en Línea &bull; Compra Directa
          </span>
        </div>
        <h1 class="font-headline-xl text-3xl sm:text-5xl text-on-surface font-normal tracking-tight">
          Selección de <span class="italic text-primary font-playfair">Especialidad</span>.
        </h1>
        <p class="font-body-md text-body-md text-on-surface-variant font-light">
          Elige tu línea y presentación en 250 g, 500 g o 1 kg. Puedes finalizar tu pedido como invitado sin crear una cuenta previa.
        </p>
      </div>

      <!-- Indicador de Modo Invitado / Cuenta Activa + Acceso rápido a Bolsa -->
      <div class="flex flex-wrap items-center gap-3">
        <div
          v-if="!authStore.isAuthenticated"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/25 text-xs text-silver-muted"
        >
          <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
          <span>Comprando como <strong class="text-on-surface">Invitado</strong></span>
        </div>

        <button
          v-if="cartStore.itemsCount > 0"
          type="button"
          class="theme-btn-primary px-5 py-2.5"
          @click="cartStore.openDrawer()"
        >
          <span class="material-symbols-outlined text-base">shopping_bag</span>
          <span>Ver Bolsa ({{ cartStore.itemsCount }})</span>
        </button>
      </div>
    </div>

    <!-- Selector Principal Global: Compra Normal vs Suscripción (-10%) -->
    <section
      v-if="!pending && !fetchError"
      class="space-y-4"
      aria-label="Modalidad de compra"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="space-y-1">
          <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-outline block">
            Modalidad de compra
          </span>
          <p class="text-xs text-silver-muted">
            {{
              globalPurchaseMode === 'subscription'
                ? 'Estás viendo precios con 10% de descuento por suscripción automática.'
                : 'Compra por única ocasión sin cargos recurrentes.'
            }}
          </p>
        </div>

        <div
          class="inline-flex items-center p-1 rounded-xl bg-surface-container-lowest border border-outline-variant/30 self-start sm:self-auto"
          role="tablist"
          aria-label="Elegir entre compra normal o suscripción"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="globalPurchaseMode === 'one_time'"
            class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg font-label-caps text-[10.5px] uppercase tracking-[0.14em] transition-all duration-200 focus:outline-none"
            :class="
              globalPurchaseMode === 'one_time'
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-silver-muted hover:text-on-surface'
            "
            @click="globalPurchaseMode = 'one_time'"
          >
            <span class="material-symbols-outlined text-[16px]">shopping_bag</span>
            <span>Compra Normal</span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="globalPurchaseMode === 'subscription'"
            class="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-lg font-label-caps text-[10.5px] uppercase tracking-[0.14em] transition-all duration-200 focus:outline-none"
            :class="
              globalPurchaseMode === 'subscription'
                ? 'bg-primary text-on-primary font-semibold shadow-sm'
                : 'text-silver-muted hover:text-on-surface'
            "
            @click="globalPurchaseMode = 'subscription'"
          >
            <span class="material-symbols-outlined text-[16px]">autorenew</span>
            <span>Suscripción</span>
            <span
              class="text-[9px] px-1.5 py-0.5 rounded-full font-bold"
              :class="
                globalPurchaseMode === 'subscription'
                  ? 'bg-on-primary/15 text-on-primary'
                  : 'bg-primary/15 text-primary border border-primary/30'
              "
            >
              -10%
            </span>
          </button>
        </div>
      </div>

      <!-- Aviso destacado y selector de frecuencia cuando está en Suscripción -->
      <div
        v-if="globalPurchaseMode === 'subscription'"
        class="theme-card p-5 sm:p-6 border-primary/50 bg-primary/10 space-y-4 relative overflow-hidden"
      >
        <div class="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div class="flex items-start gap-3.5 max-w-2xl">
            <div class="w-10 h-10 rounded-full bg-primary/15 border border-primary/40 flex items-center justify-center text-primary shrink-0">
              <span class="material-symbols-outlined text-xl">autorenew</span>
            </div>
            <div class="space-y-1">
              <p class="font-label-caps text-[10.5px] uppercase tracking-[0.16em] text-primary font-semibold">
                Modo Suscripción activo &bull;
                {{
                  hasFirstCycleDiscount
                    ? '10% de descuento permanente'
                    : 'Precio regular en 1.ª entrega · -10% desde 2.ª entrega'
                }}
              </p>
              <p class="text-xs text-on-surface leading-relaxed">
                Se realizará un <strong>cobro automático con tarjeta cada {{ globalSubscriptionInterval }} días</strong>. Requiere cuenta registrada y pago exclusivo con tarjeta. Puedes pausar, ajustar o cancelar cuando lo necesites desde Mi Cuenta.
              </p>
            </div>
          </div>

          <div class="flex flex-col sm:items-end gap-2 shrink-0">
            <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
              Frecuencia de envío y cobro
            </span>
            <div class="flex flex-wrap gap-1.5">
              <button
                v-for="days in ([7, 14, 21, 30] as const)"
                :key="days"
                type="button"
                class="px-3 py-1.5 rounded-lg text-[11px] font-label-numeric border transition-colors"
                :class="
                  globalSubscriptionInterval === days
                    ? 'bg-primary text-on-primary border-primary font-semibold'
                    : 'bg-surface-container-lowest/90 text-silver hover:text-on-surface border-outline-variant/35'
                "
                @click="globalSubscriptionInterval = days"
              >
                Cada {{ days }} días
              </button>
            </div>
          </div>
        </div>

        <!-- Regla 4: Cuenta requerida para invitados -->
        <div
          v-if="!authStore.isAuthenticated"
          class="pt-3 border-t border-primary/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
        >
          <p class="text-silver leading-relaxed flex items-center gap-2">
            <span class="material-symbols-outlined text-base text-primary shrink-0">lock</span>
            <span>Para suscribirte necesitas iniciar sesión o crear tu cuenta. Las suscripciones solo admiten pago con tarjeta.</span>
          </p>
          <NuxtLink
            to="/login?redirect=/tienda"
            class="theme-btn-secondary px-4 py-2 text-[11px] shrink-0"
          >
            Ingresar / Crear Cuenta
          </NuxtLink>
        </div>

        <!-- Regla Anti-Abuso estilo Amazon -->
        <div
          v-else-if="!hasFirstCycleDiscount"
          class="pt-3 border-t border-primary/25 flex items-start gap-2.5 text-xs text-primary"
        >
          <span class="material-symbols-outlined text-base shrink-0 mt-0.5">info</span>
          <p class="leading-relaxed">
            <strong>Aviso de beneficio por re-suscripción:</strong> Debido a una cancelación previa antes de completar 2 entregas, tu primera entrega se cobrará a precio regular y el <strong>10% de descuento</strong> se activará automáticamente a partir de tu 2.ª entrega.
          </p>
        </div>
      </div>
    </section>

    <!-- Estado de Carga -->
    <div v-if="pending" class="grid grid-cols-1 md:grid-cols-2 gap-8">
      <div
        v-for="n in 2"
        :key="n"
        class="theme-card p-8 h-[420px] animate-pulse flex flex-col justify-between"
      >
        <div class="space-y-4">
          <div class="h-4 w-28 bg-surface-container-highest rounded"></div>
          <div class="h-8 w-3/4 bg-surface-container-highest rounded"></div>
          <div class="h-16 w-full bg-surface-container-highest rounded"></div>
        </div>
        <div class="h-12 w-full bg-surface-container-highest rounded"></div>
      </div>
    </div>

    <!-- Error de Carga -->
    <div
      v-else-if="fetchError"
      class="theme-card p-8 text-center space-y-4 max-w-lg mx-auto"
    >
      <span class="material-symbols-outlined text-3xl text-error">cloud_off</span>
      <h2 class="font-headline-md text-xl text-on-surface">No se pudo cargar el catálogo</h2>
      <p class="text-xs text-silver-muted leading-relaxed">
        Verifica que el servidor de la API esté ejecutándose e intenta nuevamente.
      </p>
      <button type="button" class="theme-btn-secondary px-6 py-3" @click="() => refresh()">
        Reintentar
      </button>
    </div>

    <!-- Catálogo de Productos Reales -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10">
      <article
        v-for="product in products"
        :key="product.id"
        class="theme-card overflow-hidden flex flex-col justify-between relative"
      >
        <div
          v-if="product.is_featured"
          class="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/80 to-transparent"
        />

        <!-- Cabecera Visual + Info Principal -->
        <div class="p-6 sm:p-8 space-y-6">
          <div class="flex flex-col sm:flex-row gap-6 items-start">
            <!-- Visual del Producto -->
            <div
              class="w-full sm:w-40 h-48 shrink-0 rounded-xl bg-surface-container-lowest border border-outline-variant/25 flex items-center justify-center p-3 relative overflow-hidden"
            >
              <div class="absolute inset-0 bg-primary/5 pointer-events-none" />
              <img
                v-if="product.images?.length"
                :src="product.images[0].url"
                :alt="product.name"
                class="w-full h-full object-contain relative z-10"
              />
              <img
                v-else-if="product.product_type === 'coffee'"
                src="/images/altabruma-bag-500g.png"
                :alt="product.name"
                width="768"
                height="1024"
                class="w-full h-full object-contain drop-shadow-[0_12px_18px_rgba(0,0,0,0.8)] relative z-10"
              />
              <div v-else class="flex flex-col items-center gap-2 text-primary/80 relative z-10">
                <span class="material-symbols-outlined text-5xl">coffee_maker</span>
                <span class="font-label-caps text-[9px] uppercase tracking-widest text-outline">
                  Equipamiento
                </span>
              </div>
            </div>

            <!-- Título y Etiquetas -->
            <div class="flex-1 space-y-3">
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="font-label-caps text-[9.5px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded border"
                  :class="
                    product.tax_rate === 0
                      ? 'bg-primary/15 text-primary border-primary/30'
                      : 'bg-surface-container-highest text-silver-muted border-outline-variant/25'
                  "
                >
                  {{ product.tax_rate === 0 ? 'IVA 0% Café' : `IVA ${product.tax_rate}% incl.` }}
                </span>
                <span
                  v-if="product.sca_score"
                  class="font-label-caps text-[9.5px] uppercase tracking-[0.14em] px-2.5 py-0.5 rounded bg-surface-container-lowest text-silver border border-outline-variant/25"
                >
                  {{ product.sca_score }} pts SCA
                </span>
                <span
                  v-if="product.origin"
                  class="font-label-caps text-[9.5px] uppercase tracking-[0.14em] text-silver-muted"
                >
                  {{ product.origin.state }}
                </span>
              </div>

              <h2 class="font-headline-md text-2xl text-on-surface font-normal leading-snug">
                {{ product.name }}
              </h2>

              <p class="font-body-sm text-xs text-on-surface-variant font-light leading-relaxed">
                {{ product.short_description || product.description }}
              </p>

              <!-- Notas de cata si existen -->
              <div v-if="product.tasting_notes?.length" class="flex flex-wrap gap-1.5 pt-1">
                <span
                  v-for="note in product.tasting_notes"
                  :key="note"
                  class="text-[10.5px] px-2.5 py-0.5 rounded-full bg-surface-container-lowest border border-outline-variant/25 text-silver"
                >
                  {{ note }}
                </span>
              </div>
            </div>
          </div>

          <!-- Selector de Presentación -->
          <div v-if="product.variants.length" class="space-y-2.5 pt-4 border-t border-outline-variant/20">
            <div class="flex items-center justify-between">
              <span class="font-label-caps text-[10px] uppercase tracking-[0.16em] text-outline">
                Presentación
              </span>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                v-for="variant in product.variants"
                :key="variant.id"
                type="button"
                :disabled="!variant.is_active"
                class="text-left p-3 rounded-lg border transition-all duration-200 focus:outline-none"
                :class="
                  selectedVariants[product.id] === variant.id
                    ? 'bg-surface-container border-primary/80 shadow-sm'
                    : 'bg-surface-container-lowest/80 border-outline-variant/30 hover:border-outline'
                "
                @click="selectedVariants[product.id] = variant.id"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-xs font-medium text-on-surface">
                    {{ variant.presentation_label }}
                  </span>
                  <div class="text-right shrink-0">
                    <span class="font-label-numeric text-xs font-semibold text-primary block">
                      {{ formatMxn(getVariantDisplayPrice(product, variant)) }}
                    </span>
                    <span
                      v-if="isProductSubscribed(product) && hasFirstCycleDiscount"
                      class="font-label-numeric text-[10px] text-outline line-through block"
                    >
                      {{ formatMxn(variant.pricing.unit_price_mxn) }}
                    </span>
                  </div>
                </div>
                <span class="block text-[10px] text-silver-muted mt-0.5">
                  {{ variant.grind_type?.name || variant.fulfillment_label }}
                </span>
              </button>
            </div>
          </div>

          <!-- Error específico del producto -->
          <div
            v-if="productErrors[product.id]"
            class="rounded p-3 bg-error-container/30 border border-error/40 text-error text-xs flex items-start gap-2"
          >
            <span class="material-symbols-outlined text-base shrink-0">error</span>
            <span class="flex-1">{{ productErrors[product.id] }}</span>
          </div>
        </div>

        <!-- Pie de Tarjeta: Precio Final + Cantidad + Botón Agregar -->
        <div class="px-6 sm:px-8 py-5 bg-surface-container-lowest/80 border-t border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span class="block font-label-caps text-[9px] uppercase tracking-wider text-outline">
              <template v-if="isProductSubscribed(product)">
                {{
                  hasFirstCycleDiscount
                    ? `Suscripción · Cada ${globalSubscriptionInterval} días (-${product.subscription_discount_percent || 10}%)`
                    : `1.ª entrega precio regular · -${product.subscription_discount_percent || 10}% desde 2.ª entrega`
                }}
              </template>
              <template v-else>
                Precio por unidad
              </template>
            </span>
            <div class="flex items-baseline gap-2">
              <span class="font-numeric text-2xl text-primary font-semibold tracking-tight">
                {{ formatMxn(getDisplayUnitPrice(product)) }}
              </span>
              <span
                v-if="isProductSubscribed(product) && hasFirstCycleDiscount && getSelectedVariant(product)"
                class="text-xs text-outline line-through"
              >
                {{ formatMxn(getSelectedVariant(product)!.pricing.base_price_mxn) }}
              </span>
            </div>
          </div>

          <div class="flex items-center gap-3">
            <!-- Selector Cantidad -->
            <div class="inline-flex items-center rounded border border-outline-variant/35 bg-surface-container-lowest h-11">
              <button
                type="button"
                class="w-9 h-full flex items-center justify-center text-silver hover:text-primary"
                aria-label="Menos"
                @click="decrementQuantity(product.id)"
              >
                &minus;
              </button>
              <span class="px-3 text-xs font-label-numeric text-on-surface">
                {{ quantities[product.id] ?? 1 }}
              </span>
              <button
                type="button"
                class="w-9 h-full flex items-center justify-center text-silver hover:text-primary"
                aria-label="Más"
                @click="incrementQuantity(product.id)"
              >
                +
              </button>
            </div>

            <button
              type="button"
              :disabled="addingProductId === product.id || !getSelectedVariant(product)"
              class="theme-btn-primary px-6 h-11 flex-1 sm:flex-initial"
              @click="handleAddToCart(product)"
            >
              <span class="material-symbols-outlined text-base">
                {{ isProductSubscribed(product) ? 'autorenew' : 'add_shopping_cart' }}
              </span>
              <span>
                {{
                  addingProductId === product.id
                    ? 'Agregando...'
                    : isProductSubscribed(product)
                      ? hasFirstCycleDiscount
                        ? 'Suscribirme (-10%)'
                        : 'Suscribirme (10% en 2.ª entrega)'
                      : 'Agregar a la Bolsa'
                }}
              </span>
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { CatalogProduct, ProductVariant } from '~/types/shop'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'

useHead({
  title: 'Tienda · ALTABRUMA Café de Estricta Altura',
  meta: [
    {
      name: 'description',
      content: 'Compra café chiapaneco de estricta altura en compra normal o suscripción mensual con 10% de descuento. Envío gratis desde $999 MXN.',
    },
  ],
})

const api = useApi()
const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()

const subscriptionEligibility = computed(() => authStore.user?.subscription_eligibility ?? null)
const hasFirstCycleDiscount = computed(
  () => !authStore.isAuthenticated || (subscriptionEligibility.value?.has_first_cycle_discount ?? true)
)

const { data, pending, error: fetchError, refresh } = await useAsyncData(
  'storefront-catalog-products',
  () => api.get<{ data: CatalogProduct[] }>('/catalog/products')
)

const products = computed(() => data.value?.data ?? [])

const globalPurchaseMode = ref<'one_time' | 'subscription'>('one_time')
const globalSubscriptionInterval = ref<7 | 14 | 21 | 30>(30)

const selectedVariants = reactive<Record<number, number>>({})
const quantities = reactive<Record<number, number>>({})
const productErrors = reactive<Record<number, string | null>>({})
const addingProductId = ref<number | null>(null)

watch(
  products,
  (list) => {
    for (const product of list) {
      if (!selectedVariants[product.id] && product.variants.length > 0) {
        selectedVariants[product.id] = product.variants[0].id
      }
      if (!quantities[product.id]) {
        quantities[product.id] = 1
      }
    }
  },
  { immediate: true }
)

function getSelectedVariant(product: CatalogProduct): ProductVariant | undefined {
  const variantId = selectedVariants[product.id]
  return product.variants.find((v) => v.id === variantId) ?? product.variants[0]
}

function isProductSubscribed(product: CatalogProduct): boolean {
  return globalPurchaseMode.value === 'subscription' && product.allow_subscription
}

function getVariantDisplayPrice(product: CatalogProduct, variant: ProductVariant): number {
  const base = variant.pricing.unit_price_mxn
  if (isProductSubscribed(product) && hasFirstCycleDiscount.value) {
    const pct = product.subscription_discount_percent > 0 ? product.subscription_discount_percent : 10
    return Math.round(base * (1 - pct / 100) * 100) / 100
  }
  return base
}

function getDisplayUnitPrice(product: CatalogProduct): number {
  const variant = getSelectedVariant(product)
  if (!variant) return 0
  return getVariantDisplayPrice(product, variant)
}

function incrementQuantity(productId: number) {
  quantities[productId] = (quantities[productId] ?? 1) + 1
}

function decrementQuantity(productId: number) {
  const current = quantities[productId] ?? 1
  if (current > 1) {
    quantities[productId] = current - 1
  }
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

async function handleAddToCart(product: CatalogProduct) {
  const variant = getSelectedVariant(product)
  if (!variant) return

  const isSub = isProductSubscribed(product)
  if (isSub && !authStore.isAuthenticated) {
    await router.push('/login?redirect=/tienda')
    return
  }

  productErrors[product.id] = null
  addingProductId.value = product.id

  try {
    await cartStore.addItem({
      productVariantId: variant.id,
      quantity: quantities[product.id] ?? 1,
      isSubscription: isSub,
      subscriptionIntervalDays: isSub ? globalSubscriptionInterval.value : null,
    })
  } catch (err: any) {
    productErrors[product.id] =
      cartStore.error || 'No se pudo agregar el producto a tu bolsa.'
  } finally {
    addingProductId.value = null
  }
}
</script>
