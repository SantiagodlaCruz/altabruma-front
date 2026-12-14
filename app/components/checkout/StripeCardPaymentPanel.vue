<template>
  <section class="theme-card p-6 sm:p-8 space-y-6 border-primary/45 relative overflow-hidden">
    <div class="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />

    <!-- Encabezado -->
    <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/20 pb-4">
      <div class="space-y-1">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Paso Final &bull; Autorización de Cargo
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Confirmar Pago con Tarjeta
        </h2>
        <p class="text-xs text-silver-muted">
          Folio <strong class="text-on-surface">{{ orderNumber }}</strong> &bull;
          Total a cobrar: <strong class="text-primary font-label-numeric">{{ formatMxn(amountMxn) }}</strong>
        </p>
      </div>

      <span
        class="font-label-caps text-[9.5px] uppercase tracking-wider px-3 py-1 rounded-full border self-start"
        :class="
          isLiveElementsMode
            ? 'bg-primary/15 text-primary border-primary/40'
            : 'bg-surface-container-highest text-silver border-outline-variant/35'
        "
      >
        {{ isLiveElementsMode ? 'Stripe Seguro' : 'Modo Sandbox Local' }}
      </span>
    </div>

    <!-- Aviso de suscripción automática -->
    <div
      v-if="hasSubscription"
      class="rounded-lg p-3.5 bg-primary/10 border border-primary/35 text-xs text-on-surface flex items-start gap-2.5"
    >
      <span class="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">autorenew</span>
      <p class="leading-relaxed">
        Al confirmar este pago, tu tarjeta quedará vinculada de forma segura y tu <strong>suscripción se activará automáticamente</strong> en tu cuenta.
      </p>
    </div>

    <!-- Error -->
    <div
      v-if="errorMessage"
      class="rounded-lg p-3.5 bg-error-container/30 border border-error/45 text-error text-xs flex items-start gap-2"
    >
      <span class="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
      <span class="flex-1">{{ errorMessage }}</span>
    </div>

    <!-- Modo Stripe Elements Real -->
    <div v-if="isLiveElementsMode" class="space-y-4">
      <div
        v-if="isMountingStripe"
        class="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/25 text-center text-xs text-silver-muted"
      >
        Cargando formulario cifrado de Stripe...
      </div>

      <div
        ref="stripeElementRef"
        class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/35"
      />
    </div>

    <!-- Modo Sandbox Local (sin NUXT_PUBLIC_STRIPE_KEY o modo sandbox en API) -->
    <div v-else class="space-y-4">
      <div class="rounded-xl p-4 bg-surface-container-lowest border border-outline-variant/30 space-y-3 text-xs">
        <div class="flex items-center justify-between gap-2">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline">
            Tarjeta de Prueba Seleccionada
          </span>
          <span class="text-primary font-medium">Autorización Inmediata</span>
        </div>

        <div v-if="selectedSavedCard" class="flex items-center gap-3 text-on-surface">
          <span class="material-symbols-outlined text-xl text-primary">credit_card</span>
          <div>
            <p class="font-medium uppercase">
              {{ selectedSavedCard.card_brand || 'Tarjeta' }} &bull;&bull;&bull;&bull; {{ selectedSavedCard.card_last_four }}
            </p>
            <p class="text-[11px] text-silver-muted">
              Vence {{ String(selectedSavedCard.exp_month ?? '--').padStart(2, '0') }}/{{ String(selectedSavedCard.exp_year ?? '----').slice(-2) }} &bull; Tarjeta guardada
            </p>
          </div>
        </div>

        <div v-else class="flex items-center gap-3 text-on-surface">
          <span class="material-symbols-outlined text-xl text-primary">credit_card</span>
          <div>
            <p class="font-medium">VISA &bull;&bull;&bull;&bull; 4242 (Prueba Stripe Sandbox)</p>
            <p class="text-[11px] text-silver-muted">Vence 12/28 &bull; Simula aprobación instantánea del webhook</p>
          </div>
        </div>
      </div>

      <p class="text-[11px] text-silver-muted leading-relaxed">
        El entorno actual corre en <strong>Stripe Sandbox</strong>. Para cobrar con Stripe Elements real, configura
        <code class="text-primary">STRIPE_KEY</code>, <code class="text-primary">STRIPE_SECRET</code> y
        <code class="text-primary">NUXT_PUBLIC_STRIPE_KEY</code>.
      </p>
    </div>

    <!-- Botones de acción -->
    <div class="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2">
      <button
        type="button"
        :disabled="isConfirming || (isLiveElementsMode && isMountingStripe)"
        class="theme-btn-primary flex-1 py-4 px-6 text-xs disabled:opacity-45 disabled:pointer-events-none"
        @click="handleConfirmPayment"
      >
        <span class="material-symbols-outlined text-base">lock</span>
        <span>
          {{
            isConfirming
              ? 'Procesando Pago...'
              : `Autorizar y Pagar ${formatMxn(amountMxn)}`
          }}
        </span>
      </button>

      <NuxtLink
        :to="`/pedido/${publicTrackingToken}`"
        class="theme-btn-secondary py-4 px-5 text-xs text-center"
      >
        Ver resumen sin pagar aún
      </NuxtLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { loadStripe, type Stripe, type StripeElements } from '@stripe/stripe-js'
