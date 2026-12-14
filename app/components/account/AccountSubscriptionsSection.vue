<template>
  <div class="space-y-6">
    <!-- Encabezado -->
    <div class="theme-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative overflow-hidden">
      <div class="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary/70 to-transparent" />
      <div class="space-y-1">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Club de Tueste &bull; 10% de Descuento
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Mis Suscripciones
        </h2>
        <p class="text-xs text-silver-muted">
          Recibe tu café recién tostado con la frecuencia que prefieras, pausa o modifica cuando lo necesites.
        </p>
      </div>

      <button
        type="button"
        class="shrink-0"
        :class="showConfigurator ? 'theme-btn-secondary px-5 py-2.5 text-xs' : 'theme-btn-primary px-6 py-3 text-xs'"
        @click="toggleConfigurator"
      >
        <span class="material-symbols-outlined text-base">{{ showConfigurator ? 'close' : 'autorenew' }}</span>
        <span>{{ showConfigurator ? 'Cerrar Configurador' : 'Nueva Suscripción' }}</span>
      </button>
    </div>

    <!-- Mensajes de estado -->
    <div
      v-if="feedbackSuccess"
      class="rounded-lg p-3.5 bg-primary/15 border border-primary/40 text-primary text-xs flex items-center gap-2.5"
    >
      <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
      <span class="flex-1">{{ feedbackSuccess }}</span>
    </div>

    <div
      v-if="feedbackError"
      class="rounded-lg p-3.5 bg-error-container/30 border border-error/40 text-error text-xs flex items-center gap-2.5"
    >
      <span class="material-symbols-outlined text-base shrink-0">error</span>
      <span class="flex-1">{{ feedbackError }}</span>
    </div>

    <!-- Cargando -->
    <div v-if="isLoading" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando tus suscripciones y opciones de café...
    </div>

    <template v-else>
      <!-- Configurador de Nueva Suscripción -->
      <section
        v-if="showConfigurator"
        class="theme-card p-6 sm:p-8 space-y-7 border-primary/35"
      >
        <div class="border-b border-outline-variant/20 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
              Configurar Entrega Programada
            </span>
            <h3 class="font-headline-md text-xl text-on-surface font-normal">
              {{
                hasFirstCycleDiscount
                  ? 'Arma tu Suscripción (-10% Permanente)'
                  : 'Arma tu Suscripción (10% desde 2.ª entrega)'
              }}
            </h3>
          </div>
          <span class="font-label-caps text-[10px] uppercase tracking-wider px-3 py-1 rounded-full bg-primary/15 text-primary border border-primary/35 font-semibold self-start sm:self-center">
            Sin plazos forzosos &bull; Solo tarjeta
          </span>
        </div>

        <!-- Aviso Anti-Abuso estilo Amazon -->
        <div
          v-if="!hasFirstCycleDiscount"
          class="rounded-lg p-3.5 bg-primary/10 border border-primary/35 text-xs text-primary flex items-start gap-2.5"
        >
          <span class="material-symbols-outlined text-base shrink-0 mt-0.5">info</span>
          <p class="leading-relaxed">
            <strong>Re-suscripción tras cancelación temprana:</strong> Como cancelaste una suscripción previa antes de completar 2 entregas, tu <strong>1.ª entrega</strong> se cobrará a precio regular y el <strong>10% de descuento</strong> aplicará automáticamente a partir de la <strong>2.ª entrega</strong>.
          </p>
        </div>

        <div v-if="subscribableProducts.length === 0" class="text-xs text-silver-muted py-4">
          No hay cafés elegibles disponibles en este momento.
        </div>

        <div v-else class="space-y-7">
          <!-- Paso 1: Producto, Variante y Cantidad -->
          <div class="space-y-4">
            <span class="block font-label-caps text-[10px] uppercase tracking-[0.16em] text-outline">
              1. Elige tu café y presentación
            </span>

            <!-- Selector de Café -->
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                v-for="prod in subscribableProducts"
                :key="prod.id"
                type="button"
                class="p-4 rounded-xl border text-left transition-all duration-200 flex items-center gap-3.5 focus:outline-none"
                :class="
                  selectedProductId === prod.id
                    ? 'bg-surface-container border-primary shadow-sm'
                    : 'bg-surface-container-lowest/80 border-outline-variant/30 hover:border-outline'
                "
                @click="selectProduct(prod)"
              >
                <img
                  src="/images/altabruma-bag-500g.png"
                  :alt="prod.name"
                  class="w-12 h-14 object-contain shrink-0"
                />
                <div class="min-w-0 space-y-1">
                  <p class="text-xs font-semibold text-on-surface truncate">{{ prod.name }}</p>
                  <p class="text-[11px] text-silver-muted truncate">
                    {{ prod.origin?.name || 'Cosecha de Altura' }}
                  </p>
                  <span class="inline-block font-label-caps text-[9.5px] uppercase tracking-wider text-primary">
                    -{{ prod.subscription_discount_percent || 10 }}% Suscripción
                  </span>
                </div>
              </button>
            </div>

            <!-- Variantes (gramaje / molienda) -->
            <div v-if="selectedProduct" class="space-y-2">
              <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                Presentación y molienda
              </span>
              <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                <button
                  v-for="variant in activeVariants"
                  :key="variant.id"
                  type="button"
                  class="px-3.5 py-2.5 rounded-lg border text-left transition-all duration-150 focus:outline-none"
                  :class="
                    selectedVariantId === variant.id
                      ? 'bg-primary/15 border-primary text-on-surface'
                      : 'bg-surface-container-lowest/80 border-outline-variant/30 text-silver hover:border-outline'
                  "
                  @click="selectedVariantId = variant.id"
                >
                  <span class="block text-xs font-medium truncate">{{ variant.presentation_label }}</span>
                  <span class="flex items-center gap-2 text-[11px] mt-0.5">
                    <span class="line-through text-outline">{{ formatMxn(variant.pricing.unit_price_mxn) }}</span>
                    <strong class="text-primary font-label-numeric">
                      {{ formatMxn(discountedUnitPrice(variant.pricing.unit_price_mxn, selectedProduct.subscription_discount_percent)) }}
                    </strong>
                  </span>
                </button>
              </div>
            </div>

            <!-- Cantidad por envío -->
            <div class="flex flex-wrap items-center justify-between gap-4 pt-1">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline">
                Bolsas por envío
              </span>
              <div class="inline-flex items-center rounded-lg border border-outline-variant/30 bg-surface-container-lowest">
                <button
                  type="button"
                  class="px-3 py-1.5 text-silver hover:text-primary transition-colors"
                  @click="quantity = Math.max(1, quantity - 1)"
                >
                  &minus;
                </button>
                <span class="px-4 py-1.5 font-label-numeric text-xs font-semibold text-on-surface">
                  {{ quantity }}
                </span>
                <button
                  type="button"
                  class="px-3 py-1.5 text-silver hover:text-primary transition-colors"
                  @click="quantity = Math.min(20, quantity + 1)"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          <!-- Paso 2: Frecuencia de entrega -->
          <div class="space-y-3 pt-4 border-t border-outline-variant/20">
            <span class="block font-label-caps text-[10px] uppercase tracking-[0.16em] text-outline">
              2. Frecuencia de entrega
            </span>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <button
                v-for="freq in frequencyOptions"
                :key="freq.days"
                type="button"
                class="py-3 px-4 rounded-xl border text-center transition-all duration-150 focus:outline-none"
                :class="
                  selectedIntervalDays === freq.days
                    ? 'bg-primary text-on-primary border-primary font-semibold'
                    : 'bg-surface-container-lowest/80 border-outline-variant/30 text-silver hover:border-outline'
                "
                @click="selectedIntervalDays = freq.days"
              >
                <span class="block text-xs">{{ freq.label }}</span>
              </button>
            </div>
          </div>

          <!-- Paso 3 y 4: Dirección y Tarjeta Guardadas -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-outline-variant/20">
            <!-- Dirección -->
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label-caps text-[10px] uppercase tracking-[0.16em] text-outline">
                  3. Dirección de envío
                </span>
                <NuxtLink to="/mi-cuenta?tab=direcciones" class="text-[11px] text-primary hover:underline">
                  Gestionar direcciones
                </NuxtLink>
              </div>

              <div
                v-if="addresses.length === 0"
                class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-2.5 text-xs"
              >
                <p class="text-silver-muted">Necesitas guardar al menos una dirección de envío para tu suscripción.</p>
                <NuxtLink to="/mi-cuenta?tab=direcciones" class="theme-btn-secondary px-4 py-2 text-[11px]">
                  <span class="material-symbols-outlined text-sm text-primary">add_location_alt</span>
                  <span>Agregar Dirección</span>
                </NuxtLink>
              </div>

              <select
                v-else
                v-model="selectedAddressId"
                class="theme-input"
              >
                <option v-for="addr in addresses" :key="addr.id" :value="addr.id">
                  {{ addr.label || 'Dirección' }} &mdash; {{ addr.street }} {{ addr.ext_number }}, {{ addr.city }}
                </option>
              </select>
            </div>

            <!-- Tarjeta -->
            <div class="space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label-caps text-[10px] uppercase tracking-[0.16em] text-outline">
                  4. Tarjeta para cobro automático
                </span>
                <NuxtLink to="/mi-cuenta?tab=tarjetas" class="text-[11px] text-primary hover:underline">
                  Gestionar tarjetas
                </NuxtLink>
              </div>

              <div
                v-if="paymentMethods.length === 0"
                class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/30 space-y-2.5 text-xs"
              >
                <p class="text-silver-muted">Necesitas guardar al menos una tarjeta para programar entregas automáticas.</p>
                <NuxtLink to="/mi-cuenta?tab=tarjetas" class="theme-btn-secondary px-4 py-2 text-[11px]">
                  <span class="material-symbols-outlined text-sm text-primary">add_card</span>
                  <span>Agregar Tarjeta</span>
                </NuxtLink>
              </div>

              <select
                v-else
                v-model="selectedCardId"
                class="theme-input"
              >
                <option v-for="card in paymentMethods" :key="card.id" :value="card.id">
                  {{ formatBrandLabel(card.card_brand) }} &bull;&bull;&bull;&bull; {{ card.card_last_four }} (Vence {{ String(card.exp_month ?? '--').padStart(2, '0') }}/{{ String(card.exp_year ?? '----').slice(-2) }})
                </option>
              </select>
            </div>
          </div>

          <!-- Resumen y Activación -->
          <div class="pt-5 border-t border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div class="space-y-0.5">
              <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                {{
                  hasFirstCycleDiscount
                    ? `Total estimado por entrega (Cada ${selectedIntervalDays} días)`
                    : `1.ª entrega a precio regular (Cada ${selectedIntervalDays} días)`
                }}
              </span>
              <div v-if="hasFirstCycleDiscount" class="flex items-baseline gap-2.5">
                <span class="font-numeric text-2xl text-primary font-semibold tracking-tight">
                  {{ formatMxn(estimatedCycleTotal) }}
                </span>
                <span class="text-xs text-silver-muted">
                  Ahorras {{ formatMxn(estimatedCycleSavings) }} por ciclo
                </span>
              </div>
              <div v-else class="space-y-0.5">
                <div class="flex items-baseline gap-2.5">
                  <span class="font-numeric text-2xl text-primary font-semibold tracking-tight">
                    {{ formatMxn(estimatedRegularTotal) }}
                  </span>
                  <span class="text-xs text-silver-muted">
                    1.ª entrega
                  </span>
                </div>
                <p class="text-[11px] text-primary">
                  Desde la 2.ª entrega (-10%): <strong>{{ formatMxn(estimatedCycleTotal) }}</strong>
                </p>
              </div>
            </div>

            <button
              type="button"
              :disabled="isSubmitting || !canCreateSubscription"
              class="theme-btn-primary px-8 py-3.5 text-xs disabled:opacity-45 disabled:pointer-events-none"
              @click="createSubscription"
            >
              <span>
                {{
                  isSubmitting
                    ? 'Activando...'
                    : hasFirstCycleDiscount
                      ? 'Activar Suscripción (-10%)'
                      : 'Activar Suscripción'
                }}
              </span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Listado de Suscripciones Existentes -->
      <div v-if="subscriptions.length > 0" class="space-y-5">
        <article
          v-for="sub in subscriptions"
          :key="sub.id"
          class="theme-card p-6 sm:p-7 space-y-5"
          :class="sub.status === 'active' ? 'border-primary/40' : ''"
        >
          <!-- Cabecera de Suscripción -->
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/20 pb-4">
            <div class="space-y-1.5">
              <div class="flex flex-wrap items-center gap-2.5">
                <span
                  class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold"
                  :class="subscriptionStatusClasses(sub.status)"
                >
                  {{ sub.status_label }}
                </span>
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary">
                  Cada {{ sub.interval_days }} días
                </span>
              </div>
              <p class="text-xs text-silver-muted">
                <template v-if="sub.status === 'active' && sub.next_billing_date">
                  Próximo tueste y envío: <strong class="text-on-surface">{{ formatShortDate(sub.next_billing_date) }}</strong>
                </template>
                <template v-else-if="sub.status === 'paused'">
                  Suscripción pausada temporalmente
                </template>
                <template v-else-if="sub.status === 'cancelled'">
                  Cancelada<span v-if="sub.cancellation_reason"> &mdash; {{ sub.cancellation_reason }}</span>
                </template>
              </p>
            </div>

            <div class="sm:text-right space-y-0.5">
              <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                {{
                  sub.discount_active_on_next_cycle === false
                    ? '1.ª entrega (precio regular)'
                    : 'Total por ciclo (-10%)'
                }}
              </span>
              <span class="font-numeric text-2xl text-primary font-semibold tracking-tight block">
                {{ formatMxn(sub.estimated_next_cycle_total_mxn ?? sub.estimated_total_mxn) }}
              </span>
              <span
                v-if="sub.discount_active_on_next_cycle === false"
                class="block text-[10.5px] text-silver-muted"
              >
                Desde 2.ª entrega: <strong class="text-primary">{{ formatMxn(sub.estimated_recurring_total_mxn ?? sub.estimated_total_mxn) }}</strong>
              </span>
            </div>
          </div>

          <!-- Artículos y Datos -->
          <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start text-xs">
            <div class="lg:col-span-7 space-y-2">
              <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                Cafés incluidos
              </span>
              <div
                v-for="item in sub.items"
                :key="item.id"
                class="flex items-center justify-between gap-3 py-1.5 border-b border-outline-variant/15 last:border-b-0"
              >
                <div class="min-w-0">
                  <p class="text-on-surface font-medium truncate">
                    {{ item.quantity }}&times; {{ item.product_name }}
                  </p>
                  <p class="text-[11px] text-silver-muted truncate">
                    {{ item.variant_label }}
                    <span v-if="item.grind_type"> &middot; {{ item.grind_type }}</span>
                    <span class="text-primary ml-1">(-{{ item.discount_percent }}%)</span>
                  </p>
                </div>
                <span class="font-label-numeric text-on-surface shrink-0">
                  {{ formatMxn(item.line_total_mxn) }}
                </span>
              </div>
            </div>

            <div class="lg:col-span-5 space-y-2 text-[11.5px] text-silver-muted">
              <p v-if="sub.shipping_address">
                <strong class="text-on-surface font-medium">Entrega:</strong>
                {{ sub.shipping_address.street }} {{ sub.shipping_address.ext_number }},
                {{ sub.shipping_address.city }}, CP {{ sub.shipping_address.postal_code }}
              </p>
              <p v-if="sub.payment_method">
                <strong class="text-on-surface font-medium">Tarjeta:</strong>
                {{ formatBrandLabel(sub.payment_method.card_brand) }} &bull;&bull;&bull;&bull; {{ sub.payment_method.card_last_four }}
              </p>

              <!-- Selector rápido de frecuencia si está activa o pausada -->
              <div v-if="sub.status !== 'cancelled'" class="pt-2 flex items-center gap-2">
                <label class="text-[10.5px] text-outline uppercase font-label-caps" :for="`freq-${sub.id}`">
                  Frecuencia:
                </label>
                <select
                  :id="`freq-${sub.id}`"
                  :value="sub.interval_days"
                  :disabled="busySubscriptionId === sub.id"
                  class="bg-surface-container-lowest border border-outline-variant/35 rounded px-2.5 py-1 text-xs text-on-surface focus:outline-none focus:border-primary"
                  @change="updateFrequency(sub.id, Number(($event.target as HTMLSelectElement).value))"
                >
                  <option v-for="freq in frequencyOptions" :key="freq.days" :value="freq.days">
                    {{ freq.label }}
                  </option>
                </select>
              </div>
            </div>
          </div>

          <!-- Acciones (Pausar / Reactivar / Cancelar) -->
          <div
            v-if="sub.status !== 'cancelled'"
            class="pt-4 border-t border-outline-variant/20 space-y-3"
          >
            <div class="flex flex-wrap items-center justify-end gap-3">
              <button
                v-if="sub.status === 'active'"
                type="button"
                :disabled="busySubscriptionId === sub.id"
                class="theme-btn-secondary px-4 py-2 text-[11px]"
                @click="pauseSubscription(sub.id)"
              >
                <span class="material-symbols-outlined text-sm">pause_circle</span>
                <span>Pausar Suscripción</span>
              </button>

              <button
                v-else-if="sub.status === 'paused'"
                type="button"
                :disabled="busySubscriptionId === sub.id"
                class="theme-btn-primary px-5 py-2 text-[11px]"
                @click="resumeSubscription(sub.id)"
              >
                <span class="material-symbols-outlined text-sm">play_circle</span>
                <span>Reactivar Suscripción</span>
              </button>

              <button
                type="button"
                :disabled="busySubscriptionId === sub.id"
                class="text-xs text-silver-muted hover:text-error transition-colors px-2 py-1"
                @click="openCancelPrompt(sub.id)"
              >
                Cancelar suscripción
              </button>
            </div>

            <!-- Confirmación de cancelación -->
            <div
              v-if="cancellingId === sub.id"
              class="p-4 rounded-xl bg-error-container/20 border border-error/35 space-y-3"
            >
              <p class="text-xs text-on-surface">
                &iquest;Seguro que deseas cancelar esta suscripción? Puedes pausarla si prefieres recibirla después.
              </p>
              <p
                v-if="(sub.completed_cycles_count ?? 0) < 2"
                class="text-[11px] text-primary leading-relaxed"
              >
                Nota: Si cancelas antes de completar 2 entregas, en tu próxima suscripción el 10% de descuento se activará a partir de la 2.ª entrega.
              </p>
              <div class="flex flex-col sm:flex-row gap-2.5">
                <input
                  v-model="cancelReason"
                  type="text"
                  maxlength="255"
                  placeholder="Motivo opcional (ej. tengo suficiente café por ahora)"
                  class="theme-input flex-1 py-2 text-xs"
                />
                <div class="flex items-center gap-2">
                  <button
                    type="button"
                    class="theme-btn-secondary px-4 py-2 text-[11px]"
                    @click="cancellingId = null; cancelReason = ''"
                  >
                    Mantener
                  </button>
                  <button
                    type="button"
                    :disabled="busySubscriptionId === sub.id"
                    class="px-4 py-2 rounded-lg bg-error text-on-error font-label-caps text-[10.5px] uppercase tracking-wider font-semibold"
                    @click="confirmCancelSubscription(sub.id)"
                  >
                    Confirmar Cancelación
                  </button>
                </div>
              </div>
            </div>
          </div>
        </article>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import type { SubscriptionEligibility } from '~/types/auth'
