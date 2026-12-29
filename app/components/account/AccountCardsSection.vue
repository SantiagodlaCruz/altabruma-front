<template>
  <div class="space-y-6">
    <!-- Encabezado y botón Agregar Tarjeta -->
    <div class="theme-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Métodos de Pago
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Tarjetas Guardadas
        </h2>
        <p class="text-xs text-silver-muted">
          Administra tus tarjetas para pagar más rápido o programar tus suscripciones de tueste.
        </p>
      </div>

      <button
        type="button"
        class="shrink-0"
        :class="showForm ? 'theme-btn-secondary px-5 py-2.5 text-xs' : 'theme-btn-primary px-6 py-3 text-xs'"
        @click="toggleForm"
      >
        <span class="material-symbols-outlined text-base">{{ showForm ? 'close' : 'add_card' }}</span>
        <span>{{ showForm ? 'Cancelar' : 'Agregar Tarjeta' }}</span>
      </button>
    </div>

    <!-- Mensajes de feedback -->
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

    <!-- Formulario Agregar Tarjeta: tokenización real con Stripe Elements (SetupIntent) -->
    <section v-if="showForm" class="theme-card p-6 sm:p-8 space-y-6 border-primary/35">
      <div class="border-b border-outline-variant/20 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 class="font-headline-md text-xl text-on-surface font-normal">
          Nueva Tarjeta de Crédito o Débito
        </h3>
        <span class="inline-flex items-center gap-1.5 text-[11px] text-silver-muted">
          <span class="material-symbols-outlined text-sm text-primary">verified_user</span>
          <span>{{ isLiveElementsMode ? 'Tokenizada directamente por Stripe' : 'Modo sandbox local' }}</span>
        </span>
      </div>

      <div v-if="isMountingStripe" class="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/25 text-center text-xs text-silver-muted">
        Cargando formulario cifrado de Stripe...
      </div>

      <!-- Modo Stripe Elements real (siempre montado en el DOM mientras isLiveElementsMode sea true) -->
      <div v-if="isLiveElementsMode" v-show="!isMountingStripe" class="space-y-5">
        <div ref="stripeElementRef" class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/35" />

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <label class="inline-flex items-center gap-2.5 text-xs text-silver cursor-pointer select-none">
            <input
              v-model="makeDefaultOnSubmit"
              type="checkbox"
              class="rounded border-outline-variant/40 bg-surface-container-lowest text-primary focus:ring-primary"
            />
            <span>Definir como tarjeta principal</span>
          </label>

          <button type="button" :disabled="isSubmitting || isMountingStripe" class="theme-btn-primary px-7 py-3 text-xs disabled:opacity-50" @click="onConfirmSetup">
            <span>{{ isSubmitting ? 'Guardando...' : 'Guardar Tarjeta' }}</span>
            <span class="material-symbols-outlined text-base">lock</span>
          </button>
        </div>
      </div>

      <!-- Modo sandbox local (sin NUXT_PUBLIC_STRIPE_KEY configurada) -->
      <div v-else-if="!isMountingStripe" class="space-y-5">
        <div class="rounded-xl p-4 bg-surface-container-lowest border border-outline-variant/30 space-y-2 text-xs">
          <div class="flex items-center gap-3 text-on-surface">
            <span class="material-symbols-outlined text-xl text-primary">credit_card</span>
            <div>
              <p class="font-medium">VISA &bull;&bull;&bull;&bull; 4242 (Prueba Stripe Sandbox)</p>
              <p class="text-[11px] text-silver-muted">Vence 12/{{ String((new Date().getFullYear() + 2)).slice(-2) }} &bull; Se guardará como tarjeta de prueba</p>
            </div>
          </div>
          <p class="text-[11px] text-silver-muted leading-relaxed pt-1">
            El entorno actual corre en <strong>Stripe Sandbox</strong>. Para tokenizar tarjetas reales con Stripe Elements, configura
            <code class="text-primary">STRIPE_KEY</code>, <code class="text-primary">STRIPE_SECRET</code> y
            <code class="text-primary">NUXT_PUBLIC_STRIPE_KEY</code>.
          </p>
        </div>

        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
          <label class="inline-flex items-center gap-2.5 text-xs text-silver cursor-pointer select-none">
            <input
              v-model="makeDefaultOnSubmit"
              type="checkbox"
              class="rounded border-outline-variant/40 bg-surface-container-lowest text-primary focus:ring-primary"
            />
            <span>Definir como tarjeta principal</span>
          </label>

          <button type="button" :disabled="isSubmitting" class="theme-btn-primary px-7 py-3 text-xs" @click="onConfirmSetup">
            <span>{{ isSubmitting ? 'Guardando...' : 'Guardar Tarjeta de Prueba' }}</span>
            <span class="material-symbols-outlined text-base">lock</span>
          </button>
        </div>
      </div>
    </section>

    <!-- Cargando -->
    <div v-if="isLoading" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando tus tarjetas guardadas...
    </div>

    <!-- Sin tarjetas -->
    <div v-else-if="paymentMethods.length === 0 && !showForm" class="theme-card p-10 text-center space-y-4">
      <div class="w-14 h-14 rounded-full bg-surface-container border border-outline-variant/25 flex items-center justify-center text-primary mx-auto">
        <span class="material-symbols-outlined text-2xl">credit_card_off</span>
      </div>
      <div class="space-y-1.5 max-w-md mx-auto">
        <h3 class="font-headline-md text-xl text-on-surface font-normal">
          Aún no tienes tarjetas guardadas
        </h3>
        <p class="text-xs text-silver-muted">
          Agrega una tarjeta de crédito o débito para agilizar tus compras futuras.
        </p>
      </div>
      <button type="button" class="theme-btn-primary px-6 py-3 text-xs" @click="toggleForm">
        <span>Agregar Primera Tarjeta</span>
        <span class="material-symbols-outlined text-base">add_card</span>
      </button>
    </div>

    <!-- Grid de Tarjetas Guardadas -->
    <div v-else-if="paymentMethods.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <article
        v-for="card in paymentMethods"
        :key="card.id"
        class="rounded-2xl p-6 border transition-all duration-200 flex flex-col justify-between gap-6 bg-gradient-to-br from-surface-container-high via-surface-container-low to-surface-container-lowest relative overflow-hidden"
        :class="card.is_default ? 'border-primary/55 shadow-lg shadow-black/40' : 'border-outline-variant/25 hover:border-outline/50'"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="space-y-1">
            <span class="font-label-caps text-xs uppercase tracking-[0.2em] text-primary font-semibold block">
              {{ formatBrandLabel(card.card_brand) }}
            </span>
            <p class="font-mono text-lg tracking-[0.16em] text-on-surface">
              &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; &bull;&bull;&bull;&bull; {{ card.card_last_four || '****' }}
            </p>
          </div>

          <span
            v-if="card.is_default"
            class="font-label-caps text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/35 font-semibold shrink-0"
          >
            Principal
          </span>
        </div>

        <div class="flex items-center justify-between gap-3 pt-4 border-t border-outline-variant/20 text-xs">
          <span class="text-silver-muted">
            Vence:
            <strong class="font-mono text-on-surface font-medium">
              {{ String(card.exp_month ?? '--').padStart(2, '0') }}/{{ String(card.exp_year ?? '----').slice(-2) }}
            </strong>
          </span>

          <div class="flex items-center gap-3 text-[11px]">
            <button
              v-if="!card.is_default"
              type="button"
              class="text-primary hover:underline font-medium"
              @click="setDefaultCard(card.id)"
            >
              Hacer principal
            </button>
            <button
              type="button"
              class="text-silver-muted hover:text-error transition-colors"
              @click="deleteCard(card.id)"
            >
              Eliminar
            </button>
          </div>
        </div>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { Stripe, StripeElements } from '@stripe/stripe-js'
