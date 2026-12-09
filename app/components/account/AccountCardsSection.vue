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

    <!-- Formulario Agregar Tarjeta con Previsualización Metálica en Vivo -->
    <section v-if="showForm" class="theme-card p-6 sm:p-8 space-y-6 border-primary/35">
      <div class="border-b border-outline-variant/20 pb-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h3 class="font-headline-md text-xl text-on-surface font-normal">
          Nueva Tarjeta de Crédito o Débito
        </h3>
        <span class="inline-flex items-center gap-1.5 text-[11px] text-silver-muted">
          <span class="material-symbols-outlined text-sm text-primary">verified_user</span>
          <span>Solo se guarda referencia segura (últimos 4 dígitos y expiración)</span>
        </span>
      </div>

      <VeeForm
        v-slot="{ values }"
        :validation-schema="paymentCardFormSchema"
        class="grid grid-cols-1 lg:grid-cols-12 gap-7 items-center"
        @submit="onSubmitCard"
      >
        <!-- Vista previa en tiempo real -->
        <div class="lg:col-span-5">
          <div
            class="relative rounded-2xl p-6 aspect-[1.58/1] flex flex-col justify-between overflow-hidden border border-primary/40 bg-gradient-to-br from-surface-container-highest via-surface-container-low to-surface-container-lowest shadow-2xl shadow-black/50"
          >
            <div class="absolute -right-10 -top-10 w-40 h-40 rounded-full bg-primary/10 blur-2xl pointer-events-none" />
            <div class="flex items-center justify-between relative z-10">
              <!-- Chip metálico -->
              <div class="w-10 h-7 rounded-md border border-primary/50 bg-gradient-to-br from-brand-gold/40 to-brand-gold-dark/20 flex items-center justify-center">
                <div class="w-6 h-4 border border-primary/40 rounded-sm" />
              </div>
              <span class="font-label-caps text-xs uppercase tracking-[0.2em] text-primary font-semibold">
                {{ formatBrandLabel(detectCardBrand(String(values.card_number ?? ''))) }}
              </span>
            </div>

            <div class="space-y-4 relative z-10">
              <p class="font-mono text-base sm:text-lg tracking-[0.16em] text-on-surface">
                {{ formatCardNumberDisplay(String(values.card_number ?? '')) }}
              </p>

              <div class="flex items-end justify-between gap-3">
                <div class="min-w-0">
                  <span class="block font-label-caps text-[8px] uppercase tracking-widest text-outline">
                    Titular
                  </span>
                  <span class="block font-label-caps text-[11px] uppercase tracking-wider text-silver truncate">
                    {{ values.cardholder_name || 'NOMBRE DEL TITULAR' }}
                  </span>
                </div>
                <div class="text-right shrink-0">
                  <span class="block font-label-caps text-[8px] uppercase tracking-widest text-outline">
                    Vence
                  </span>
                  <span class="font-mono text-xs text-silver">
                    {{ values.exp_month || 'MM' }}/{{ values.exp_year ? String(values.exp_year).slice(-2) : 'AA' }}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Campos Vee-Validate + Yup -->
        <div class="lg:col-span-7 grid grid-cols-1 sm:grid-cols-6 gap-4">
          <div class="sm:col-span-6 space-y-1.5">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="card-holder">
              Nombre en la Tarjeta <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage }" name="cardholder_name">
              <input
                id="card-holder"
                v-bind="field"
                type="text"
                autocomplete="cc-name"
                placeholder="SANTIAGO DE LA CRUZ"
                :disabled="isSubmitting"
                class="theme-input uppercase"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              />
            </VeeField>
            <VeeErrorMessage name="cardholder_name" class="block text-[11px] text-error pt-0.5" />
          </div>

          <div class="sm:col-span-6 space-y-1.5">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="card-num">
              Número de Tarjeta (15 o 16 dígitos) <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="card_number">
              <input
                id="card-num"
                :name="field.name"
                :value="field.value ?? ''"
                type="text"
                inputmode="numeric"
                maxlength="16"
                autocomplete="cc-number"
                placeholder="4242424242424242"
                :disabled="isSubmitting"
                class="theme-input font-mono tracking-wider"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                @keydown="blockNonDigitKeys"
                @input="sanitizeDigits($event, handleChange, 16)"
                @blur="handleBlur"
              />
            </VeeField>
            <VeeErrorMessage name="card_number" class="block text-[11px] text-error pt-0.5" />
          </div>

          <div class="sm:col-span-2 space-y-1.5">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="card-month">
              Mes (MM) <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="exp_month">
              <input
                id="card-month"
                :name="field.name"
                :value="field.value ?? ''"
                type="text"
                inputmode="numeric"
                maxlength="2"
                autocomplete="cc-exp-month"
                placeholder="08"
                :disabled="isSubmitting"
                class="theme-input font-mono text-center"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                @keydown="blockNonDigitKeys"
                @input="sanitizeDigits($event, handleChange, 2)"
                @blur="handleBlur"
              />
            </VeeField>
            <VeeErrorMessage name="exp_month" class="block text-[11px] text-error pt-0.5" />
          </div>

          <div class="sm:col-span-2 space-y-1.5">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="card-year">
              Año (AA/AAAA) <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="exp_year">
              <input
                id="card-year"
                :name="field.name"
                :value="field.value ?? ''"
                type="text"
                inputmode="numeric"
                maxlength="4"
                autocomplete="cc-exp-year"
                placeholder="2028"
                :disabled="isSubmitting"
                class="theme-input font-mono text-center"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                @keydown="blockNonDigitKeys"
                @input="sanitizeDigits($event, handleChange, 4)"
                @blur="handleBlur"
              />
            </VeeField>
            <VeeErrorMessage name="exp_year" class="block text-[11px] text-error pt-0.5" />
          </div>

          <div class="sm:col-span-2 space-y-1.5">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="card-cvv">
              CVV <span class="text-primary">*</span>
            </label>
            <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="cvv">
              <input
                id="card-cvv"
                :name="field.name"
                :value="field.value ?? ''"
                type="password"
                inputmode="numeric"
                maxlength="4"
                autocomplete="cc-csc"
                placeholder="123"
                :disabled="isSubmitting"
                class="theme-input font-mono text-center"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                @keydown="blockNonDigitKeys"
                @input="sanitizeDigits($event, handleChange, 4)"
                @blur="handleBlur"
              />
            </VeeField>
            <VeeErrorMessage name="cvv" class="block text-[11px] text-error pt-0.5" />
          </div>

          <div class="sm:col-span-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <label class="inline-flex items-center gap-2.5 text-xs text-silver cursor-pointer select-none">
              <input
                v-model="makeDefaultOnSubmit"
                type="checkbox"
                class="rounded border-outline-variant/40 bg-surface-container-lowest text-primary focus:ring-primary"
              />
              <span>Definir como tarjeta principal</span>
            </label>

            <button type="submit" :disabled="isSubmitting" class="theme-btn-primary px-7 py-3 text-xs">
              <span>{{ isSubmitting ? 'Guardando...' : 'Guardar Tarjeta' }}</span>
              <span class="material-symbols-outlined text-base">lock</span>
            </button>
          </div>
        </div>
      </VeeForm>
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
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import {
  detectCardBrand,
  formatCardNumberDisplay,
  paymentCardFormSchema,
} from '~/schemas/account'
import type { CustomerPaymentMethod } from '~/types/shop'
import { applyLaravelErrors, blockNonDigitKeys, sanitizeDigits } from '~/utils/formErrors'