import type {
  CatalogProduct,
  CustomerAddress,
  CustomerPaymentMethod,
  CustomerSubscription,
} from '~/types/shop'
import { useAuthStore } from '~/stores/auth'

const api = useApi()
const authStore = useAuthStore()

const isLoading = ref(true)
const isSubmitting = ref(false)
const busySubscriptionId = ref<number | null>(null)
const showConfigurator = ref(false)

const subscriptions = ref<CustomerSubscription[]>([])
const eligibility = ref<SubscriptionEligibility | null>(null)
const catalogProducts = ref<CatalogProduct[]>([])
const addresses = ref<CustomerAddress[]>([])
const paymentMethods = ref<CustomerPaymentMethod[]>([])

const feedbackSuccess = ref<string | null>(null)
const feedbackError = ref<string | null>(null)

const selectedProductId = ref<number | null>(null)
const selectedVariantId = ref<number | null>(null)
const quantity = ref(1)
const selectedIntervalDays = ref(14)
const selectedAddressId = ref<number | null>(null)
const selectedCardId = ref<number | null>(null)

const cancellingId = ref<number | null>(null)
const cancelReason = ref('')

const frequencyOptions = [
  { days: 7, label: 'Cada 7 días' },
  { days: 14, label: 'Cada 14 días' },
  { days: 21, label: 'Cada 21 días' },
  { days: 30, label: 'Cada 30 días' },
]

