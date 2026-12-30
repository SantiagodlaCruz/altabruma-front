<template>
  <div class="max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-16 space-y-10">
    <!-- Cabecera -->
    <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/20 pb-6">
      <div class="space-y-2">
        <NuxtLink
          to="/tienda"
          class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider text-silver-muted hover:text-primary transition-colors"
        >
          <span class="material-symbols-outlined text-sm">west</span>
          <span>Seguir comprando</span>
        </NuxtLink>
        <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
          Finalizar Pedido
        </h1>
      </div>

      <div
        v-if="!authStore.isAuthenticated"
        class="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-surface-container-low border border-outline-variant/25 text-xs text-silver-muted"
      >
        <span class="w-1.5 h-1.5 rounded-full bg-primary"></span>
        <span>Checkout como <strong class="text-on-surface">Invitado</strong></span>
      </div>
    </div>

    <!-- Panel de Confirmación de Tarjeta (Stripe Elements / Sandbox) -->
    <div v-if="pendingCardOrder" class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <div class="lg:col-span-7">
        <StripeCardPaymentPanel
          :order-number="pendingCardOrder.order.order_number"
          :public-tracking-token="pendingCardOrder.public_tracking_token"
          :payment-intent-id="pendingCardOrder.payment.intent_id"
          :client-secret="pendingCardOrder.payment.client_secret"
          :amount-mxn="pendingCardOrder.order.financials.grand_total_mxn"
          :mode="pendingCardOrder.payment.mode"
          :has-subscription="pendingCardOrder.payment.has_subscription"
          :saved-cards="savedCards"
          :selected-saved-card-id="selectedSavedCardId"
          @confirmed="handleCardPaymentConfirmed"
        />
      </div>

      <aside class="lg:col-span-5 theme-card p-6 sm:p-8 space-y-4 text-xs">
        <div class="border-b border-outline-variant/20 pb-3 flex items-center justify-between">
          <h2 class="font-headline-md text-xl text-on-surface font-normal">Resumen del Pedido</h2>
          <span class="font-label-numeric text-primary font-semibold">{{ pendingCardOrder.order.order_number }}</span>
        </div>
        <div class="flex justify-between text-silver-muted">
          <span>Subtotal</span>
          <span class="font-label-numeric text-on-surface">{{ formatMxn(pendingCardOrder.order.financials.subtotal_mxn) }}</span>
        </div>
        <div class="flex justify-between text-silver-muted">
          <span>Envío</span>
          <span class="font-label-numeric text-on-surface">
            {{ pendingCardOrder.order.financials.shipping_total_mxn === 0 ? 'Gratis' : formatMxn(pendingCardOrder.order.financials.shipping_total_mxn) }}
          </span>
        </div>
        <div class="pt-3 border-t border-outline-variant/20 flex justify-between items-baseline">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-silver">Total</span>
          <span class="font-numeric text-2xl text-primary font-semibold tracking-tight">
            {{ formatMxn(pendingCardOrder.order.financials.grand_total_mxn) }}
          </span>
        </div>
        <p class="text-[11px] text-outline text-right">
          <template v-if="pendingCardOrder.order.financials.items_tax_total_mxn + pendingCardOrder.order.financials.shipping_tax_mxn > 0">
            Precios en MXN · Incluye {{ formatMxn(pendingCardOrder.order.financials.items_tax_total_mxn + pendingCardOrder.order.financials.shipping_tax_mxn) }} de IVA
          </template>
          <template v-else>
            Precios en MXN · IVA incluido (Café tasa 0%)
          </template>
        </p>
      </aside>
    </div>

    <!-- Cargando bolsa -->
    <div v-else-if="cartStore.isLoading && cartStore.isEmpty" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando tu bolsa de compras...
    </div>

    <!-- Bolsa vacía -->
    <div
      v-else-if="cartStore.isEmpty"
      class="theme-card p-10 sm:p-14 text-center space-y-5 max-w-xl mx-auto"
    >
      <div class="w-16 h-16 rounded-full bg-surface-container border border-outline-variant/25 flex items-center justify-center text-primary mx-auto">
        <span class="material-symbols-outlined text-3xl">shopping_bag</span>
      </div>
      <div class="space-y-2">
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">Tu bolsa está vacía</h2>
        <p class="text-xs text-silver-muted leading-relaxed">
          Agrega café o equipamiento desde la tienda antes de continuar al pago.
        </p>
      </div>
      <NuxtLink to="/tienda" class="theme-btn-primary px-7 py-3.5">
        <span>Explorar Tienda</span>
        <span class="material-symbols-outlined text-base">arrow_forward</span>
      </NuxtLink>
    </div>

    <!-- Formulario de Checkout (Vee-Validate directo + Yup) + Resumen -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
      <VeeForm
        v-slot="{ setFieldValue, values }"
        :validation-schema="checkoutSchema"
        :initial-values="initialCheckoutValues"
        class="lg:col-span-7 space-y-6"
        @submit="onSubmit"
      >
        <!-- Error General -->
        <div
          v-if="generalError"
          class="rounded-lg p-4 bg-error-container/30 border border-error/40 text-error text-xs flex items-start gap-2.5"
        >
          <span class="material-symbols-outlined text-base shrink-0 mt-0.5">error</span>
          <div class="flex-1">{{ generalError }}</div>
          <button type="button" class="opacity-70 hover:opacity-100" @click="generalError = null">&times;</button>
        </div>

        <!-- 1. Datos de Contacto (Invitado o Cuenta) -->
        <section class="theme-card p-6 sm:p-8 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-4">
            <div>
              <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
                Paso 01
              </span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                {{ authStore.isAuthenticated ? 'Datos de Tu Cuenta' : 'Información de Invitado' }}
              </h2>
            </div>

            <NuxtLink
              v-if="!authStore.isAuthenticated"
              to="/login?redirect=/checkout"
              class="text-xs text-primary hover:underline"
            >
              ¿Ya tienes cuenta? Inicia sesión
            </NuxtLink>
          </div>

          <div v-if="authStore.isAuthenticated && authStore.user" class="text-xs text-silver-muted space-y-1">
            <p><strong class="text-on-surface">Nombre:</strong> {{ authStore.user.name }}</p>
            <p><strong class="text-on-surface">Correo:</strong> {{ authStore.user.email }}</p>
            <p v-if="authStore.user.phone"><strong class="text-on-surface">Teléfono:</strong> {{ authStore.user.phone }}</p>
          </div>

          <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Nombre Completo -->
            <div class="sm:col-span-2 space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="guest_name">
                Nombre Completo <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="guest_name">
                <input
                  id="guest_name"
                  v-bind="field"
                  type="text"
                  autocomplete="name"
                  placeholder="Mariana Morales"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="guest_name" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Correo Electrónico -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="guest_email">
                Correo Electrónico <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="guest_email">
                <input
                  id="guest_email"
                  v-bind="field"
                  type="email"
                  autocomplete="email"
                  placeholder="tu@correo.com"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="guest_email" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Teléfono / WhatsApp (10 dígitos numéricos) -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="guest_phone">
                Teléfono / WhatsApp (10 dígitos) <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="guest_phone">
                <input
                  id="guest_phone"
                  :name="field.name"
                  :value="field.value ?? ''"
                  type="tel"
                  inputmode="numeric"
                  maxlength="10"
                  autocomplete="tel"
                  placeholder="9611234567"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                  @keydown="blockNonDigitKeys"
                  @input="sanitizeDigits($event, handleChange, 10)"
                  @blur="handleBlur"
                />
              </VeeField>
              <VeeErrorMessage name="guest_phone" class="block text-[11px] text-error pt-0.5" />
            </div>
          </div>
        </section>

        <!-- 2. Dirección de Envío -->
        <section class="theme-card p-6 sm:p-8 space-y-5">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-4">
            <div>
              <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
                Paso 02
              </span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                Dirección de Envío (México)
              </h2>
            </div>

            <button
              type="button"
              class="text-[11px] text-primary hover:underline text-left sm:text-right"
              @click="copyContactToRecipient(values, setFieldValue)"
            >
              Usar mismos datos de contacto
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <!-- Quien recibe -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="recipient_name">
                Quien recibe <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.recipient_name">
                <input
                  id="recipient_name"
                  v-bind="field"
                  type="text"
                  placeholder="Nombre completo"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.recipient_name" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Teléfono de entrega (10 dígitos numéricos) -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="recipient_phone">
                Teléfono de entrega (10 dígitos) <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="shipping_address.recipient_phone">
                <input
                  id="recipient_phone"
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
              <VeeErrorMessage name="shipping_address.recipient_phone" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Código Postal (5 dígitos numéricos con autorrelleno SEPOMEX) -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="postal_code">
                  Código Postal (5 dígitos) <span class="text-primary">*</span>
                </label>
                <span v-if="postalLookupStatus === 'loading'" class="text-[11px] text-primary animate-pulse">
                  Buscando...
                </span>
              </div>
              <VeeField v-slot="{ field, errorMessage, handleChange, handleBlur }" name="shipping_address.postal_code">
                <input
                  id="postal_code"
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
              <VeeErrorMessage name="shipping_address.postal_code" class="block text-[11px] text-error pt-0.5" />
              <p
                v-if="postalLookupStatus === 'found' && postalLookupHint"
                class="text-[11px] text-primary pt-0.5"
              >
                &check; {{ postalLookupHint }}
              </p>
              <p
                v-else-if="postalLookupStatus === 'not_found' && postalLookupHint"
                class="text-[11px] text-silver-muted pt-0.5"
              >
                {{ postalLookupHint }}
              </p>
            </div>

            <!-- Estado -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="state_code">
                Estado <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.state_code">
                <div class="relative">
                  <select
                    id="state_code"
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
                  <span
                    class="material-symbols-outlined text-lg text-outline pointer-events-none absolute inset-y-0 right-3 flex items-center"
                  >
                    expand_more
                  </span>
                </div>
              </VeeField>
              <VeeErrorMessage name="shipping_address.state_code" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Ciudad / Municipio -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="city">
                Ciudad / Municipio <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.city">
                <input
                  id="city"
                  v-bind="field"
                  type="text"
                  placeholder="Tuxtla Gutiérrez"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.city" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Colonia (Selector inteligente SEPOMEX o entrada manual) -->
            <div class="space-y-1.5">
              <div class="flex items-center justify-between gap-2">
                <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="neighborhood">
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
                name="shipping_address.neighborhood"
              >
                <div class="relative">
                  <select
                    id="neighborhood"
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
                  <span
                    class="material-symbols-outlined text-lg text-outline pointer-events-none absolute inset-y-0 right-3 flex items-center"
                  >
                    expand_more
                  </span>
                </div>
              </VeeField>
              <VeeField v-else v-slot="{ field, errorMessage }" name="shipping_address.neighborhood">
                <input
                  id="neighborhood"
                  v-bind="field"
                  type="text"
                  placeholder="Centro"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.neighborhood" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Calle -->
            <div class="sm:col-span-2 space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="street">
                Calle <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.street">
                <input
                  id="street"
                  v-bind="field"
                  type="text"
                  placeholder="Av. Central Poniente"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.street" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Número Exterior -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="ext_number">
                Número Exterior <span class="text-primary">*</span>
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.ext_number" :validate-on-input="true">
                <input
                  id="ext_number"
                  v-bind="field"
                  type="text"
                  placeholder="124"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.ext_number" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Interior -->
            <div class="space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="int_number">
                Interior / Depto (Opcional)
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.int_number" :validate-on-input="true">
                <input
                  id="int_number"
                  v-bind="field"
                  type="text"
                  placeholder="Depto 4B"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.int_number" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Referencias -->
            <div class="sm:col-span-2 space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="delivery_references">
                Referencias de entrega (Opcional)
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="shipping_address.delivery_references">
                <input
                  id="delivery_references"
                  v-bind="field"
                  type="text"
                  maxlength="255"
                  placeholder="Portón negro, entre calle 2 y 3"
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="shipping_address.delivery_references" class="block text-[11px] text-error pt-0.5" />
            </div>

            <!-- Notas del pedido -->
            <div class="sm:col-span-2 space-y-1.5">
              <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="customer_notes">
                Notas del pedido (Opcional)
              </label>
              <VeeField v-slot="{ field, errorMessage }" name="customer_notes">
                <textarea
                  id="customer_notes"
                  v-bind="field"
                  rows="2"
                  maxlength="500"
                  placeholder="Instrucciones especiales para tueste o entrega..."
                  :disabled="isSubmitting"
                  class="theme-input"
                  :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                />
              </VeeField>
              <VeeErrorMessage name="customer_notes" class="block text-[11px] text-error pt-0.5" />
            </div>
          </div>
        </section>

        <!-- 3. Método de Pago -->
        <section class="theme-card p-6 sm:p-8 space-y-5">
          <div class="border-b border-outline-variant/20 pb-4">
            <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
              Paso 03
            </span>
            <h2 class="font-headline-md text-xl text-on-surface font-normal">
              Método de Pago
            </h2>
          </div>

          <div
            v-if="cartHasSubscription"
            class="rounded-lg p-3.5 bg-primary/10 border border-primary/35 text-xs text-on-surface flex items-start gap-2.5"
          >
            <span class="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">credit_card</span>
            <p class="leading-relaxed">
              Tu pedido incluye una <strong>suscripción recurrente</strong>. Por seguridad y cobros automáticos, solo se admite pago con <strong>tarjeta de crédito o débito</strong> (transferencia SPEI no disponible).
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              v-for="method in paymentMethods"
              :key="method.type"
              type="button"
              :disabled="cartHasSubscription && method.type !== 'card'"
              class="p-4 rounded-xl border text-left transition-all duration-200 space-y-1.5 focus:outline-none"
              :class="[
                paymentMethodType === method.type
                  ? 'bg-surface-container border-primary shadow-sm'
                  : 'bg-surface-container-lowest/80 border-outline-variant/30 hover:border-outline',
                cartHasSubscription && method.type !== 'card'
                  ? 'opacity-40 cursor-not-allowed pointer-events-none'
                  : '',
              ]"
              @click="!(cartHasSubscription && method.type !== 'card') && (paymentMethodType = method.type)"
            >
              <span class="material-symbols-outlined text-xl text-primary">{{ method.icon }}</span>
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-xs font-semibold text-on-surface">{{ method.label }}</span>
                <span
                  v-if="method.type === 'spei_transfer' && !cartHasSubscription && (cartStore.totals?.spei_discount_percent ?? 0) > 0"
                  class="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 text-[9.5px] font-semibold uppercase tracking-wider"
                >
                  Ahorra {{ cartStore.totals?.spei_discount_percent }}%
                </span>
              </div>
              <span class="block text-[10.5px] text-silver-muted leading-snug">
                {{
                  cartHasSubscription && method.type !== 'card'
                    ? 'No disponible en suscripciones'
                    : method.subtitle
                }}
              </span>
            </button>
          </div>

          <!-- Selector de tarjeta guardada si paga con tarjeta autenticado -->
          <div
            v-if="paymentMethodType === 'card' && authStore.isAuthenticated"
            class="pt-3 border-t border-outline-variant/20 space-y-2.5"
          >
            <div class="flex items-center justify-between text-xs">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline">
                Tarjeta para el cargo
              </span>
              <NuxtLink to="/mi-cuenta?tab=tarjetas" class="text-[11px] text-primary hover:underline">
                Gestionar tarjetas
              </NuxtLink>
            </div>

            <select v-if="savedCards.length > 0" v-model="selectedSavedCardId" class="theme-input text-xs">
              <option v-for="card in savedCards" :key="card.id" :value="card.id">
                {{ (card.card_brand || 'TARJETA').toUpperCase() }} &bull;&bull;&bull;&bull; {{ card.card_last_four }}
                (Vence {{ String(card.exp_month ?? '--').padStart(2, '0') }}/{{ String(card.exp_year ?? '----').slice(-2) }})
              </option>
              <option :value="null">Usar otra tarjeta en el siguiente paso</option>
            </select>

            <p v-else class="text-[11px] text-silver-muted">
              Capturarás los datos de tu tarjeta de forma segura en el siguiente paso.
            </p>
          </div>
        </section>

        <!-- Regla 4: Aviso si el carrito tiene suscripción pero no hay sesión -->
        <div
          v-if="cartHasSubscription && !authStore.isAuthenticated"
          class="theme-card p-5 border-error/45 bg-error-container/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
        >
          <div class="flex items-start gap-2.5 text-error">
            <span class="material-symbols-outlined text-base shrink-0 mt-0.5">lock</span>
            <p class="leading-relaxed">
              Tu bolsa contiene una suscripción. Es obligatorio iniciar sesión o crear tu cuenta antes de finalizar el pedido.
            </p>
          </div>
          <NuxtLink
            to="/login?redirect=/checkout"
            class="theme-btn-primary px-5 py-2.5 text-[11px] shrink-0"
          >
            Ingresar / Crear Cuenta
          </NuxtLink>
        </div>

        <!-- Botón Finalizar Pedido -->
        <button
          type="submit"
          :disabled="isSubmitting || (cartHasSubscription && !authStore.isAuthenticated)"
          class="theme-btn-primary w-full py-4 px-8 text-xs disabled:opacity-45 disabled:pointer-events-none"
        >
          <span>{{ isSubmitting ? 'Generando Pedido...' : 'Confirmar y Generar Pedido' }}</span>
          <span class="material-symbols-outlined text-base">arrow_forward</span>
        </button>
      </VeeForm>

      <!-- Columna Derecha: Resumen del Pedido -->
      <aside class="lg:col-span-5 lg:sticky lg:top-28 theme-card p-6 sm:p-8 space-y-6">
        <div class="flex items-center justify-between border-b border-outline-variant/20 pb-4">
          <h2 class="font-headline-md text-xl text-on-surface font-normal">Resumen del Pedido</h2>
          <span class="font-label-numeric text-xs text-silver-muted">
            {{ cartStore.itemsCount }} {{ cartStore.itemsCount === 1 ? 'artículo' : 'artículos' }}
          </span>
        </div>

        <div class="space-y-3 max-h-80 overflow-y-auto pr-1">
          <div
            v-for="line in cartStore.lines"
            :key="line.cart_item_id"
            class="flex items-start justify-between gap-3 py-2.5 border-b border-outline-variant/15 last:border-b-0 text-xs"
          >
            <div class="space-y-0.5">
              <p class="font-medium text-on-surface">
                {{ line.quantity }}&times; {{ line.product_name }}
              </p>
              <p class="text-[11px] text-silver-muted">
                {{ line.variant_label }}
                <span class="text-primary ml-1">
                  ({{ line.tax_rate === 0 ? 'IVA 0%' : `IVA ${line.tax_rate}% incl.` }})
                </span>
              </p>
            </div>
            <span class="font-label-numeric font-medium text-on-surface shrink-0">
              {{ formatMxn(line.line_total_mxn) }}
            </span>
          </div>
        </div>

        <div v-if="cartStore.totals" class="space-y-2 pt-3 border-t border-outline-variant/20 text-xs">
          <div class="flex justify-between text-silver-muted">
            <span>Subtotal</span>
            <span class="font-label-numeric text-on-surface">{{ formatMxn(cartStore.totals.subtotal_mxn) }}</span>
          </div>
          <div v-if="cartStore.totals.discount_total_mxn > 0" class="flex justify-between text-primary">
            <span>Descuento</span>
            <span class="font-label-numeric">-{{ formatMxn(cartStore.totals.discount_total_mxn) }}</span>
          </div>
          <div v-if="activeSpeiDiscount > 0" class="flex justify-between text-emerald-400">
            <span>Incentivo SPEI (&minus;{{ cartStore.totals.spei_discount_percent }}%)</span>
            <span class="font-label-numeric">-{{ formatMxn(activeSpeiDiscount) }}</span>
          </div>
          <div class="flex justify-between text-silver-muted">
            <span>Envío</span>
            <span class="font-label-numeric" :class="cartStore.totals.is_free_shipping ? 'text-primary font-medium' : 'text-on-surface'">
              {{ cartStore.totals.is_free_shipping ? 'Gratis' : formatMxn(cartStore.totals.shipping_total_mxn) }}
            </span>
          </div>
          <div class="pt-3 mt-2 border-t border-outline-variant/25 flex justify-between items-baseline">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-silver">Total a Pagar</span>
            <span class="font-numeric text-2xl text-primary font-semibold tracking-tight">
              {{ formatMxn(displayGrandTotal) }}
            </span>
          </div>
          <p class="text-[11px] text-outline text-right">
            <template v-if="cartStore.totals.items_tax_total_mxn + cartStore.totals.shipping_tax_mxn > 0">
              Precios en MXN · Incluye {{ formatMxn(cartStore.totals.items_tax_total_mxn + cartStore.totals.shipping_tax_mxn) }} de IVA
            </template>
            <template v-else>
              Precios en MXN · IVA incluido (Café tasa 0%)
            </template>
          </p>
        </div>
      </aside>
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import StripeCardPaymentPanel from '~/components/checkout/StripeCardPaymentPanel.vue'
import { createCheckoutSchema, MEXICAN_STATES } from '~/schemas/checkout'
import type {
  ConfirmCardPaymentResponse,
  CustomerPaymentMethod,
  PaymentMethodType,
  PlaceOrderPaymentInfo,
  PlaceOrderPayload,
  PlaceOrderResponse,
  PostalCodeLookupResponse,
} from '~/types/shop'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { applyLaravelErrors, blockNonDigitKeys, sanitizeDigits } from '~/utils/formErrors'

