<template>
  <div class="space-y-6">
    <!-- Encabezado y botón Nueva Dirección -->
    <div class="theme-card p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
      <div class="space-y-1">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Libreta de Envíos
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Direcciones de Entrega
        </h2>
        <p class="text-xs text-silver-muted">
          Guarda tus domicilios en México con autorrelleno automático por Código Postal.
        </p>
      </div>

      <button
        type="button"
        class="shrink-0"
        :class="showForm ? 'theme-btn-secondary px-5 py-2.5 text-xs' : 'theme-btn-primary px-6 py-3 text-xs'"
        @click="showForm ? closeForm() : openCreateForm()"
      >
        <span class="material-symbols-outlined text-base">{{ showForm ? 'close' : 'add_location_alt' }}</span>
        <span>{{ showForm ? 'Cancelar' : 'Nueva Dirección' }}</span>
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

    <!-- Formulario Crear / Editar Dirección -->
    <section v-if="showForm" class="theme-card p-6 sm:p-8 space-y-5 border-primary/35">
      <div class="border-b border-outline-variant/20 pb-3">
        <h3 class="font-headline-md text-xl text-on-surface font-normal">
          {{ editingAddress ? 'Editar Dirección' : 'Agregar Nueva Dirección' }}
        </h3>
      </div>

      <VeeForm
        :key="formRenderKey"
        v-slot="{ setFieldValue }"
        :validation-schema="addressFormSchema"
        :initial-values="formInitialValues"
        class="grid grid-cols-1 sm:grid-cols-2 gap-4"
        @submit="onSubmitAddress"
      >
        <div class="sm:col-span-2 space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-label">
            Etiqueta (Opcional, ej. Casa, Oficina)
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="label">
            <input
              id="addr-label"
              v-bind="field"
              type="text"
              placeholder="Casa"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="label" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-recipient">
            Quien recibe <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="recipient_name">
            <input
              id="addr-recipient"
              v-bind="field"
              type="text"
              placeholder="Nombre completo"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="recipient_name" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-phone">
            Teléfono de entrega (10 dígitos) <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="recipient_phone">
            <input
              id="addr-phone"
              :name="field.name"
              :value="field.value ?? ''"
              type="tel"
              inputmode="numeric"
              maxlength="10"
              placeholder="9611234567"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              @keydown="blockNonDigitKeys"
              @input="sanitizeDigits($event, handleChange, 10)"
              @blur="handleBlur"
            />
          </VeeField>
          <VeeErrorMessage name="recipient_phone" class="block text-[11px] text-error pt-0.5" />
        </div>

        <!-- Código Postal con autorrelleno SEPOMEX -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-cp">
              Código Postal (5 dígitos) <span class="text-primary">*</span>
            </label>
            <span v-if="postalLookupStatus === 'loading'" class="text-[11px] text-primary animate-pulse">
              Buscando...
            </span>
          </div>
          <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="postal_code">
            <input
              id="addr-cp"
              :name="field.name"
              :value="field.value ?? ''"
              type="text"
              inputmode="numeric"
              maxlength="5"
              placeholder="29000"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              @keydown="blockNonDigitKeys"
              @input="onPostalCodeInput($event, handleChange, setFieldValue)"
              @blur="handleBlur"
            />
          </VeeField>
          <VeeErrorMessage name="postal_code" class="block text-[11px] text-error pt-0.5" />
          <p v-if="postalLookupStatus === 'found' && postalLookupHint" class="text-[11px] text-primary pt-0.5">
            &check; {{ postalLookupHint }}
          </p>
          <p v-else-if="postalLookupStatus === 'not_found' && postalLookupHint" class="text-[11px] text-silver-muted pt-0.5">
            {{ postalLookupHint }}
          </p>
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-state">
            Estado <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="state_code">
            <div class="relative">
              <select
                id="addr-state"
                v-bind="field"
                :disabled="isSubmitting"
                class="theme-input pr-10 appearance-none"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
              >
                <option value="" disabled>Selecciona un estado</option>
                <option v-for="st in MEXICAN_STATES" :key="st.code" :value="st.code">
                  {{ st.name }}
                </option>
              </select>
              <span class="material-symbols-outlined text-lg text-outline pointer-events-none absolute inset-y-0 right-3 flex items-center">
                expand_more
              </span>
            </div>
          </VeeField>
          <VeeErrorMessage name="state_code" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-city">
            Ciudad / Municipio <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="city">
            <input
              id="addr-city"
              v-bind="field"
              type="text"
              placeholder="Tuxtla Gutiérrez"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="city" class="block text-[11px] text-error pt-0.5" />
        </div>

        <!-- Colonia -->
        <div class="space-y-1.5">
          <div class="flex items-center justify-between gap-2">
            <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-neighborhood">
              Colonia <span class="text-primary">*</span>
            </label>
            <button
              v-if="neighborhoodOptions.length > 1 && useManualNeighborhood"
              type="button"
              class="text-[11px] text-primary hover:underline"
              @click="switchToSuggestedNeighborhoods(setFieldValue)"
            >
              Ver lista sugerida
            </button>
          </div>
          <VeeField
            v-if="neighborhoodOptions.length > 1 && !useManualNeighborhood"
            v-slot="{ field, errorMessage, handleChange, handleBlur }"
            name="neighborhood"
          >
            <div class="relative">
              <select
                id="addr-neighborhood"
                :name="field.name"
                :value="field.value ?? ''"
                :disabled="isSubmitting"
                class="theme-input pr-10 appearance-none"
                :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                @change="onNeighborhoodSelectChange($event, handleChange, setFieldValue)"
                @blur="handleBlur"
              >
                <option value="" disabled>
                  Selecciona una colonia ({{ neighborhoodOptions.length }})
                </option>
                <option v-for="col in neighborhoodOptions" :key="col" :value="col">
                  {{ col }}
                </option>
                <option value="__MANUAL__">Otra colonia (escribir manualmente)</option>
              </select>
              <span class="material-symbols-outlined text-lg text-outline pointer-events-none absolute inset-y-0 right-3 flex items-center">
                expand_more
              </span>
            </div>
          </VeeField>
          <VeeField v-else v-slot="{ field, errorMessage }" name="neighborhood">
            <input
              id="addr-neighborhood"
              v-bind="field"
              type="text"
              placeholder="Centro"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="neighborhood" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="sm:col-span-2 space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-street">
            Calle <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="street">
            <input
              id="addr-street"
              v-bind="field"
              type="text"
              placeholder="Av. Central Poniente"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="street" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-ext">
            Número Exterior <span class="text-primary">*</span>
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="ext_number" :validate-on-input="true">
            <input
              id="addr-ext"
              v-bind="field"
              type="text"
              placeholder="124"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="ext_number" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-int">
            Interior / Depto (Opcional)
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="int_number" :validate-on-input="true">
            <input
              id="addr-int"
              v-bind="field"
              type="text"
              placeholder="Depto 4B"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="int_number" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="sm:col-span-2 space-y-1.5">
          <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="addr-ref">
            Referencias de entrega (Opcional)
          </label>
          <VeeField v-slot="{ field, errorMessage }" name="delivery_references">
            <input
              id="addr-ref"
              v-bind="field"
              type="text"
              maxlength="255"
              placeholder="Portón negro, entre calle 2 y 3"
              :disabled="isSubmitting"
              class="theme-input"
              :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
            />
          </VeeField>
          <VeeErrorMessage name="delivery_references" class="block text-[11px] text-error pt-0.5" />
        </div>

        <div class="sm:col-span-2 flex items-center justify-between pt-2">
          <label class="inline-flex items-center gap-2.5 text-xs text-silver cursor-pointer select-none">
            <input
              v-model="makeDefaultOnSubmit"
              type="checkbox"
              class="rounded border-outline-variant/40 bg-surface-container-lowest text-primary focus:ring-primary"
            />
            <span>Usar como dirección principal de envío</span>
          </label>

          <button type="submit" :disabled="isSubmitting" class="theme-btn-primary px-7 py-3 text-xs">
            <span>{{ isSubmitting ? 'Guardando...' : editingAddress ? 'Actualizar Dirección' : 'Guardar Dirección' }}</span>
            <span class="material-symbols-outlined text-base">check</span>
          </button>
        </div>
      </VeeForm>
    </section>

    <!-- Cargando -->
    <div v-if="isLoading" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando tus direcciones guardadas...
    </div>

    <!-- Sin direcciones -->
    <div v-else-if="addresses.length === 0 && !showForm" class="theme-card p-10 text-center space-y-4">
      <div class="w-14 h-14 rounded-full bg-surface-container border border-outline-variant/25 flex items-center justify-center text-primary mx-auto">
        <span class="material-symbols-outlined text-2xl">location_off</span>
      </div>
      <div class="space-y-1.5 max-w-md mx-auto">
        <h3 class="font-headline-md text-xl text-on-surface font-normal">
          Aún no tienes direcciones guardadas
        </h3>
        <p class="text-xs text-silver-muted">
          Agrega una dirección para agilizar tus próximos pedidos y suscripciones.
        </p>
      </div>
      <button type="button" class="theme-btn-primary px-6 py-3 text-xs" @click="openCreateForm()">
        <span>Agregar Primera Dirección</span>
        <span class="material-symbols-outlined text-base">add</span>
      </button>
    </div>

    <!-- Grid de Direcciones Guardadas -->
    <div v-else-if="addresses.length > 0" class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <article
        v-for="addr in addresses"
        :key="addr.id"
        class="theme-card p-6 flex flex-col justify-between gap-5 transition-colors duration-200"
        :class="addr.is_default_shipping ? 'border-primary/50' : 'hover:border-outline/50'"
      >
        <div class="space-y-3">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2 min-w-0">
              <span class="material-symbols-outlined text-lg text-primary shrink-0">location_on</span>
              <h3 class="font-headline-md text-lg text-on-surface font-normal truncate">
                {{ addr.label || 'Dirección de Entrega' }}
              </h3>
            </div>
            <span
              v-if="addr.is_default_shipping"
              class="font-label-caps text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/35 font-semibold shrink-0"
            >
              Predeterminada
            </span>
          </div>

          <div class="text-xs space-y-1 text-silver-muted leading-relaxed">
            <p class="text-on-surface font-medium">
              {{ addr.recipient_name }} &middot; {{ addr.recipient_phone }}
            </p>
            <p>
              {{ addr.street }} {{ addr.ext_number }}
              <span v-if="addr.int_number">, Int. {{ addr.int_number }}</span>
            </p>
            <p>
              Col. {{ addr.neighborhood }}, CP {{ addr.postal_code }}
            </p>
            <p>
              {{ addr.city }}, {{ addr.state_name }}
            </p>
            <p v-if="addr.delivery_references" class="text-[11px] text-outline italic pt-1">
              {{ addr.delivery_references }}
            </p>
          </div>
        </div>

        <div class="pt-4 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-2 text-[11px]">
          <button
            v-if="!addr.is_default_shipping"
            type="button"
            class="text-primary hover:underline font-medium"
            @click="setDefaultAddress(addr.id)"
          >
            Usar como predeterminada
          </button>
          <span v-else class="text-outline text-[10.5px]">Envío principal</span>

          <div class="flex items-center gap-3">
            <button
              type="button"
              class="text-silver hover:text-primary transition-colors"
              @click="openEditForm(addr)"
            >
              Editar
            </button>
            <button
              type="button"
              class="text-silver-muted hover:text-error transition-colors"
              @click="deleteAddress(addr.id)"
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
import { addressFormSchema } from '~/schemas/account'
import { MEXICAN_STATES } from '~/schemas/checkout'
import type { CustomerAddress, PostalCodeLookupResponse } from '~/types/shop'
import { useAuthStore } from '~/stores/auth'
import { applyLaravelErrors, blockNonDigitKeys, sanitizeDigits } from '~/utils/formErrors'