const subscribableProducts = computed(() =>
  catalogProducts.value.filter(
    (p) => p.allow_subscription && p.variants?.some((v) => v.is_active)
  )
)

const selectedProduct = computed(
  () => subscribableProducts.value.find((p) => p.id === selectedProductId.value) ?? null
)

const activeVariants = computed(
  () => selectedProduct.value?.variants.filter((v) => v.is_active) ?? []
)

const selectedVariant = computed(
  () => activeVariants.value.find((v) => v.id === selectedVariantId.value) ?? null
)

const canCreateSubscription = computed(
  () => Boolean(selectedVariant.value && selectedAddressId.value && selectedCardId.value && quantity.value >= 1)
)

const hasFirstCycleDiscount = computed(
  () => eligibility.value?.has_first_cycle_discount ?? authStore.user?.subscription_eligibility?.has_first_cycle_discount ?? true
)

const estimatedRegularTotal = computed(() => {
  if (!selectedVariant.value) return 0
  return Math.round(selectedVariant.value.pricing.unit_price_mxn * quantity.value * 100) / 100
})

const estimatedCycleTotal = computed(() => {
  if (!selectedVariant.value || !selectedProduct.value) return 0
  const discounted = discountedUnitPrice(
    selectedVariant.value.pricing.unit_price_mxn,
    selectedProduct.value.subscription_discount_percent
  )
  return Math.round(discounted * quantity.value * 100) / 100
})