useHead({
  title: 'Finalizar Pedido · ALTABRUMA Café de Estricta Altura',
})

const api = useApi()
const router = useRouter()
const authStore = useAuthStore()
const cartStore = useCartStore()

const isSubmitting = ref(false)
const generalError = ref<string | null>(null)
const paymentMethodType = ref<PaymentMethodType>('card')
const savedCards = ref<CustomerPaymentMethod[]>([])
const selectedSavedCardId = ref<number | null>(null)
const pendingCardOrder = ref<PlaceOrderResponse | null>(null)

const cartHasSubscription = computed(() =>
  cartStore.lines.some((line) => Boolean(line.is_subscription))
)

const activeSpeiDiscount = computed(() => {
  if (cartHasSubscription.value || paymentMethodType.value !== 'spei_transfer') return 0
  return Number(cartStore.totals?.spei_potential_discount_mxn ?? 0)
})

const displayGrandTotal = computed(() =>
  Math.max(0, Math.round((Number(cartStore.totals?.grand_total_mxn ?? 0) - activeSpeiDiscount.value) * 100) / 100)
)

watch(
  cartHasSubscription,
  (hasSub) => {
    if (hasSub) {
      paymentMethodType.value = 'card'
    }
  },
  { immediate: true }
)

const postalLookupStatus = ref<'idle' | 'loading' | 'found' | 'not_found'>('idle')
const postalLookupHint = ref<string | null>(null)
const neighborhoodOptions = ref<string[]>([])
const useManualNeighborhood = ref(false)
const lastLookedUpPostalCode = ref('')
let lookupRequestId = 0