import { useStripe } from '~/composables/useStripe'
import type { CustomerPaymentMethod } from '~/types/shop'

const api = useApi()
const { publishableKey, getStripe } = useStripe()

const isLoading = ref(true)
const isSubmitting = ref(false)
const isMountingStripe = ref(false)
const showForm = ref(false)
const makeDefaultOnSubmit = ref(true)

const paymentMethods = ref<CustomerPaymentMethod[]>([])
const feedbackSuccess = ref<string | null>(null)
const feedbackError = ref<string | null>(null)

const stripeElementRef = ref<HTMLElement | null>(null)
let stripeInstance: Stripe | null = null
let elementsInstance: StripeElements | null = null
const setupIntentMode = ref<'stripe' | 'sandbox'>('sandbox')

const isLiveElementsMode = computed(() => setupIntentMode.value === 'stripe' && publishableKey.length > 0)

function teardownStripeElements() {
  elementsInstance = null
  stripeInstance = null
}

async function startCardSetup() {
  isMountingStripe.value = true
  feedbackError.value = null

  try {
    const res = await api.post<{ client_secret: string; mode: 'stripe' | 'sandbox' }>(
      '/account/payment-methods/setup-intent'
    )
    setupIntentMode.value = res.mode

    if (res.mode === 'stripe' && publishableKey) {
      await nextTick()
      stripeInstance = await getStripe()

      if (stripeInstance && stripeElementRef.value) {
        elementsInstance = stripeInstance.elements({
          clientSecret: res.client_secret,
          appearance: {
            theme: 'night',
            variables: {
              colorPrimary: '#D0AC54',
              colorBackground: '#141312',
              colorText: '#E6E1DF',
              colorDanger: '#FFB4AB',
              borderRadius: '8px',
            },
          },
        })
        elementsInstance.create('payment').mount(stripeElementRef.value)
      }
    }
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo iniciar el guardado de la tarjeta.'
    showForm.value = false
  } finally {
    isMountingStripe.value = false
  }
}