const api = useApi()
const authStore = useAuthStore()

const isLoading = ref(true)
const isSubmitting = ref(false)
const showForm = ref(false)
const formRenderKey = ref(0)
const editingAddress = ref<CustomerAddress | null>(null)
const makeDefaultOnSubmit = ref(true)

const addresses = ref<CustomerAddress[]>([])
const feedbackSuccess = ref<string | null>(null)
const feedbackError = ref<string | null>(null)

const postalLookupStatus = ref<'idle' | 'loading' | 'found' | 'not_found'>('idle')
const postalLookupHint = ref<string | null>(null)
const neighborhoodOptions = ref<string[]>([])
const useManualNeighborhood = ref(false)
const lastLookedUpPostalCode = ref('')
let lookupRequestId = 0

const formInitialValues = computed(() => {
  if (editingAddress.value) {
    return {
      label: editingAddress.value.label ?? '',
      recipient_name: editingAddress.value.recipient_name,
      recipient_phone: editingAddress.value.recipient_phone.replace(/\D+/g, '').slice(0, 10),
      postal_code: editingAddress.value.postal_code.replace(/\D+/g, '').slice(0, 5),
      state_code: editingAddress.value.state_code,
      city: editingAddress.value.city,
      neighborhood: editingAddress.value.neighborhood,
      street: editingAddress.value.street,
      ext_number: editingAddress.value.ext_number,
      int_number: editingAddress.value.int_number ?? '',
      delivery_references: editingAddress.value.delivery_references ?? '',
    }
  }

  return {
    label: '',
    recipient_name: authStore.user?.name ?? '',
    recipient_phone: (authStore.user?.phone ?? '').replace(/\D+/g, '').slice(0, 10),
    postal_code: '',
    state_code: 'CHIS',
    city: '',
    neighborhood: '',
    street: '',
    ext_number: '',
    int_number: '',
    delivery_references: '',
  }
})