const lastOrderPayment = useState<PlaceOrderPaymentInfo | null>('last_order_payment', () => null)

const checkoutSchema = computed(() =>
  createCheckoutSchema(!authStore.isAuthenticated)
)

const paymentMethods: Array<{
  type: PaymentMethodType
  label: string
  subtitle: string
  icon: string
}> = [
  {
    type: 'card',
    label: 'Tarjeta',
    subtitle: 'Crédito o débito vía Stripe',
    icon: 'credit_card',
  },
  {
    type: 'spei_transfer',
    label: 'Transferencia SPEI',
    subtitle: 'CLABE única referenciada',
    icon: 'account_balance',
  },
]

const initialCheckoutValues = {
  guest_name: '',
  guest_email: '',
  guest_phone: '',
  customer_notes: '',
  shipping_address: {
    recipient_name: '',
    recipient_phone: '',
    street: '',
    ext_number: '',
    int_number: '',
    neighborhood: '',
    postal_code: '',
    city: '',
    state_code: 'CHIS',
    delivery_references: '',
  },
}

function copyContactToRecipient(
  values: any,
  setFieldValue: (field: any, value: any) => void
) {
  if (authStore.isAuthenticated && authStore.user) {
    setFieldValue('shipping_address.recipient_name', authStore.user.name)
    if (authStore.user.phone) {
      setFieldValue('shipping_address.recipient_phone', authStore.user.phone.replace(/\D+/g, '').slice(0, 10))
    }
    return
  }

  setFieldValue('shipping_address.recipient_name', values.guest_name || '')
  setFieldValue('shipping_address.recipient_phone', values.guest_phone || '')
}