const estimatedCycleSavings = computed(() => {
  if (!selectedVariant.value) return 0
  const full = Math.round(selectedVariant.value.pricing.unit_price_mxn * quantity.value * 100) / 100
  return Math.max(0, Math.round((full - estimatedCycleTotal.value) * 100) / 100)
})

function discountedUnitPrice(unitPrice: number, discountPercent?: number): number {
  const pct = discountPercent && discountPercent > 0 ? discountPercent : 10
  return Math.round(unitPrice * (1 - pct / 100) * 100) / 100
}

function selectProduct(prod: CatalogProduct) {
  selectedProductId.value = prod.id
  const firstActive = prod.variants.find((v) => v.is_active)
  selectedVariantId.value = firstActive?.id ?? null
}

function toggleConfigurator() {
  feedbackSuccess.value = null
  feedbackError.value = null
  showConfigurator.value = !showConfigurator.value
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

function formatShortDate(ymd: string): string {
  const [y, m, d] = ymd.split('-').map((n) => Number.parseInt(n, 10))
  if (!y || !m || !d) return ymd
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(new Date(y, m - 1, d))
}

function formatBrandLabel(brand?: string | null): string {
  switch (brand) {
    case 'visa':
      return 'VISA'
    case 'mastercard':
      return 'MASTERCARD'
    case 'amex':
      return 'AMEX'
    case 'carnet':
      return 'CARNET'
    default:
      return 'TARJETA'
  }
}

function subscriptionStatusClasses(status: string): string {
  switch (status) {
    case 'active':
      return 'bg-primary text-on-primary border-primary'
    case 'paused':
      return 'bg-primary/15 text-primary border-primary/40'
    case 'cancelled':
      return 'bg-error-container/35 text-error border-error/40'
    default:
      return 'bg-surface-container-highest text-silver border-outline-variant/30'
  }
}

async function loadAllData() {
  isLoading.value = true
  try {
    const [subsRes, prodsRes, addrRes, cardsRes] = await Promise.all([
      api.get<{ subscriptions: CustomerSubscription[]; eligibility?: SubscriptionEligibility }>('/account/subscriptions'),
      api.get<{ data: CatalogProduct[] }>('/catalog/products'),
      api.get<{ addresses: CustomerAddress[] }>('/account/addresses'),
      api.get<{ payment_methods: CustomerPaymentMethod[] }>('/account/payment-methods'),
    ])

    subscriptions.value = subsRes?.subscriptions ?? []
    eligibility.value = subsRes?.eligibility ?? authStore.user?.subscription_eligibility ?? null
    catalogProducts.value = prodsRes?.data ?? []
    addresses.value = addrRes?.addresses ?? []
    paymentMethods.value = cardsRes?.payment_methods ?? []

    if (!selectedProductId.value && subscribableProducts.value.length > 0) {
      selectProduct(subscribableProducts.value[0]!)
    }

    if (!selectedAddressId.value && addresses.value.length > 0) {
      const defAddr = addresses.value.find((a) => a.is_default_shipping) ?? addresses.value[0]
      selectedAddressId.value = defAddr?.id ?? null
    }

    if (!selectedCardId.value && paymentMethods.value.length > 0) {
      const defCard = paymentMethods.value.find((c) => c.is_default) ?? paymentMethods.value[0]
      selectedCardId.value = defCard?.id ?? null
    }

    // Si aún no tiene suscripciones activas ni pausadas, abrir configurador por defecto
    const hasOngoing = subscriptions.value.some((s) => s.status === 'active' || s.status === 'paused')
    if (!hasOngoing) {
      showConfigurator.value = true
    }
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No pudimos cargar tus suscripciones.'
  } finally {
    isLoading.value = false
  }
}

async function createSubscription() {
  if (!canCreateSubscription.value || !selectedVariantId.value || !selectedAddressId.value || !selectedCardId.value) {
    return
  }

  feedbackSuccess.value = null
  feedbackError.value = null
  isSubmitting.value = true

  try {
    const res = await api.post<{
      message: string
      subscription: CustomerSubscription
      eligibility?: SubscriptionEligibility
    }>(
      '/account/subscriptions',
      {
        interval_days: selectedIntervalDays.value,
        preferred_shipping_address_id: selectedAddressId.value,
        customer_payment_method_id: selectedCardId.value,
        items: [
          {
            product_variant_id: selectedVariantId.value,
            quantity: quantity.value,
          },
        ],
      }
    )

    feedbackSuccess.value = res.message
    showConfigurator.value = false
    subscriptions.value = [res.subscription, ...subscriptions.value]
    if (res.eligibility) {
      eligibility.value = res.eligibility
    }
    await authStore.fetchUser()
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo activar tu suscripción.'
  } finally {
    isSubmitting.value = false
  }
}

async function updateFrequency(subscriptionId: number, intervalDays: number) {
  feedbackSuccess.value = null
  feedbackError.value = null
  busySubscriptionId.value = subscriptionId

  try {
    const res = await api.patch<{ message: string; subscription: CustomerSubscription }>(
      `/account/subscriptions/${subscriptionId}`,
      { interval_days: intervalDays }
    )
    replaceSubscription(res.subscription)
    feedbackSuccess.value = res.message
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo actualizar la frecuencia.'
  } finally {
    busySubscriptionId.value = null
  }
}

async function pauseSubscription(subscriptionId: number) {
  feedbackSuccess.value = null
  feedbackError.value = null
  busySubscriptionId.value = subscriptionId

  try {
    const res = await api.post<{ message: string; subscription: CustomerSubscription }>(
      `/account/subscriptions/${subscriptionId}/pause`
    )
    replaceSubscription(res.subscription)
    feedbackSuccess.value = res.message
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo pausar la suscripción.'
  } finally {
    busySubscriptionId.value = null
  }
}

async function resumeSubscription(subscriptionId: number) {
  feedbackSuccess.value = null
  feedbackError.value = null
  busySubscriptionId.value = subscriptionId

  try {
    const res = await api.post<{ message: string; subscription: CustomerSubscription }>(
      `/account/subscriptions/${subscriptionId}/resume`
    )
    replaceSubscription(res.subscription)
    feedbackSuccess.value = res.message
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo reactivar la suscripción.'
  } finally {
    busySubscriptionId.value = null
  }
}

function openCancelPrompt(subscriptionId: number) {
  cancellingId.value = cancellingId.value === subscriptionId ? null : subscriptionId
  cancelReason.value = ''
}

async function confirmCancelSubscription(subscriptionId: number) {
  feedbackSuccess.value = null
  feedbackError.value = null
  busySubscriptionId.value = subscriptionId

  try {
    const res = await api.post<{
      message: string
      subscription: CustomerSubscription
      eligibility?: SubscriptionEligibility
    }>(
      `/account/subscriptions/${subscriptionId}/cancel`,
      { cancellation_reason: cancelReason.value || null }
    )
    replaceSubscription(res.subscription)
    if (res.eligibility) {
      eligibility.value = res.eligibility
    }
    await authStore.fetchUser()
    cancellingId.value = null
    cancelReason.value = ''
    feedbackSuccess.value = res.message
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo cancelar la suscripción.'
  } finally {
    busySubscriptionId.value = null
  }
}

function replaceSubscription(updated: CustomerSubscription) {
  subscriptions.value = subscriptions.value.map((s) => (s.id === updated.id ? updated : s))
}

onMounted(() => {
  void loadAllData()
})
</script>