async function fetchAddresses() {
  isLoading.value = true
  try {
    const res = await api.get<{ addresses: CustomerAddress[] }>('/account/addresses')
    addresses.value = res.addresses
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No pudimos cargar tus direcciones.'
  } finally {
    isLoading.value = false
  }
}

function resetPostalLookup() {
  lookupRequestId++
  postalLookupStatus.value = 'idle'
  postalLookupHint.value = null
  neighborhoodOptions.value = []
  useManualNeighborhood.value = false
  lastLookedUpPostalCode.value = ''
}

function openCreateForm() {
  feedbackError.value = null
  feedbackSuccess.value = null
  editingAddress.value = null
  makeDefaultOnSubmit.value = addresses.value.length === 0
  resetPostalLookup()
  formRenderKey.value++
  showForm.value = true
}

function openEditForm(addr: CustomerAddress) {
  feedbackError.value = null
  feedbackSuccess.value = null
  editingAddress.value = addr
  makeDefaultOnSubmit.value = addr.is_default_shipping
  resetPostalLookup()
  formRenderKey.value++
  showForm.value = true
}

function closeForm() {
  showForm.value = false
  editingAddress.value = null
  resetPostalLookup()
}

function onPostalCodeInput(
  event: Event,
  handleChange: (value: string) => void,
  setFieldValue: (field: any, value: any) => void
) {
  sanitizeDigits(event, handleChange, 5)
  const digits = ((event.target as HTMLInputElement | null)?.value ?? '').replace(/\D+/g, '').slice(0, 5)

  if (digits.length < 5) {
    resetPostalLookup()
    return
  }

  if (digits !== lastLookedUpPostalCode.value) {
    void lookupPostalCode(digits, setFieldValue)
  }
}

