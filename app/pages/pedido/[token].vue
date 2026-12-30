<template>
  <div class="max-w-5xl mx-auto px-6 md:px-12 py-10 md:py-16 space-y-10">
    <!-- Estado de carga -->
    <div v-if="pending" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando detalles del pedido...
    </div>

    <!-- Error / No encontrado -->
    <div v-else-if="fetchError || !order" class="theme-card p-10 text-center space-y-5 max-w-lg mx-auto">
      <span class="material-symbols-outlined text-4xl text-error">search_off</span>
      <div class="space-y-2">
        <h1 class="font-headline-md text-2xl text-on-surface font-normal">Pedido no encontrado</h1>
        <p class="text-xs text-silver-muted leading-relaxed">
          El enlace de seguimiento no existe o expiró. Verifica tu token de rastreo o regresa a la tienda.
        </p>
      </div>
      <NuxtLink to="/tienda" class="theme-btn-primary px-6 py-3">
        Ir a la Tienda
      </NuxtLink>
    </div>

    <!-- Detalle Completo del Pedido -->
    <template v-else>
      <div v-if="isOrderOwner">
        <NuxtLink
          to="/mi-cuenta?tab=pedidos"
          class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider text-silver-muted hover:text-primary transition-colors"
        >
          <span class="material-symbols-outlined text-sm">west</span>
          <span>Volver a Mis Pedidos</span>
        </NuxtLink>
      </div>
      <div v-else-if="isAdminViewingOtherOrder">
        <NuxtLink
          to="/admin/pedidos"
          class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider text-silver-muted hover:text-primary transition-colors"
        >
          <span class="material-symbols-outlined text-sm">west</span>
          <span>Volver a Pedidos (Admin)</span>
        </NuxtLink>
      </div>

      <!-- Cabecera de Confirmación -->
      <div class="theme-card p-6 sm:p-8 relative overflow-hidden space-y-5">
        <div class="absolute inset-x-12 top-0 h-px bg-gradient-to-r from-transparent via-primary/80 to-transparent" />

        <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div class="space-y-2">
            <div class="flex flex-wrap items-center gap-2.5">
              <span class="font-label-caps text-[10px] uppercase tracking-[0.2em] text-primary">
                Seguimiento de Pedido
              </span>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold"
                :class="
                  order.status === 'payment_confirmed' || order.status === 'delivered'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : order.status === 'cancelled' || order.status === 'refunded'
                      ? 'bg-error-container/35 text-error border-error/40'
                      : 'bg-primary/15 text-primary border-primary/35'
                "
              >
                {{ order.status_label }}
              </span>
              <span
                v-if="order.is_guest_order"
                class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-surface-container-highest text-silver border border-outline-variant/30"
              >
                Pedido de Invitado
              </span>
            </div>

            <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
              Folio <span class="font-numeric font-semibold tracking-tight">{{ order.order_number }}</span>
            </h1>
            <p class="text-xs text-silver-muted">
              Cliente: <strong class="text-on-surface">{{ order.customer.name }}</strong>
              <span v-if="order.customer.email"> &bull; {{ order.customer.email }}</span>
            </p>
          </div>

          <div class="text-left md:text-right space-y-1">
            <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
              Total del Pedido
            </span>
            <span class="font-numeric text-3xl font-semibold tracking-tight text-primary">
              {{ formatMxn(order.financials.grand_total_mxn) }}
            </span>
          </div>
        </div>

        <!-- Barra visual de progreso del pedido -->
        <div
          v-if="!['cancelled', 'refunded'].includes(order.status)"
          class="pt-4 border-t border-outline-variant/20"
        >
          <ol class="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <li
              v-for="(step, idx) in orderProgressSteps"
              :key="step.key"
              class="flex items-center gap-2.5"
            >
              <span
                class="w-7 h-7 rounded-full border flex items-center justify-center shrink-0 transition-colors"
                :class="
                  idx + 1 < currentProgressStep
                    ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-300'
                    : idx + 1 === currentProgressStep
                      ? 'bg-primary/20 border-primary text-primary'
                      : 'bg-surface-container-lowest border-outline-variant/30 text-outline'
                "
              >
                <span class="material-symbols-outlined text-sm">
                  {{ idx + 1 < currentProgressStep ? 'check' : step.icon }}
                </span>
              </span>
              <span
                class="text-xs leading-tight"
                :class="
                  idx + 1 <= currentProgressStep
                    ? 'text-on-surface font-medium'
                    : 'text-outline'
                "
              >
                {{ step.label }}
              </span>
            </li>
          </ol>
        </div>

        <!-- Enlace de rastreo copiable -->
        <div class="pt-4 border-t border-outline-variant/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <span class="text-silver-muted">
            Guarda este enlace público para consultar el estado de tu envío en cualquier momento.
          </span>
          <button
            type="button"
            class="theme-btn-secondary px-4 py-2 text-[10px] shrink-0"
            @click="copyTrackingUrl"
          >
            <span class="material-symbols-outlined text-sm">content_copy</span>
            <span>{{ copiedUrl ? 'Enlace copiado' : 'Copiar enlace de seguimiento' }}</span>
          </button>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <!-- Columna Izquierda: Envío + Pago + Artículos + Dirección -->
        <div class="lg:col-span-7 space-y-6">
          <!-- Envío y Rastreo (visible cuando ya hay guía registrada) -->
          <section v-if="publicShipments.length" class="theme-card p-6 sm:p-8 space-y-4 border-primary/40">
            <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <div class="flex items-center gap-2.5">
                <span class="material-symbols-outlined text-primary">local_shipping</span>
                <h2 class="font-headline-md text-xl text-on-surface font-normal">
                  Envío y Rastreo
                </h2>
              </div>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold"
                :class="shipmentStatusBadgeClasses(publicShipments[0]!.status)"
              >
                {{ publicShipments[0]!.status_label }}
              </span>
            </div>

            <div class="space-y-3">
              <div
                v-for="ship in publicShipments"
                :key="ship.id"
                class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/25 space-y-3 text-xs"
              >
                <div class="flex flex-wrap items-start justify-between gap-3">
                  <div class="space-y-1">
                    <p class="font-semibold text-on-surface text-sm">
                      {{ ship.provider_type === 'local_own_delivery' ? 'Entrega Local Altabruma' : ship.carrier_name }}
                    </p>
                    <p v-if="ship.shipped_at" class="text-[11px] text-silver-muted">
                      Enviado el {{ formatDate(ship.shipped_at) }}
                    </p>
                    <p v-if="ship.estimated_delivery_date && !ship.delivered_at" class="text-[11px] text-primary">
                      Entrega estimada: {{ formatShortDateOnly(ship.estimated_delivery_date) }}
                    </p>
                    <p v-if="ship.delivered_at" class="text-[11px] text-emerald-300">
                      Entregado el {{ formatDate(ship.delivered_at) }}
                    </p>
                  </div>

                  <span
                    v-if="publicShipments.length > 1"
                    class="font-label-caps text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full border font-semibold"
                    :class="shipmentStatusBadgeClasses(ship.status)"
                  >
                    {{ ship.status_label }}
                  </span>
                </div>

                <div
                  v-if="ship.tracking_number"
                  class="pt-3 border-t border-outline-variant/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      {{ ship.provider_type === 'local_own_delivery' ? 'Referencia de Entrega' : 'Número de Guía' }}
                    </span>
                    <div class="flex items-center gap-2 mt-0.5">
                      <code class="font-numeric text-sm text-primary font-semibold">
                        {{ ship.tracking_number }}
                      </code>
                      <button
                        type="button"
                        class="text-[11px] text-silver hover:text-primary underline"
                        @click="copyText(ship.tracking_number!)"
                      >
                        {{ copiedValue === ship.tracking_number ? 'Copiada' : 'Copiar' }}
                      </button>
                    </div>
                  </div>

                  <a
                    v-if="ship.provider_type !== 'local_own_delivery' && resolvePublicTrackingUrl(ship.carrier_name, ship.tracking_number, ship.tracking_url)"
                    :href="resolvePublicTrackingUrl(ship.carrier_name, ship.tracking_number, ship.tracking_url)!"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="theme-btn-primary px-4 py-2.5 text-[11px] shrink-0"
                  >
                    <span>Rastrear en {{ ship.carrier_name }}</span>
                    <span class="material-symbols-outlined text-sm">open_in_new</span>
                  </a>
                </div>
              </div>
            </div>
          </section>

          <!-- Instrucciones de Pago -->
          <section v-if="paymentDetails" class="theme-card p-6 sm:p-8 space-y-4">
            <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <div class="flex items-center gap-2.5">
                <span class="material-symbols-outlined text-primary">payments</span>
                <h2 class="font-headline-md text-xl text-on-surface font-normal">
                  Información de Pago
                </h2>
              </div>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded border font-semibold"
                :class="
                  order.paid_at || paymentDetails.status === 'succeeded' || paymentDetails.status === 'paid'
                    ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
                    : paymentDetails.status === 'failed' || paymentDetails.status === 'cancelled'
                      ? 'bg-error-container/35 text-error border-error/40'
                      : 'bg-surface-container-highest text-silver border-outline-variant/30'
                "
              >
                {{ paymentStatusLabel }}
              </span>
            </div>

            <!-- SPEI -->
            <div v-if="paymentDetails.spei_clabe" class="space-y-3 text-xs">
              <p class="text-silver-muted">
                Realiza tu transferencia SPEI con la siguiente CLABE única referenciada:
              </p>
              <div class="p-4 rounded-xl bg-surface-container-lowest border border-primary/35 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-outline uppercase font-label-caps text-[9.5px]">Banco Receptor</span>
                  <span class="text-on-surface font-medium">{{ paymentDetails.spei_bank || 'STP' }}</span>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-outline uppercase font-label-caps text-[9.5px]">CLABE Interbancaria</span>
                  <div class="flex items-center gap-2">
                    <code class="font-mono text-sm text-primary font-semibold">{{ paymentDetails.spei_clabe }}</code>
                    <button
                      type="button"
                      class="text-[11px] text-silver hover:text-primary underline"
                      @click="copyText(paymentDetails.spei_clabe!)"
                    >
                      {{ copiedValue === paymentDetails.spei_clabe ? 'Copiada' : 'Copiar' }}
                    </button>
                  </div>
                </div>
                <div v-if="paymentDetails.expires_at" class="flex items-center justify-between gap-2">
                  <span class="text-outline uppercase font-label-caps text-[9.5px]">Vigencia</span>
                  <span class="text-silver">{{ formatDate(paymentDetails.expires_at) }}</span>
                </div>
                <div v-if="paymentDetails.checkout_url" class="pt-2 border-t border-outline-variant/20">
                  <a
                    :href="paymentDetails.checkout_url"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="inline-flex items-center gap-1.5 text-[11px] text-primary hover:underline"
                  >
                    <span>Ver ficha oficial de transferencia en Stripe</span>
                    <span class="material-symbols-outlined text-xs">open_in_new</span>
                  </a>
                </div>
              </div>

              <!-- Comprobantes de transferencia SPEI -->
              <div class="pt-3 border-t border-outline-variant/20 space-y-2.5">
                <div v-if="receiptsList.length" class="space-y-1.5">
                  <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                    Comprobantes enviados ({{ receiptsList.length }}/3)
                  </span>
                  <div
                    v-for="rec in receiptsList"
                    :key="rec.id"
                    class="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-[11px] text-emerald-300"
                  >
                    <span class="material-symbols-outlined text-sm shrink-0">check_circle</span>
                    <span class="truncate">{{ rec.original_filename || 'Comprobante adjunto' }}</span>
                  </div>
                </div>

                <div
                  v-if="order.status === 'pending_payment' && receiptsList.length < 3"
                  class="flex flex-wrap items-center gap-3"
                >
                  <label
                    class="theme-btn-secondary px-4 py-2 text-[11px] cursor-pointer"
                    :class="isUploadingReceipt ? 'opacity-60 pointer-events-none' : ''"
                  >
                    <span class="material-symbols-outlined text-sm text-primary">
                      {{ isUploadingReceipt ? 'hourglass_empty' : 'upload_file' }}
                    </span>
                    <span>{{ isUploadingReceipt ? 'Subiendo...' : 'Adjuntar comprobante SPEI (opcional)' }}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      class="sr-only"
                      @change="onReceiptSelected"
                    />
                  </label>
                  <span class="text-[10.5px] text-outline">PDF, JPG, PNG o WebP · máx. 5 MB</span>
                </div>

                <p v-if="receiptSuccess" class="text-[11px] text-emerald-400">{{ receiptSuccess }}</p>
                <p v-if="receiptError" class="text-[11px] text-error">{{ receiptError }}</p>
              </div>
            </div>

            <!-- OXXO / Cash Voucher -->
            <div v-else-if="paymentDetails.cash_voucher_reference" class="space-y-3 text-xs">
              <p class="text-silver-muted">
                Acude a tienda y proporciona la siguiente referencia de pago en efectivo:
              </p>
              <div class="p-4 rounded-xl bg-surface-container-lowest border border-primary/35 space-y-2">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-outline uppercase font-label-caps text-[9.5px]">Referencia</span>
                  <div class="flex items-center gap-2">
                    <code class="font-mono text-sm text-primary font-semibold">{{ paymentDetails.cash_voucher_reference }}</code>
                    <button
                      type="button"
                      class="text-[11px] text-silver hover:text-primary underline"
                      @click="copyText(paymentDetails.cash_voucher_reference!)"
                    >
                      {{ copiedValue === paymentDetails.cash_voucher_reference ? 'Copiada' : 'Copiar' }}
                    </button>
                  </div>
                </div>
                <div v-if="paymentDetails.expires_at" class="flex items-center justify-between gap-2">
                  <span class="text-outline uppercase font-label-caps text-[9.5px]">Vigencia</span>
                  <span class="text-silver">{{ formatDate(paymentDetails.expires_at) }}</span>
                </div>
              </div>
            </div>

            <!-- Tarjeta -->
            <div v-else-if="order.paid_at || paymentDetails.status === 'succeeded' || paymentDetails.status === 'paid'" class="space-y-2 text-xs text-silver-muted">
              <p class="text-emerald-400 font-medium flex items-center gap-1.5">
                <span class="material-symbols-outlined text-base">check_circle</span>
                <span>Pago con tarjeta confirmado</span>
              </p>
              <p class="text-[11px] text-silver-muted">
                {{ paidOrderMessage }}
              </p>
            </div>
            <div v-else class="space-y-2 text-xs text-silver-muted">
              <p>
                Pago con tarjeta en proceso de confirmación.
              </p>
              <p class="text-[11px] text-outline">
                En cuanto se confirme el cargo con tu banco, tu pedido pasará automáticamente a preparación.
              </p>
            </div>
          </section>

          <!-- Artículos del Pedido -->
          <section class="theme-card p-6 sm:p-8 space-y-5">
            <h2 class="font-headline-md text-xl text-on-surface font-normal border-b border-outline-variant/20 pb-3">
              Resumen del Pedido
            </h2>

            <div class="space-y-3">
              <div
                v-for="item in order.items || []"
                :key="item.id"
                class="flex items-start justify-between gap-4 py-3 border-b border-outline-variant/15 last:border-b-0 text-xs"
              >
                <div class="space-y-1">
                  <p class="font-medium text-on-surface">
                    {{ item.quantity }}&times; {{ item.product_name }}
                  </p>
                  <p class="text-[11px] text-silver-muted">
                    {{ item.variant_label }}
                    <span v-if="item.grind_type"> &bull; {{ item.grind_type }}</span>
                  </p>
                  <span class="inline-block text-[10px] text-primary">
                    {{ item.tax_rate === 0 ? 'Tasa 0% IVA' : `IVA ${item.tax_rate}% incluido (${formatMxn(item.tax_amount_mxn)})` }}
                  </span>
                </div>
                <div class="text-right shrink-0">
                  <span class="block font-label-numeric font-semibold text-on-surface">
                    {{ formatMxn(item.line_total_mxn) }}
                  </span>
                </div>
              </div>
            </div>

            <div class="space-y-1.5 pt-3 border-t border-outline-variant/20 text-xs">
              <div class="flex justify-between text-silver-muted">
                <span>Subtotal</span>
                <span class="font-label-numeric text-on-surface">{{ formatMxn(order.financials.subtotal_mxn) }}</span>
              </div>
              <div v-if="order.financials.discount_total_mxn > 0" class="flex justify-between text-primary">
                <span>Descuento</span>
                <span class="font-label-numeric">-{{ formatMxn(order.financials.discount_total_mxn) }}</span>
              </div>
              <div class="flex justify-between text-silver-muted">
                <span>Envío</span>
                <span class="font-label-numeric text-on-surface">
                  {{ order.financials.shipping_total_mxn === 0 ? 'Gratis' : formatMxn(order.financials.shipping_total_mxn) }}
                </span>
              </div>
              <div v-if="isLegacyTaxExclusive" class="flex justify-between text-silver-muted">
                <span>Impuestos (Productos + Envío)</span>
                <span class="font-label-numeric text-on-surface">
                  {{ formatMxn(order.financials.items_tax_total_mxn + order.financials.shipping_tax_mxn) }}
                </span>
              </div>
              <div class="pt-2 border-t border-outline-variant/20 flex justify-between font-semibold text-sm">
                <span class="text-on-surface">Total</span>
                <span class="text-primary">{{ formatMxn(order.financials.grand_total_mxn) }}</span>
              </div>
              <p v-if="!isLegacyTaxExclusive" class="text-[11px] text-outline text-right pt-0.5">
                <template v-if="order.financials.items_tax_total_mxn + order.financials.shipping_tax_mxn > 0">
                  Precios en MXN · Incluye {{ formatMxn(order.financials.items_tax_total_mxn + order.financials.shipping_tax_mxn) }} de IVA
                </template>
                <template v-else>
                  Precios en MXN · Café tasa 0% IVA
                </template>
              </p>
            </div>
          </section>

          <!-- Dirección de Envío -->
          <section class="theme-card p-6 sm:p-8 space-y-3 text-xs">
            <h2 class="font-headline-md text-xl text-on-surface font-normal border-b border-outline-variant/20 pb-3">
              Dirección de Entrega
            </h2>
            <p class="font-medium text-on-surface">
              {{ order.shipping_address.recipient_name }} &bull; {{ order.shipping_address.recipient_phone }}
            </p>
            <p class="text-silver-muted leading-relaxed">
              {{ order.shipping_address.street }} {{ order.shipping_address.ext_number }}
              <span v-if="order.shipping_address.int_number">, Int. {{ order.shipping_address.int_number }}</span>
              <br />
              Col. {{ order.shipping_address.neighborhood }}, CP {{ order.shipping_address.postal_code }}
              <br />
              {{ order.shipping_address.city }}, {{ order.shipping_address.state_name }}
            </p>
            <p v-if="order.shipping_address.delivery_references" class="text-outline italic">
              Referencias: {{ order.shipping_address.delivery_references }}
            </p>
          </section>
        </div>

        <!-- Columna Derecha: Conversión Silenciosa de Invitado a Cuenta -->
        <aside class="lg:col-span-5 space-y-6">
          <section
            v-if="order.is_guest_order && !authStore.isAuthenticated"
            class="theme-card p-6 sm:p-8 space-y-5 relative overflow-hidden border-primary/40"
          >
            <div class="absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />

            <div class="space-y-2">
              <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
                Opcional &bull; Guardar Pedido
              </span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                Crea tu contraseña y vincula este pedido
              </h2>
              <p class="text-xs text-silver-muted leading-relaxed">
                Ya tenemos tus datos de envío. Solo elige una contraseña para convertir tu compra de invitado en una cuenta Altabruma.
              </p>
            </div>

            <div
              v-if="convertError"
              class="rounded p-3 bg-error-container/30 border border-error/40 text-error text-xs"
            >
              {{ convertError }}
            </div>

            <VeeForm
              :validation-schema="convertGuestOrderSchema"
              class="space-y-4"
              @submit="handleConvertGuestOrder"
            >
              <div class="space-y-1.5">
                <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="conv-pass">
                  Contraseña <span class="text-primary">*</span>
                </label>
                <VeeField v-slot="{ field, errorMessage }" name="password">
                  <div class="relative">
                    <input
                      id="conv-pass"
                      v-bind="field"
                      :type="showConvertPassword ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="Mínimo 8 caracteres (letras y números)"
                      :disabled="authStore.isLoading"
                      class="theme-input pr-11"
                      :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                    />
                    <button
                      type="button"
                      tabindex="-1"
                      class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
                      :aria-label="showConvertPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                      @click="showConvertPassword = !showConvertPassword"
                    >
                      <span class="material-symbols-outlined text-lg">
                        {{ showConvertPassword ? 'visibility_off' : 'visibility' }}
                      </span>
                    </button>
                  </div>
                </VeeField>
                <VeeErrorMessage name="password" class="block text-[11px] text-error pt-0.5" />
              </div>

              <div class="space-y-1.5">
                <label class="block font-label-caps text-label-caps text-outline uppercase tracking-wider" for="conv-pass-conf">
                  Confirmar Contraseña <span class="text-primary">*</span>
                </label>
                <VeeField v-slot="{ field, errorMessage }" name="password_confirmation">
                  <div class="relative">
                    <input
                      id="conv-pass-conf"
                      v-bind="field"
                      :type="showConvertConfirmPassword ? 'text' : 'password'"
                      autocomplete="new-password"
                      placeholder="Repite tu contraseña"
                      :disabled="authStore.isLoading"
                      class="theme-input pr-11"
                      :class="errorMessage ? 'border-error focus:border-error focus:ring-error' : ''"
                    />
                    <button
                      type="button"
                      tabindex="-1"
                      class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-outline hover:text-primary transition-colors focus:outline-none"
                      :aria-label="showConvertConfirmPassword ? 'Ocultar contraseña' : 'Ver contraseña'"
                      @click="showConvertConfirmPassword = !showConvertConfirmPassword"
                    >
                      <span class="material-symbols-outlined text-lg">
                        {{ showConvertConfirmPassword ? 'visibility_off' : 'visibility' }}
                      </span>
                    </button>
                  </div>
                </VeeField>
                <VeeErrorMessage name="password_confirmation" class="block text-[11px] text-error pt-0.5" />
              </div>

              <button
                type="submit"
                :disabled="authStore.isLoading"
                class="theme-btn-primary w-full py-3.5 px-6"
              >
                <span>{{ authStore.isLoading ? 'Vinculando pedido...' : 'Crear Cuenta y Guardar Pedido' }}</span>
                <span class="material-symbols-outlined text-base">arrow_forward</span>
              </button>
            </VeeForm>
          </section>

          <!-- Confirmación de suscripción vinculada -->
          <section
            v-if="order.subscription_id && isOrderOwner"
            class="theme-card p-6 sm:p-8 space-y-4 border-primary/50 bg-primary/10"
          >
            <div class="flex items-center gap-2.5 text-primary">
              <span class="material-symbols-outlined text-2xl">autorenew</span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                Suscripción Activa Vinculada
              </h2>
            </div>
            <p class="text-xs text-silver-muted leading-relaxed">
              Este pedido activó automáticamente tu entrega programada con cargo recurrente a tu tarjeta. Puedes pausar, cambiar tu frecuencia o administrar tu plan en cualquier momento.
            </p>
            <NuxtLink to="/mi-cuenta?tab=suscripciones" class="theme-btn-primary w-full py-3 px-5">
              <span class="material-symbols-outlined text-base">autorenew</span>
              <span>Administrar Mi Suscripción</span>
            </NuxtLink>
          </section>

          <!-- Confirmación cuando el usuario autenticado es dueño del pedido o recién convertido -->
          <section
            v-else-if="isOrderOwner"
            class="theme-card p-6 sm:p-8 space-y-4 border-primary/40"
          >
            <div class="flex items-center gap-2.5 text-primary">
              <span class="material-symbols-outlined text-2xl">verified</span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                {{ conversionSuccess ? '¡Cuenta creada y vinculada!' : 'Pedido en tu cuenta' }}
              </h2>
            </div>
            <p class="text-xs text-silver-muted leading-relaxed">
              Este pedido está asociado a <strong class="text-on-surface">{{ order.customer.email || authStore.user?.email }}</strong>.
            </p>
            <NuxtLink to="/mi-cuenta?tab=pedidos" class="theme-btn-primary w-full py-3 px-5">
              <span class="material-symbols-outlined text-base">receipt_long</span>
              <span>Ver Mis Pedidos</span>
            </NuxtLink>
            <NuxtLink to="/tienda" class="theme-btn-secondary w-full py-3 px-5">
              <span>Seguir explorando la tienda</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>
          </section>

          <!-- Vista de administrador consultando el pedido de otro cliente -->
          <section
            v-else-if="isAdminViewingOtherOrder"
            class="theme-card p-6 sm:p-8 space-y-4 border-primary/40"
          >
            <div class="flex items-center gap-2.5 text-primary">
              <span class="material-symbols-outlined text-2xl">admin_panel_settings</span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                Vista de Administrador
              </h2>
            </div>
            <p v-if="order.is_guest_order" class="text-xs text-silver-muted leading-relaxed">
              Este pedido fue realizado como invitado por
              <strong class="text-on-surface">{{ order.customer.name }}</strong>
              <span v-if="order.customer.email"> ({{ order.customer.email }})</span>.
            </p>
            <p v-else class="text-xs text-silver-muted leading-relaxed">
              Este pedido pertenece a la cuenta de
              <strong class="text-on-surface">{{ order.customer.name }}</strong>
              <span v-if="order.customer.email"> ({{ order.customer.email }})</span>.
            </p>
            <NuxtLink to="/admin/pedidos" class="theme-btn-primary w-full py-3 px-5">
              <span class="material-symbols-outlined text-base">local_shipping</span>
              <span>Gestionar en Pedidos</span>
            </NuxtLink>
            <NuxtLink to="/admin/finanzas" class="theme-btn-secondary w-full py-3 px-5">
              <span>Volver a Finanzas</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>
          </section>

          <!-- Usuario autenticado (no admin) consultando enlace público de otro pedido -->
          <section
            v-else-if="authStore.isAuthenticated"
            class="theme-card p-6 sm:p-8 space-y-4 border-outline-variant/35"
          >
            <div class="flex items-center gap-2.5 text-primary">
              <span class="material-symbols-outlined text-2xl">local_shipping</span>
              <h2 class="font-headline-md text-xl text-on-surface font-normal">
                Seguimiento Público
              </h2>
            </div>
            <p class="text-xs text-silver-muted leading-relaxed">
              Estás consultando el enlace público de seguimiento de este pedido. No está vinculado a tu cuenta actual.
            </p>
            <NuxtLink to="/tienda" class="theme-btn-secondary w-full py-3 px-5">
              <span>Volver a la Tienda</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>
          </section>

          <NuxtLink
            v-if="!authStore.isAuthenticated"
            to="/tienda"
            class="theme-btn-secondary w-full py-3.5 px-6"
          >
            <span>Volver a la Tienda</span>
          </NuxtLink>
        </aside>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import { convertGuestOrderSchema } from '~/schemas/auth'