function onPostalCodeInput(
  event: Event,
  handleChange: (value: string) => void,
  setFieldValue: (field: any, value: any) => void
) {
  sanitizeDigits(event, handleChange, 5)
  const digits = ((event.target as HTMLInputElement | null)?.value ?? '').replace(/\D+/g, '').slice(0, 5)

  if (digits.length < 5) {
    lookupRequestId++
    postalLookupStatus.value = 'idle'
    postalLookupHint.value = null
    neighborhoodOptions.value = []
    useManualNeighborhood.value = false
    lastLookedUpPostalCode.value = ''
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

    if (currentRequestId !== lookupRequestId) {
      return
    }

    const cityOrMunicipality = data.city || data.municipality || ''
    setFieldValue('shipping_address.state_code', data.state_code)
    setFieldValue('shipping_address.city', cityOrMunicipality)

    neighborhoodOptions.value = data.neighborhoods || []
    useManualNeighborhood.value = false

    if (neighborhoodOptions.value.length === 1) {
      setFieldValue('shipping_address.neighborhood', neighborhoodOptions.value[0])
    } else if (neighborhoodOptions.value.length > 1) {
      setFieldValue('shipping_address.neighborhood', '')
    }

    postalLookupStatus.value = 'found'
    postalLookupHint.value = `${cityOrMunicipality}, ${data.state_name}`
  } catch {
    if (currentRequestId !== lookupRequestId) {
      return
    }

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
    setFieldValue('shipping_address.neighborhood', '')
    return
  }

  handleChange(selected)
}