const api = useApi()

const isLoading = ref(true)
const isSubmitting = ref(false)
const showForm = ref(false)
const makeDefaultOnSubmit = ref(true)

const paymentMethods = ref<CustomerPaymentMethod[]>([])
const feedbackSuccess = ref<string | null>(null)
const feedbackError = ref<string | null>(null)

function toggleForm() {
  feedbackSuccess.value = null
  feedbackError.value = null
  showForm.value = !showForm.value
  if (showForm.value) {
    makeDefaultOnSubmit.value = paymentMethods.value.length === 0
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

async function onSubmitCard(values: any, { setErrors, resetForm }: any) {
  feedbackSuccess.value = null
  feedbackError.value = null
  isSubmitting.value = true

  try {
    const rawDigits = String(values.card_number).replace(/\D+/g, '')
    const brand = detectCardBrand(rawDigits)
    const lastFour = rawDigits.slice(-4)
    const rawYear = String(values.exp_year).trim()
    const normalizedYear = rawYear.length === 2 ? Number.parseInt(`20${rawYear}`, 10) : Number.parseInt(rawYear, 10)
    const expMonth = Number.parseInt(String(values.exp_month), 10)

    // PCI-safe: nunca enviamos PAN completo ni CVV al backend; solo metadata tokenizada.
    const res = await api.post<{ message: string }>('/account/payment-methods', {
      gateway: 'stripe',
      card_brand: brand,
      card_last_four: lastFour,
      exp_month: expMonth,
      exp_year: normalizedYear,
      is_default: makeDefaultOnSubmit.value,
    })

    feedbackSuccess.value = res.message
    resetForm()
    showForm.value = false
    await fetchPaymentMethods()
  } catch (err: any) {
    feedbackError.value = applyLaravelErrors(err, setErrors)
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