import { useFileUpload } from '~/composables/useFileUpload'
import type { OrderPaymentReceipt, OrderTrackingResponse, PlaceOrderPaymentInfo } from '~/types/shop'
import { useAuthStore } from '~/stores/auth'
import { applyLaravelErrors } from '~/utils/formErrors'
import { resolvePublicTrackingUrl, shipmentStatusBadgeClasses } from '~/utils/shippingCarriers'

const route = useRoute()
const api = useApi()
const authStore = useAuthStore()

const trackingToken = computed(() => String(route.params.token))
const lastOrderPayment = useState<PlaceOrderPaymentInfo | null>('last_order_payment', () => null)

const { data, pending, error: fetchError, refresh } = await useAsyncData(
  () => `order-track-${trackingToken.value}`,
  () => api.get<OrderTrackingResponse>(`/orders/track/${trackingToken.value}`)
)

const order = computed(() => data.value?.order ?? null)
const publicShipments = computed(() => data.value?.shipments ?? [])

const orderProgressSteps = [
  { key: 'payment_confirmed', label: 'Pago Confirmado', icon: 'verified' },
  { key: 'in_roasting_grind', label: 'En Preparación', icon: 'coffee_maker' },
  { key: 'shipped', label: 'Enviado', icon: 'local_shipping' },
  { key: 'delivered', label: 'Entregado', icon: 'package_2' },
]