function switchToSuggestedNeighborhoods(
  setFieldValue: (field: any, value: any) => void
) {
  useManualNeighborhood.value = false
  setFieldValue('shipping_address.neighborhood', '')
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

async function loadSavedCards() {
  if (!authStore.isAuthenticated) {
    savedCards.value = []
    selectedSavedCardId.value = null
    return
  }

  try {
    const res = await api.get<{ payment_methods: CustomerPaymentMethod[] }>('/account/payment-methods')
    savedCards.value = res?.payment_methods ?? []
    const def = savedCards.value.find((c) => c.is_default) ?? savedCards.value[0]
    selectedSavedCardId.value = def?.id ?? null
  } catch {
    savedCards.value = []
  }
}

onMounted(() => {
  void loadSavedCards()
})

async function handleCardPaymentConfirmed(_res: ConfirmCardPaymentResponse) {
  const token = pendingCardOrder.value?.public_tracking_token
  pendingCardOrder.value = null
  cartStore.clearLocalCart()

  if (authStore.isAuthenticated) {
    await authStore.fetchUser()
  }

  if (token) {
    await router.push(`/pedido/${token}`)
  }
}

async function onSubmit(values: any, { setErrors }: any) {
  generalError.value = null

  if (cartHasSubscription.value && !authStore.isAuthenticated) {
    generalError.value = 'Las suscripciones requieren iniciar sesión o crear una cuenta.'
    return
  }

  if (cartHasSubscription.value && paymentMethodType.value !== 'card') {
    paymentMethodType.value = 'card'
  }

  isSubmitting.value = true

  try {
    const stateCode = values.shipping_address.state_code
    const foundState = MEXICAN_STATES.find((s) => s.code === stateCode)

    const payload: PlaceOrderPayload = {
      gateway: 'stripe',
      payment_method_type: paymentMethodType.value,
      saved_payment_method_id:
        paymentMethodType.value === 'card' ? selectedSavedCardId.value : undefined,
      requires_cfdi_invoice: false,
      customer_notes: values.customer_notes || undefined,
      shipping_address: {
        recipient_name: values.shipping_address.recipient_name,
        recipient_phone: values.shipping_address.recipient_phone,
        street: values.shipping_address.street,
        ext_number: values.shipping_address.ext_number,
        int_number: values.shipping_address.int_number || undefined,
        neighborhood: values.shipping_address.neighborhood,
        postal_code: values.shipping_address.postal_code,
        city: values.shipping_address.city,
        state_code: stateCode,
        state_name: foundState?.name ?? stateCode,
        country_code: 'MX',
        delivery_references: values.shipping_address.delivery_references || undefined,
      },
      ...(authStore.isAuthenticated
        ? {}
        : {
            guest_name: values.guest_name,
            guest_email: values.guest_email,
            guest_phone: values.guest_phone,
          }),
    }

    const response = await api.post<PlaceOrderResponse>('/checkout/place-order', payload)

    lastOrderPayment.value = response.payment

    if (paymentMethodType.value === 'card') {
      // Con una tarjeta guardada, el backend puede confirmar el cargo off-session de inmediato
      // (sin pedir Stripe Elements de nuevo). En ese caso solo falta confirmar el pedido.
      if (response.payment.status === 'succeeded') {
        await api.post<ConfirmCardPaymentResponse>('/checkout/confirm-card-payment', {
          public_tracking_token: response.public_tracking_token,
          payment_intent_id: response.payment.intent_id,
        })

        cartStore.clearLocalCart()
        if (authStore.isAuthenticated) {
          await authStore.fetchUser()
        }
        await router.push(`/pedido/${response.public_tracking_token}`)
        return
      }

      pendingCardOrder.value = response
      cartStore.clearLocalCart()
      return
    }

    cartStore.clearLocalCart()
    await router.push(`/pedido/${response.public_tracking_token}`)
  } catch (err: any) {
    generalError.value = applyLaravelErrors(err, setErrors)
  } finally {
    isSubmitting.value = false
  }
}
</script>