async function lookupPostalCode(
  postalCode: string,
  setFieldValue: (field: any, value: any) => void
) {
  const currentRequestId = ++lookupRequestId
  lastLookedUpPostalCode.value = postalCode
  postalLookupStatus.value = 'loading'
  postalLookupHint.value = null

  try {
    const data = await api.get<PostalCodeLookupResponse>(`/catalog/postal-codes/${postalCode}`)
    if (currentRequestId !== lookupRequestId) return

    const cityOrMunicipality = data.city || data.municipality || ''
    setFieldValue('state_code', data.state_code)
    setFieldValue('city', cityOrMunicipality)

    neighborhoodOptions.value = data.neighborhoods || []
    useManualNeighborhood.value = false

    if (neighborhoodOptions.value.length === 1) {
      setFieldValue('neighborhood', neighborhoodOptions.value[0])
    } else if (neighborhoodOptions.value.length > 1) {
      setFieldValue('neighborhood', '')
    }

    postalLookupStatus.value = 'found'
    postalLookupHint.value = `${cityOrMunicipality}, ${data.state_name}`
  } catch {
    if (currentRequestId !== lookupRequestId) return

    neighborhoodOptions.value = []
    useManualNeighborhood.value = false
    postalLookupStatus.value = 'not_found'
    postalLookupHint.value = 'CP no encontrado en el catálogo; ingresa los datos manualmente.'
  }
}