const currentProgressStep = computed(() => {
  switch (order.value?.status) {
    case 'payment_confirmed':
      return 1
    case 'in_roasting_grind':
    case 'ready_for_pickup':
      return 2
    case 'shipped':
      return 3
    case 'delivered':
      return 4
    default:
      return 0
  }
})

const paidOrderMessage = computed(() => {
  switch (order.value?.status) {
    case 'delivered':
      return 'Tu pedido fue entregado.'
    case 'shipped':
      return 'Tu pedido va en camino. Puedes rastrearlo directamente con tu número de guía.'
    case 'in_roasting_grind':
    case 'ready_for_pickup':
      return 'Estamos preparando tu pedido para enviarlo.'
    default:
      return 'Tu pedido quedó confirmado y pronto pasará a preparación.'
  }
})

const { isUploading: isUploadingReceipt, upload: uploadReceiptFile } = useFileUpload()
const receiptsList = ref<OrderPaymentReceipt[]>([])
const receiptSuccess = ref<string | null>(null)
const receiptError = ref<string | null>(null)

watch(
  () => data.value?.payment_receipts,
  (incoming) => {
    if (incoming) receiptsList.value = [...incoming]
  },
  { immediate: true }
)

async function onReceiptSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  receiptSuccess.value = null
  receiptError.value = null

  try {
    const res = await uploadReceiptFile<{ message: string; receipt: OrderPaymentReceipt }>(
      `/orders/track/${trackingToken.value}/payment-receipt`,
      file,
      'receipt'
    )
    receiptsList.value = [res.receipt, ...receiptsList.value]
    receiptSuccess.value = res.message
  } catch (err: any) {
    receiptError.value =
      err?.data?.errors?.receipt?.[0] || err?.data?.message || 'No se pudo subir el comprobante.'
  } finally {
    input.value = ''
  }
}