async function toggleForm() {
  feedbackSuccess.value = null
  feedbackError.value = null
  showForm.value = !showForm.value

  if (showForm.value) {
    makeDefaultOnSubmit.value = paymentMethods.value.length === 0
    await startCardSetup()
  } else {
    teardownStripeElements()
  }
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

async function fetchPaymentMethods() {
  isLoading.value = true
  try {
    const res = await api.get<{ payment_methods: CustomerPaymentMethod[] }>('/account/payment-methods')
    paymentMethods.value = res.payment_methods
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No pudimos cargar tus tarjetas guardadas.'
  } finally {
    isLoading.value = false
  }
}

async function onConfirmSetup() {
  feedbackSuccess.value = null
  feedbackError.value = null
  isSubmitting.value = true

  try {
    let gatewayPaymentMethodId: string

    if (isLiveElementsMode.value && stripeInstance && elementsInstance) {
      const { error, setupIntent } = await stripeInstance.confirmSetup({
        elements: elementsInstance,
        confirmParams: { return_url: window.location.href },
        redirect: 'if_required',
      })

      if (error) {
        feedbackError.value = error.message || 'No se pudo validar la tarjeta con Stripe.'
        return
      }

      gatewayPaymentMethodId = String(setupIntent?.payment_method ?? '')
      if (!gatewayPaymentMethodId) {
        feedbackError.value = 'Stripe no devolvió un método de pago válido.'
        return
      }
    } else {
      gatewayPaymentMethodId = `pm_sim_${Math.random().toString(36).slice(2, 20)}`
    }

    const res = await api.post<{ message: string }>('/account/payment-methods', {
      gateway_payment_method_id: gatewayPaymentMethodId,
      is_default: makeDefaultOnSubmit.value,
    })

    feedbackSuccess.value = res.message
    showForm.value = false
    teardownStripeElements()
    await fetchPaymentMethods()
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo guardar la tarjeta.'
  } finally {
    isSubmitting.value = false
  }
}

async function setDefaultCard(cardId: number) {
  feedbackSuccess.value = null
  feedbackError.value = null
  try {
    const res = await api.post<{ message: string }>(`/account/payment-methods/${cardId}/default`)
    feedbackSuccess.value = res.message
    await fetchPaymentMethods()
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo actualizar tu tarjeta principal.'
  }
}

async function deleteCard(cardId: number) {
  feedbackSuccess.value = null
  feedbackError.value = null
  try {
    const res = await api.delete<{ message: string }>(`/account/payment-methods/${cardId}`)
    feedbackSuccess.value = res.message
    await fetchPaymentMethods()
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo eliminar la tarjeta.'
  }
}

onMounted(() => {
  void fetchPaymentMethods()
})
</script>