function onNeighborhoodSelectChange(
  event: Event,
  handleChange: (value: string) => void,
  setFieldValue: (field: any, value: any) => void
) {
  const selected = (event.target as HTMLSelectElement | null)?.value ?? ''
  if (selected === '__MANUAL__') {
    useManualNeighborhood.value = true
    setFieldValue('neighborhood', '')
    return
  }
  handleChange(selected)
}

function switchToSuggestedNeighborhoods(setFieldValue: (field: any, value: any) => void) {
  useManualNeighborhood.value = false
  setFieldValue('neighborhood', '')
}

async function onSubmitAddress(values: any, { setErrors }: any) {
  feedbackError.value = null
  feedbackSuccess.value = null
  isSubmitting.value = true

  try {
    const foundState = MEXICAN_STATES.find((s) => s.code === values.state_code)
    const payload = {
      label: values.label || null,
      recipient_name: values.recipient_name,
      recipient_phone: values.recipient_phone,
      postal_code: values.postal_code,
      state_code: values.state_code,
      state_name: foundState?.name ?? values.state_code,
      city: values.city,
      municipality: values.city,
      neighborhood: values.neighborhood,
      street: values.street,
      ext_number: values.ext_number,
      int_number: values.int_number || null,
      delivery_references: values.delivery_references || null,
      is_default_shipping: makeDefaultOnSubmit.value,
    }

    if (editingAddress.value) {
      const res = await api.patch<{ message: string }>(`/account/addresses/${editingAddress.value.id}`, payload)
      feedbackSuccess.value = res.message
    } else {
      const res = await api.post<{ message: string }>('/account/addresses', payload)
      feedbackSuccess.value = res.message
    }

    closeForm()
    await fetchAddresses()
  } catch (err: any) {
    feedbackError.value = applyLaravelErrors(err, setErrors)
  } finally {
    isSubmitting.value = false
  }
}

async function setDefaultAddress(addressId: number) {
  feedbackError.value = null
  feedbackSuccess.value = null
  try {
    const res = await api.post<{ message: string }>(`/account/addresses/${addressId}/default`)
    feedbackSuccess.value = res.message
    await fetchAddresses()
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo cambiar la dirección predeterminada.'
  }
}

async function deleteAddress(addressId: number) {
  feedbackError.value = null
  feedbackSuccess.value = null
  try {
    const res = await api.delete<{ message: string }>(`/account/addresses/${addressId}`)
    feedbackSuccess.value = res.message
    await fetchAddresses()
  } catch (err: any) {
    feedbackError.value = err?.data?.message || 'No se pudo eliminar la dirección.'
  }
}

onMounted(() => {
  void fetchAddresses()
})
</script>