const isOrderOwner = computed(() => {
  if (conversionSuccess.value) return true
  if (!authStore.isAuthenticated || !order.value || order.value.is_guest_order) return false
  const userEmail = authStore.user?.email?.trim().toLowerCase()
  const orderEmail = order.value.customer?.email?.trim().toLowerCase()
  return Boolean(userEmail && orderEmail && userEmail === orderEmail)
})

const isAdminViewingOtherOrder = computed(() => {
  return authStore.isAuthenticated && authStore.isAdmin && !isOrderOwner.value
})

const isLegacyTaxExclusive = computed(() => {
  const f = order.value?.financials
  if (!f) return false
  if (typeof f.is_tax_inclusive === 'boolean') {
    return !f.is_tax_inclusive
  }
  const inclusiveExpected = (f.subtotal_mxn - f.discount_total_mxn) + f.shipping_total_mxn
  return f.grand_total_mxn > inclusiveExpected + 0.05
})

useHead(() => ({
  title: order.value
    ? `Pedido ${order.value.order_number} · ALTABRUMA`
    : 'Seguimiento de Pedido · ALTABRUMA',
}))

const paymentDetails = computed(() => {
  const fromOrder = order.value?.payments?.[0]
  if (fromOrder) {
    return {
      intent_id: fromOrder.payment_intent_id || fromOrder.uuid,
      status: fromOrder.status,
      client_secret: null,
      checkout_url: null,
      spei_clabe: fromOrder.spei_clabe,
      spei_bank: fromOrder.spei_bank,
      cash_voucher_reference: fromOrder.cash_voucher_reference,
      cash_voucher_url: fromOrder.cash_voucher_url,
      expires_at: fromOrder.expires_at,
    }
  }
  return lastOrderPayment.value
})