import type { ConfirmCardPaymentResponse, CustomerPaymentMethod } from '~/types/shop'

const props = defineProps<{
  orderNumber: string
  publicTrackingToken: string
  paymentIntentId: string
  clientSecret: string | null
  amountMxn: number
  mode?: 'stripe' | 'sandbox'
  hasSubscription?: boolean
  savedCards: CustomerPaymentMethod[]
  selectedSavedCardId: number | null
}>()

const emit = defineEmits<{
  confirmed: [payload: ConfirmCardPaymentResponse]
}>()

const api = useApi()
const config = useRuntimeConfig()

const stripeElementRef = ref<HTMLElement | null>(null)
const isMountingStripe = ref(false)
const isConfirming = ref(false)
const errorMessage = ref<string | null>(null)

let stripeInstance: Stripe | null = null
let elementsInstance: StripeElements | null = null

const publishableKey = computed(() => String(config.public.stripePublishableKey || '').trim())
const isLiveElementsMode = computed(
  () => props.mode === 'stripe' && publishableKey.value.length > 0 && Boolean(props.clientSecret)
)

const selectedSavedCard = computed(
  () => props.savedCards.find((c) => c.id === props.selectedSavedCardId) ?? null
)

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

onMounted(async () => {
  if (!isLiveElementsMode.value || !props.clientSecret) {
    return
  }

  isMountingStripe.value = true
  errorMessage.value = null

  try {
    stripeInstance = await loadStripe(publishableKey.value)
    if (!stripeInstance || !stripeElementRef.value) {
      errorMessage.value = 'No se pudo inicializar Stripe en este navegador.'
      return
    }

    elementsInstance = stripeInstance.elements({
      clientSecret: props.clientSecret,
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

    const paymentElement = elementsInstance.create('payment')
    paymentElement.mount(stripeElementRef.value)
  } catch (err: any) {
    errorMessage.value = err?.message || 'Error al cargar el formulario seguro de Stripe.'
  } finally {
    isMountingStripe.value = false
  }
})

async function handleConfirmPayment() {
  errorMessage.value = null
  isConfirming.value = true

  try {
    if (isLiveElementsMode.value && stripeInstance && elementsInstance) {
      const returnUrl = `${window.location.origin}/pedido/${props.publicTrackingToken}`
      const { error, paymentIntent } = await stripeInstance.confirmPayment({
        elements: elementsInstance,
        confirmParams: { return_url: returnUrl },
        redirect: 'if_required',
      })

      if (error) {
        errorMessage.value = error.message || 'El cargo fue rechazado por el banco o Stripe.'
        return
      }

      if (paymentIntent && paymentIntent.status !== 'succeeded' && paymentIntent.status !== 'processing') {
        errorMessage.value = `Estado inesperado de pago (${paymentIntent.status}). Intenta de nuevo.`
        return
      }
    }

    const res = await api.post<ConfirmCardPaymentResponse>('/checkout/confirm-card-payment', {
      public_tracking_token: props.publicTrackingToken,
      payment_intent_id: props.paymentIntentId,
      saved_payment_method_id: props.selectedSavedCardId || undefined,
    })

    emit('confirmed', res)
  } catch (err: any) {
    errorMessage.value = err?.data?.message || err?.message || 'No se pudo confirmar el pago con tarjeta.'
  } finally {
    isConfirming.value = false
  }
}
</script>