const paymentStatusLabel = computed(() => {
  const status = paymentDetails.value?.status
  if (!status) return 'Pendiente'
  if (status === 'succeeded' || status === 'paid' || order.value?.paid_at) return 'Pagado'
  if (status === 'requires_customer_action' || status === 'requires_action') return 'Pendiente de confirmación'
  if (status === 'failed') return 'Rechazado'
  return 'Pendiente de pago'
})

const copiedUrl = ref(false)
const copiedValue = ref<string | null>(null)

function copyTrackingUrl() {
  if (typeof window === 'undefined') return
  navigator.clipboard?.writeText(window.location.href)
  copiedUrl.value = true
  setTimeout(() => {
    copiedUrl.value = false
  }, 2000)
}

function copyText(text: string) {
  if (typeof window === 'undefined') return
  navigator.clipboard?.writeText(text)
  copiedValue.value = text
  setTimeout(() => {
    copiedValue.value = null
  }, 2000)
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

function formatDate(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function formatShortDateOnly(ymd: string): string {
  const [year, month, day] = ymd.split('-').map(Number)
  if (!year || !month || !day) return ymd
  return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(
    new Date(year, month - 1, day)
  )
}

// Conversión silenciosa de invitado a usuario (Vee-Validate + Yup)
const showConvertPassword = ref(false)
const showConvertConfirmPassword = ref(false)
const convertError = ref<string | null>(null)
const conversionSuccess = ref(false)

async function handleConvertGuestOrder(values: any, { setErrors }: any) {
  convertError.value = null

  try {
    await authStore.convertGuestOrder({
      public_tracking_token: trackingToken.value,
      password: values.password,
      password_confirmation: values.password_confirmation,
    })
    conversionSuccess.value = true
    await refresh()
  } catch (err: any) {
    convertError.value = applyLaravelErrors(err, setErrors)
  }
}
</script>
