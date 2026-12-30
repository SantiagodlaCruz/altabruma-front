<template>
  <div class="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-8 space-y-6">
    <!-- 1. Cabecera y KPIs -->
    <section class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <h1 class="font-jakarta text-2xl sm:text-3xl font-semibold tracking-tight text-on-surface">
            Gestión de Pedidos
          </h1>
          <p class="text-xs sm:text-sm text-silver-muted mt-1">
            Supervisa pagos, confirma transferencias SPEI, actualiza estados operativos y registra guías de envío.
          </p>
        </div>

        <button
          type="button"
          :disabled="isLoadingList"
          class="theme-btn-secondary px-5 py-2.5 text-xs shrink-0"
          @click="fetchOrders(currentPage)"
        >
          <span class="material-symbols-outlined text-base" :class="isLoadingList ? 'animate-spin' : ''">
            refresh
          </span>
          <span>{{ isLoadingList ? 'Actualizando...' : 'Actualizar' }}</span>
        </button>
      </div>

      <!-- 5 Tarjetas KPI -->
      <div v-if="summary" class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Total Pedidos
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.total_orders }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Pendientes de Pago
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-primary block">
            {{ summary.pending_payment }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            En Preparación
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.in_progress }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Enviados / Entregados
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.shipped + summary.delivered }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2 col-span-2 lg:col-span-1 border-primary/35">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-primary block">
            Ingresos Confirmados
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-primary block">
            {{ formatMxn(summary.gross_revenue_paid_mxn) }}
          </span>
        </div>
      </div>
    </section>

    <!-- 2. Filtros y Búsqueda -->
    <section class="theme-card p-5 sm:p-6 space-y-4">
      <div class="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
        <!-- Buscador reactivo -->
        <form class="flex-1" @submit.prevent="applyFilters">
          <div class="relative">
            <span
              class="material-symbols-outlined text-base text-outline absolute left-3.5 top-1/2 -translate-y-1/2"
              :class="isLoadingList ? 'animate-spin text-primary' : ''"
            >
              {{ isLoadingList ? 'progress_activity' : 'search' }}
            </span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar por folio (ALT-2026-...), cliente o correo..."
              class="theme-input pl-10 pr-10 text-sm"
            />
            <button
              v-if="searchQuery"
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
              aria-label="Limpiar búsqueda"
              @click="clearSearch"
            >
              <span class="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </form>

        <!-- Selector Método de Pago -->
        <div class="flex items-center gap-2 shrink-0">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline">
            Pago:
          </span>
          <select
            v-model="selectedPaymentMethod"
            class="theme-input text-sm py-2.5 min-w-[175px]"
            @change="applyFilters"
          >
            <option value="">Todos los métodos</option>
            <option value="card">Tarjeta</option>
            <option value="spei_transfer">Transferencia SPEI</option>
          </select>
        </div>
      </div>

      <!-- Pills de Estado -->
      <div class="flex flex-wrap gap-2 pt-1">
        <button
          v-for="tab in statusFilterTabs"
          :key="tab.value"
          type="button"
          class="px-3.5 py-1.5 rounded-full border font-label-caps text-[11px] uppercase tracking-wider transition-colors"
          :class="
            selectedStatus === tab.value
              ? 'bg-primary text-on-primary border-primary font-semibold'
              : 'bg-surface-container-lowest text-silver-muted border-outline-variant/30 hover:border-outline hover:text-on-surface'
          "
          @click="selectStatusTab(tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>
    </section>

    <!-- Error de lista -->
    <div
      v-if="listError"
      class="rounded-lg p-4 bg-error-container/30 border border-error/40 text-error text-xs flex items-center gap-2.5"
    >
      <span class="material-symbols-outlined text-base">error</span>
      <span>{{ listError }}</span>
    </div>

    <!-- 3. Tabla de Pedidos -->
    <section class="theme-card overflow-hidden">
      <div v-if="isLoadingList && orders.length === 0" class="p-12 text-center text-sm text-silver-muted">
        Cargando pedidos...
      </div>

      <div v-else-if="orders.length === 0" class="p-12 text-center space-y-2">
        <span class="material-symbols-outlined text-4xl text-outline">inbox</span>
        <p class="text-sm text-on-surface">No hay pedidos que coincidan con los filtros actuales.</p>
        <p class="text-xs text-silver-muted">Prueba limpiar la búsqueda o cambiar el estado seleccionado.</p>
      </div>

      <div
        v-else
        class="overflow-x-auto transition-opacity duration-150"
        :class="isLoadingList ? 'opacity-60 pointer-events-none' : ''"
      >
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="border-b border-outline-variant/25 bg-surface-container-lowest/70 font-label-caps text-[11px] uppercase tracking-wider text-outline">
              <th class="py-3.5 px-5">Folio y Fecha</th>
              <th class="py-3.5 px-5">Cliente</th>
              <th class="py-3.5 px-5">Pago</th>
              <th class="py-3.5 px-5">Estado</th>
              <th class="py-3.5 px-5 text-right">Total MXN</th>
              <th class="py-3.5 px-5 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15 text-sm">
            <tr
              v-for="row in orders"
              :key="row.id"
              class="hover:bg-surface-container-high/35 transition-colors"
            >
              <td class="py-4 px-5 align-top">
                <div class="font-label-numeric font-semibold text-on-surface">
                  {{ row.order_number }}
                </div>
                <div class="text-[11px] text-silver-muted mt-0.5">
                  {{ row.created_at ? formatDateTime(row.created_at) : '—' }}
                </div>
                <div class="text-[10.5px] text-outline mt-0.5">
                  {{ row.items_count }} {{ row.items_count === 1 ? 'artículo' : 'artículos' }}
                </div>
              </td>

              <td class="py-4 px-5 align-top">
                <div class="font-medium text-on-surface">
                  {{ row.customer.name || 'Sin nombre' }}
                </div>
                <div class="text-[11px] text-silver-muted">
                  {{ row.customer.email || '—' }}
                </div>
                <div class="flex flex-wrap gap-1.5 mt-1.5">
                  <span
                    v-if="row.is_guest_order"
                    class="px-2 py-0.5 rounded bg-surface-container-highest text-[9.5px] font-label-caps uppercase tracking-wider text-silver border border-outline-variant/25"
                  >
                    Invitado
                  </span>
                  <span
                    v-if="row.has_subscription_items || row.subscription_id"
                    class="px-2 py-0.5 rounded bg-primary/15 text-[9.5px] font-label-caps uppercase tracking-wider text-primary border border-primary/35 font-semibold"
                  >
                    Suscripción
                  </span>
                </div>
              </td>

              <td class="py-4 px-5 align-top">
                <template v-if="row.payment_summary">
                  <div class="text-on-surface font-medium">
                    {{ formatPaymentMethod(row.payment_summary.method_type) }}
                  </div>
                  <span
                    class="inline-block mt-1 px-2 py-0.5 rounded text-[9.5px] font-label-caps uppercase tracking-wider border"
                    :class="paymentBadgeClasses(row.payment_summary.status)"
                  >
                    {{ formatPaymentStatus(row.payment_summary.status) }}
                  </span>
                </template>
                <span v-else class="text-outline">Sin pago</span>
              </td>

              <td class="py-4 px-5 align-top">
                <span
                  class="inline-flex items-center px-2.5 py-1 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                  :class="orderStatusClasses(row.status)"
                >
                  {{ row.status_label }}
                </span>
                <div v-if="row.latest_shipment" class="text-[10.5px] text-silver-muted mt-1.5">
                  {{ row.latest_shipment.carrier_name }}:
                  <span class="text-on-surface">{{ row.latest_shipment.tracking_number }}</span>
                </div>
              </td>

              <td class="py-4 px-5 align-top text-right">
                <span class="font-label-numeric font-semibold text-primary text-sm">
                  {{ formatMxn(row.grand_total_mxn) }}
                </span>
              </td>

              <td class="py-4 px-5 align-top text-right">
                <div class="inline-flex items-center justify-end gap-1.5">
                  <button
                    v-if="['payment_confirmed', 'in_roasting_grind', 'ready_for_pickup', 'shipped'].includes(row.status)"
                    type="button"
                    class="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-outline-variant/30 bg-surface-container-lowest text-outline hover:text-primary hover:border-primary/45 transition-colors"
                    title="Gestionar envío de este pedido"
                    aria-label="Gestionar envío"
                    @click="openOrderDetail(row.id, 'envio')"
                  >
                    <span class="material-symbols-outlined text-base">local_shipping</span>
                  </button>
                  <button
                    type="button"
                    class="theme-btn-secondary px-4 py-2 text-[11px]"
                    @click="openOrderDetail(row.id, 'resumen')"
                  >
                    <span class="material-symbols-outlined text-sm text-primary">manage_search</span>
                    <span>Gestionar</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div
        v-if="meta && meta.last_page > 1"
        class="px-5 py-4 border-t border-outline-variant/20 bg-surface-container-lowest/60 flex items-center justify-between text-xs"
      >
        <span class="text-silver-muted">
          Página <strong class="text-on-surface">{{ meta.current_page }}</strong> de
          <strong class="text-on-surface">{{ meta.last_page }}</strong> ({{ meta.total }} pedidos)
        </span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="meta.current_page <= 1 || isLoadingList"
            class="theme-btn-secondary px-3.5 py-1.5 text-[11px] disabled:opacity-40"
            @click="fetchOrders(meta.current_page - 1)"
          >
            Anterior
          </button>
          <button
            type="button"
            :disabled="meta.current_page >= meta.last_page || isLoadingList"
            class="theme-btn-secondary px-3.5 py-1.5 text-[11px] disabled:opacity-40"
            @click="fetchOrders(meta.current_page + 1)"
          >
            Siguiente
          </button>
        </div>
      </div>
    </section>

    <!-- 4. Drawer Lateral de Gestión de Pedido -->
    <Teleport to="body">
      <div
        v-if="isDrawerOpen"
        class="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm"
        aria-hidden="true"
        @click="closeDrawer"
      />

      <aside
        v-if="isDrawerOpen"
        role="dialog"
        aria-modal="true"
        aria-label="Detalle y gestión de pedido"
        class="fixed inset-y-0 right-0 z-[80] w-full max-w-2xl bg-surface-container-low border-l border-outline-variant/30 shadow-2xl flex flex-col"
      >
        <!-- Header del Drawer -->
        <div class="p-6 border-b border-outline-variant/20 bg-surface-container-lowest/80 flex items-start justify-between gap-4">
          <div class="space-y-1.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary">
                Gestión Operativa
              </span>
              <span
                v-if="selectedOrder"
                class="px-2.5 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                :class="orderStatusClasses(selectedOrder.status)"
              >
                {{ selectedOrder.status_label }}
              </span>
            </div>
            <h2 class="font-headline-md text-2xl text-on-surface font-normal truncate">
              <template v-if="selectedOrder">
                Folio <span class="font-numeric font-semibold tracking-tight">{{ selectedOrder.order_number }}</span>
              </template>
              <template v-else>
                Cargando pedido...
              </template>
            </h2>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              v-if="selectedOrder"
              type="button"
              class="theme-btn-secondary px-3 py-2 text-[11px]"
              @click="copyPublicTrackingLink(selectedOrder.public_tracking_token)"
            >
              <span class="material-symbols-outlined text-sm text-primary">content_copy</span>
              <span>{{ copiedLink ? 'Copiado' : 'Link de seguimiento' }}</span>
            </button>
            <button
              type="button"
              class="w-9 h-9 rounded-lg border border-outline-variant/30 flex items-center justify-center text-silver hover:text-on-surface hover:border-outline"
              aria-label="Cerrar panel"
              @click="closeDrawer"
            >
              <span class="material-symbols-outlined text-lg">close</span>
            </button>
          </div>
        </div>

        <!-- Barra de Pestañas del Drawer -->
        <div
          v-if="selectedOrder && !isLoadingDetail"
          class="px-6 border-b border-outline-variant/20 bg-surface-container-lowest/50 flex items-center gap-1 overflow-x-auto shrink-0"
          role="tablist"
          aria-label="Secciones del pedido"
        >
          <button
            type="button"
            role="tab"
            :aria-selected="activeDrawerTab === 'resumen'"
            class="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap"
            :class="
              activeDrawerTab === 'resumen'
                ? 'border-primary text-primary'
                : 'border-transparent text-silver-muted hover:text-on-surface'
            "
            @click="activeDrawerTab = 'resumen'"
          >
            <span class="material-symbols-outlined text-base">receipt_long</span>
            <span>Resumen</span>
            <span
              v-if="selectedOrder.payment_receipts?.length && selectedOrder.status === 'pending_payment'"
              class="px-1.5 py-0.5 rounded-full bg-primary/15 text-primary text-[9.5px] font-numeric font-semibold"
            >
              {{ selectedOrder.payment_receipts.length }}
            </span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeDrawerTab === 'envio'"
            class="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap"
            :class="
              activeDrawerTab === 'envio'
                ? 'border-primary text-primary'
                : 'border-transparent text-silver-muted hover:text-on-surface'
            "
            @click="activeDrawerTab = 'envio'"
          >
            <span class="material-symbols-outlined text-base">local_shipping</span>
            <span>Envío</span>
            <span
              v-if="selectedOrder.shipments.length"
              class="px-1.5 py-0.5 rounded-full bg-surface-container-highest text-silver text-[9.5px] font-numeric"
            >
              {{ selectedOrder.shipments.length }}
            </span>
            <span
              v-else-if="isOrderAwaitingShipment(selectedOrder.status)"
              class="px-2 py-0.5 rounded-full bg-primary/15 text-primary border border-primary/35 text-[9.5px] font-label-caps uppercase tracking-wider font-semibold"
            >
              Pendiente
            </span>
          </button>

          <button
            type="button"
            role="tab"
            :aria-selected="activeDrawerTab === 'historial'"
            class="inline-flex items-center gap-2 px-4 py-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap"
            :class="
              activeDrawerTab === 'historial'
                ? 'border-primary text-primary'
                : 'border-transparent text-silver-muted hover:text-on-surface'
            "
            @click="activeDrawerTab = 'historial'"
          >
            <span class="material-symbols-outlined text-base">history</span>
            <span>Historial</span>
            <span class="px-1.5 py-0.5 rounded-full bg-surface-container-highest text-silver text-[9.5px] font-numeric">
              {{ selectedOrder.status_histories.length }}
            </span>
          </button>
        </div>

        <!-- Contenido scrollable del Drawer -->
        <div class="flex-1 overflow-y-auto p-6 space-y-5 text-sm">
          <div v-if="isLoadingDetail" class="py-12 text-center text-silver-muted">
            Cargando detalle completo del pedido...
          </div>

          <template v-else-if="selectedOrder">
            <!-- Mensajes de feedback -->
            <div
              v-if="drawerSuccess"
              class="rounded-lg p-3.5 bg-primary/15 border border-primary/40 text-primary flex items-center gap-2"
            >
              <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
              <span>{{ drawerSuccess }}</span>
            </div>

            <div
              v-if="drawerError"
              class="rounded-lg p-3.5 bg-error-container/30 border border-error/45 text-error flex items-center gap-2"
            >
              <span class="material-symbols-outlined text-base shrink-0">error</span>
              <span>{{ drawerError }}</span>
            </div>

            <!-- ============ TAB 1: RESUMEN ============ -->
            <div v-show="activeDrawerTab === 'resumen'" class="space-y-5">
              <!-- Comprobantes de Pago Adjuntos (arriba cuando está pendiente) -->
              <div
                v-if="selectedOrder.payment_receipts?.length"
                class="theme-card p-5 space-y-3"
                :class="selectedOrder.status === 'pending_payment' ? 'border-primary/40' : ''"
              >
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/20 pb-2.5">
                  <div>
                    <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
                      Comprobantes de Pago Adjuntos
                    </span>
                    <span class="font-numeric text-[11px] text-silver-muted">
                      {{ selectedOrder.payment_receipts.length }} archivo(s) subidos por el cliente
                    </span>
                  </div>
                  <button
                    v-if="selectedOrder.status === 'pending_payment'"
                    type="button"
                    :disabled="isUpdatingStatus"
                    class="theme-btn-primary px-3.5 py-1.5 text-[11px]"
                    @click="quickConfirmPayment"
                  >
                    <span class="material-symbols-outlined text-sm">verified</span>
                    <span>Confirmar Pago SPEI</span>
                  </button>
                </div>

                <div class="space-y-2">
                  <div
                    v-for="rec in selectedOrder.payment_receipts"
                    :key="rec.id"
                    class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20"
                  >
                    <div class="flex items-center gap-2.5 min-w-0">
                      <span class="material-symbols-outlined text-base text-primary shrink-0">description</span>
                      <div class="min-w-0">
                        <p class="text-xs font-medium text-on-surface truncate">
                          {{ rec.original_filename || 'Comprobante de pago' }}
                        </p>
                        <p v-if="rec.created_at" class="text-[10px] text-silver-muted font-numeric">
                          {{ formatDateTime(rec.created_at) }}
                        </p>
                      </div>
                    </div>

                    <div class="flex items-center gap-2 shrink-0">
                      <a
                        v-if="rec.url"
                        :href="rec.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="theme-btn-secondary px-3 py-1.5 text-[10px]"
                      >
                        <span>Abrir</span>
                        <span class="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                      <button
                        type="button"
                        class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-outline hover:text-error hover:bg-error-container/25 transition-colors"
                        title="Eliminar comprobante"
                        aria-label="Eliminar comprobante"
                        @click="deletePaymentReceipt(rec.id, rec.original_filename)"
                      >
                        <span class="material-symbols-outlined text-base">delete</span>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Datos Cliente + Dirección -->
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div class="theme-card p-4 space-y-2">
                  <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                    Cliente y Pago
                  </span>
                  <p class="font-semibold text-on-surface">{{ selectedOrder.customer.name || 'Sin nombre' }}</p>
                  <p class="text-silver-muted">{{ selectedOrder.customer.email || '—' }}</p>
                  <p v-if="selectedOrder.customer.phone" class="text-silver-muted">
                    Tel: {{ selectedOrder.customer.phone }}
                  </p>
                  <div v-if="selectedOrder.payments.length" class="pt-2 border-t border-outline-variant/15 space-y-1">
                    <p class="text-on-surface">
                      Método: <strong>{{ formatPaymentMethod(selectedOrder.payments[0]!.method_type) }}</strong>
                      ({{ formatPaymentStatus(selectedOrder.payments[0]!.status) }})
                    </p>
                    <p v-if="selectedOrder.payments[0]!.spei_clabe" class="text-[11px] text-primary font-mono">
                      CLABE: {{ selectedOrder.payments[0]!.spei_clabe }}
                    </p>
                  </div>
                </div>

                <div class="theme-card p-4 space-y-1.5">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Dirección de Entrega
                    </span>
                    <button
                      type="button"
                      class="inline-flex items-center gap-1 text-[10.5px] text-primary hover:underline"
                      @click="copyOrderAddress(selectedOrder)"
                    >
                      <span class="material-symbols-outlined text-xs">content_copy</span>
                      <span>{{ copiedAddress ? 'Copiada' : 'Copiar' }}</span>
                    </button>
                  </div>
                  <p class="font-semibold text-on-surface">
                    {{ selectedOrder.shipping_address.recipient_name }}
                  </p>
                  <p class="text-silver-muted">
                    Tel: {{ selectedOrder.shipping_address.recipient_phone }}
                  </p>
                  <p class="text-silver-muted leading-relaxed text-xs">
                    {{ selectedOrder.shipping_address.street }} {{ selectedOrder.shipping_address.ext_number }}
                    <span v-if="selectedOrder.shipping_address.int_number">
                      , Int. {{ selectedOrder.shipping_address.int_number }}
                    </span>
                    <br />
                    Col. {{ selectedOrder.shipping_address.neighborhood }}, CP {{ selectedOrder.shipping_address.postal_code }}
                    <br />
                    {{ selectedOrder.shipping_address.city }}, {{ selectedOrder.shipping_address.state_name }}
                  </p>
                  <p v-if="selectedOrder.customer_notes" class="pt-1.5 text-primary italic text-xs">
                    Nota cliente: "{{ selectedOrder.customer_notes }}"
                  </p>
                </div>
              </div>

              <!-- Artículos y Desglose -->
              <div class="theme-card p-5 space-y-3">
                <div class="flex items-center justify-between border-b border-outline-variant/20 pb-2.5">
                  <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline">
                    Artículos Solicitados
                  </span>
                  <span class="font-label-numeric font-semibold text-primary">
                    Total: {{ formatMxn(selectedOrder.financials.grand_total_mxn) }}
                  </span>
                </div>

                <div class="space-y-2.5">
                  <div
                    v-for="item in selectedOrder.items"
                    :key="item.id"
                    class="flex items-start justify-between gap-3 py-2 border-b border-outline-variant/15 last:border-b-0"
                  >
                    <div class="space-y-0.5">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-medium text-on-surface">
                          {{ item.quantity }}&times; {{ item.product_name }}
                        </span>
                        <span
                          v-if="item.is_subscription"
                          class="px-2 py-0.5 rounded bg-primary/15 text-primary text-[9px] font-label-caps uppercase tracking-wider font-semibold"
                        >
                          Suscripción ({{ item.subscription_interval_days }}d)
                        </span>
                      </div>
                      <p class="text-[11px] text-silver-muted">
                        {{ item.variant_label }}
                        <span v-if="item.grind_type"> &bull; {{ item.grind_type }}</span>
                      </p>
                      <p v-if="item.assigned_batch" class="text-[10.5px] text-primary">
                        Lote asignado: {{ item.assigned_batch.batch_code }}
                      </p>
                    </div>

                    <div class="text-right shrink-0">
                      <span class="font-label-numeric font-semibold text-on-surface block">
                        {{ formatMxn(item.line_total_mxn) }}
                      </span>
                      <span class="text-[10px] text-outline">
                        {{ item.tax_rate === 0 ? 'IVA 0%' : `IVA ${item.tax_rate}%` }}
                      </span>
                    </div>
                  </div>
                </div>

                <div class="pt-2 border-t border-outline-variant/20 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div>
                    <span class="text-outline block">Subtotal</span>
                    <strong class="text-on-surface">{{ formatMxn(selectedOrder.financials.subtotal_mxn) }}</strong>
                  </div>
                  <div>
                    <span class="text-outline block">Descuento</span>
                    <strong class="text-primary">-{{ formatMxn(selectedOrder.financials.discount_total_mxn) }}</strong>
                  </div>
                  <div>
                    <span class="text-outline block">Envío</span>
                    <strong class="text-on-surface">
                      {{ selectedOrder.financials.shipping_total_mxn === 0 ? 'Gratis' : formatMxn(selectedOrder.financials.shipping_total_mxn) }}
                    </strong>
                  </div>
                  <div>
                    <span class="text-outline block">Impuestos</span>
                    <strong class="text-on-surface">
                      {{ formatMxn(selectedOrder.financials.items_tax_total_mxn + selectedOrder.financials.shipping_tax_mxn) }}
                    </strong>
                  </div>
                </div>
              </div>

              <!-- Ingreso Neto Real del Pedido (Café vs. Envío, Stripe y Guía) -->
              <div
                v-if="selectedOrder.net_breakdown"
                class="theme-card p-5 space-y-2.5 text-xs bg-surface-container-lowest/60"
              >
                <div class="flex items-center justify-between border-b border-outline-variant/20 pb-2">
                  <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline">
                    Ingreso Neto Real del Pedido
                  </span>
                  <span
                    v-if="selectedOrder.net_breakdown.is_fee_estimated"
                    class="text-[10px] text-amber-300"
                  >
                    Comisión estimada
                  </span>
                </div>

                <div class="space-y-1.5 font-numeric">
                  <div class="flex justify-between text-silver-muted">
                    <span class="font-jakarta">Café / Productos</span>
                    <span class="text-on-surface">{{ formatMxn(selectedOrder.net_breakdown.products_revenue_mxn) }}</span>
                  </div>
                  <div class="flex justify-between text-silver-muted">
                    <span class="font-jakarta">Envío cobrado (c/IVA)</span>
                    <span class="text-on-surface">
                      {{ selectedOrder.net_breakdown.shipping_charged_mxn > 0 ? formatMxn(selectedOrder.net_breakdown.shipping_charged_mxn) : 'Gratis' }}
                    </span>
                  </div>
                  <div class="flex justify-between text-error">
                    <span class="font-jakarta">
                      &minus; Comisión Stripe
                      <span class="text-[10px] opacity-80">
                        ({{ formatMxn(selectedOrder.net_breakdown.gateway_fee_base_mxn) }} + IVA {{ formatMxn(selectedOrder.net_breakdown.gateway_fee_vat_mxn) }})
                      </span>
                    </span>
                    <span>&minus;{{ formatMxn(selectedOrder.net_breakdown.gateway_fee_total_mxn) }}</span>
                  </div>
                  <div class="flex justify-between text-silver-muted">
                    <span class="font-jakarta">&minus; Costo real de guía</span>
                    <span
                      v-if="selectedOrder.net_breakdown.shipping_label_cost_mxn !== null"
                      class="text-on-surface"
                    >
                      &minus;{{ formatMxn(selectedOrder.net_breakdown.shipping_label_cost_mxn) }}
                    </span>
                    <span v-else class="text-outline font-jakarta italic">Pendiente de guía</span>
                  </div>
                  <div class="pt-2 border-t border-outline-variant/20 flex justify-between items-baseline">
                    <span class="font-label-caps text-[10px] uppercase tracking-wider text-emerald-400 font-jakarta">
                      Neto libre Altabruma
                    </span>
                    <strong class="text-base text-emerald-400 font-semibold">
                      {{ formatMxn(selectedOrder.net_breakdown.net_after_fees_and_shipping_mxn) }}
                    </strong>
                  </div>
                </div>
              </div>

              <!-- Formulario compacto: Actualizar Estado Operativo -->
              <form class="theme-card p-5 space-y-4 border-primary/25" @submit.prevent="submitStatusUpdate">
                <div class="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/20 pb-2.5">
                  <div>
                    <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
                      Operación
                    </span>
                    <h3 class="font-headline-md text-lg text-on-surface font-normal">
                      Actualizar Estado del Pedido
                    </h3>
                  </div>
                  <button
                    v-if="isOrderAwaitingShipment(selectedOrder.status)"
                    type="button"
                    class="theme-btn-secondary px-3 py-1.5 text-[10.5px]"
                    @click="activeDrawerTab = 'envio'"
                  >
                    <span class="material-symbols-outlined text-sm text-primary">local_shipping</span>
                    <span>Ir a Envío</span>
                  </button>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div class="space-y-1.5">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Nuevo Estado
                    </label>
                    <select v-model="statusForm.status" class="theme-input text-xs">
                      <option v-for="opt in orderStatusOptions" :key="opt.value" :value="opt.value">
                        {{ opt.label }}
                      </option>
                    </select>
                  </div>

                  <div class="flex items-end pb-2">
                    <label class="inline-flex items-center gap-2 cursor-pointer text-silver select-none text-xs">
                      <input
                        v-model="statusForm.is_visible_to_customer"
                        type="checkbox"
                        class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
                      />
                      <span>Visible al cliente</span>
                    </label>
                  </div>
                </div>

                <div class="space-y-1.5">
                  <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                    Comentario / Motivo (Opcional)
                  </label>
                  <input
                    v-model="statusForm.comment"
                    type="text"
                    maxlength="500"
                    placeholder="Ej. Pago SPEI confirmado / En proceso de tueste fresco..."
                    class="theme-input text-xs"
                  />
                </div>

                <button
                  type="submit"
                  :disabled="isUpdatingStatus"
                  class="theme-btn-primary px-6 py-2.5 text-xs"
                >
                  <span class="material-symbols-outlined text-base">save</span>
                  <span>{{ isUpdatingStatus ? 'Guardando...' : 'Guardar Estado' }}</span>
                </button>
              </form>
            </div>

            <!-- ============ TAB 2: ENVÍO ============ -->
            <div v-show="activeDrawerTab === 'envio'" class="space-y-5">
              <!-- Barra superior de paquete + acceso al Centro de Envíos -->
              <div class="theme-card p-4 bg-surface-container-lowest/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs">
                  <div>
                    <span class="font-label-caps text-[9px] uppercase tracking-wider text-outline block">Peso total</span>
                    <strong class="font-numeric text-on-surface">{{ formatWeightKg(selectedOrder.total_weight_grams) }}</strong>
                  </div>
                  <div>
                    <span class="font-label-caps text-[9px] uppercase tracking-wider text-outline block">Envío cobrado</span>
                    <strong class="font-numeric text-on-surface">
                      {{ selectedOrder.financials.shipping_total_mxn === 0 ? 'Gratis' : formatMxn(selectedOrder.financials.shipping_total_mxn) }}
                    </strong>
                  </div>
                  <div>
                    <span class="font-label-caps text-[9px] uppercase tracking-wider text-outline block">Destino</span>
                    <strong class="text-on-surface">
                      {{ selectedOrder.shipping_address.city || '—' }}, CP {{ selectedOrder.shipping_address.postal_code || '—' }}
                    </strong>
                  </div>
                </div>

                <div class="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    class="theme-btn-secondary px-3 py-1.5 text-[10.5px]"
                    @click="copyOrderAddress(selectedOrder)"
                  >
                    <span class="material-symbols-outlined text-xs text-primary">content_copy</span>
                    <span>{{ copiedAddress ? 'Copiada' : 'Dirección' }}</span>
                  </button>
                  <NuxtLink
                    :to="`/admin/envios?search=${encodeURIComponent(selectedOrder.order_number)}`"
                    class="theme-btn-secondary px-3 py-1.5 text-[10.5px]"
                  >
                    <span>Centro de Envíos</span>
                    <span class="material-symbols-outlined text-xs">arrow_outward</span>
                  </NuxtLink>
                </div>
              </div>

              <!-- Guías ya registradas -->
              <div v-if="selectedOrder.shipments.length" class="space-y-3">
                <div
                  v-for="ship in selectedOrder.shipments"
                  :key="ship.id"
                  class="theme-card p-4 space-y-3"
                >
                  <div class="flex flex-wrap items-start justify-between gap-3">
                    <div class="space-y-1 min-w-0">
                      <div class="flex flex-wrap items-center gap-2">
                        <span class="font-semibold text-on-surface">{{ ship.carrier_name }}</span>
                        <span
                          class="px-2 py-0.5 rounded-full border font-label-caps text-[9px] uppercase tracking-wider font-semibold"
                          :class="shipmentStatusBadgeClasses(ship.status)"
                        >
                          {{ ship.status_label }}
                        </span>
                      </div>
                      <div class="flex flex-wrap items-center gap-2">
                        <code class="text-primary font-numeric text-xs">{{ ship.tracking_number }}</code>
                        <button
                          v-if="ship.tracking_number"
                          type="button"
                          class="text-outline hover:text-primary transition-colors"
                          title="Copiar guía"
                          @click="copyText(ship.tracking_number, `ship-${ship.id}`)"
                        >
                          <span class="material-symbols-outlined text-sm">
                            {{ copiedKey === `ship-${ship.id}` ? 'check' : 'content_copy' }}
                          </span>
                        </button>
                      </div>
                      <div class="flex flex-wrap items-center gap-3 text-[11px] text-silver-muted">
                        <span>{{ ship.provider_label }}</span>
                        <span v-if="ship.packages_count">{{ ship.packages_count }} paq.</span>
                        <span v-if="ship.total_weight_kg">{{ Number(ship.total_weight_kg).toFixed(2) }} kg</span>
                        <span v-if="ship.actual_label_cost_mxn !== null && ship.actual_label_cost_mxn !== undefined" class="text-on-surface font-numeric">
                          Costo guía: {{ formatMxn(ship.actual_label_cost_mxn) }}
                        </span>
                      </div>
                    </div>

                    <div class="flex flex-wrap items-center gap-2 shrink-0">
                      <a
                        v-if="ship.tracking_url"
                        :href="ship.tracking_url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="theme-btn-secondary px-3 py-1.5 text-[10.5px]"
                      >
                        <span>Rastrear</span>
                        <span class="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                      <button
                        v-if="ship.status !== 'delivered'"
                        type="button"
                        :disabled="updatingShipmentId === ship.id"
                        class="theme-btn-primary px-3 py-1.5 text-[10.5px]"
                        @click="markShipmentDelivered(ship.id)"
                      >
                        <span class="material-symbols-outlined text-xs">check_circle</span>
                        <span>{{ updatingShipmentId === ship.id ? 'Actualizando...' : 'Marcar Entregado' }}</span>
                      </button>
                    </div>
                  </div>

                  <!-- Etiqueta PDF/Imagen en R2 -->
                  <div class="pt-3 border-t border-outline-variant/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div v-if="ship.label_attachment" class="flex items-center gap-2 min-w-0">
                      <span class="material-symbols-outlined text-base text-primary shrink-0">picture_as_pdf</span>
                      <span class="truncate text-silver">{{ ship.label_attachment.original_filename || 'Etiqueta de envío' }}</span>
                    </div>
                    <span v-else class="text-outline text-[11px]">Sin etiqueta PDF/imagen adjunta</span>

                    <div class="flex items-center gap-2 shrink-0">
                      <a
                        v-if="ship.label_attachment?.url"
                        :href="ship.label_attachment.url"
                        target="_blank"
                        rel="noopener noreferrer"
                        class="theme-btn-secondary px-2.5 py-1 text-[10px]"
                      >
                        <span>Abrir</span>
                        <span class="material-symbols-outlined text-xs">open_in_new</span>
                      </a>
                      <button
                        v-if="ship.label_attachment"
                        type="button"
                        class="inline-flex items-center justify-center w-7 h-7 rounded-lg text-outline hover:text-error hover:bg-error-container/25 transition-colors"
                        title="Eliminar etiqueta"
                        @click="deleteShipmentLabel(ship.id)"
                      >
                        <span class="material-symbols-outlined text-sm">delete</span>
                      </button>
                      <label class="theme-btn-secondary px-2.5 py-1 text-[10px] cursor-pointer">
                        <span class="material-symbols-outlined text-xs text-primary">upload_file</span>
                        <span>{{ uploadingLabelId === ship.id ? 'Subiendo...' : ship.label_attachment ? 'Reemplazar' : 'Subir etiqueta' }}</span>
                        <input
                          type="file"
                          class="hidden"
                          accept=".pdf,image/jpeg,image/png,image/webp"
                          :disabled="uploadingLabelId === ship.id"
                          @change="onDrawerLabelFileSelected($event, ship.id)"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Botón para expandir formulario adicional si ya existe guía -->
              <div v-if="selectedOrder.shipments.length && !showAdditionalShipmentForm">
                <button
                  type="button"
                  class="theme-btn-secondary px-4 py-2 text-xs"
                  @click="showAdditionalShipmentForm = true"
                >
                  <span class="material-symbols-outlined text-sm text-primary">add</span>
                  <span>Registrar guía adicional</span>
                </button>
              </div>

              <!-- Formulario: Registrar Guía de Envío / Entrega Local -->
              <form
                v-if="!selectedOrder.shipments.length || showAdditionalShipmentForm"
                class="theme-card p-5 space-y-4 border-primary/25"
                @submit.prevent="submitManualShipment"
              >
                <div class="flex items-center justify-between gap-2 border-b border-outline-variant/20 pb-2.5">
                  <div>
                    <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
                      Logística
                    </span>
                    <h3 class="font-headline-md text-lg text-on-surface font-normal">
                      Registrar Guía o Entrega Local
                    </h3>
                  </div>
                  <button
                    v-if="selectedOrder.shipments.length"
                    type="button"
                    class="text-xs text-outline hover:text-on-surface"
                    @click="showAdditionalShipmentForm = false"
                  >
                    Ocultar
                  </button>
                </div>

                <!-- Pills de Paquetería -->
                <div class="space-y-1.5">
                  <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                    Paquetería / Modalidad
                  </span>
                  <div class="flex flex-wrap gap-1.5">
                    <button
                      v-for="preset in SHIPPING_CARRIER_PRESETS"
                      :key="preset.key"
                      type="button"
                      class="px-3 py-1.5 rounded-full border text-[11px] transition-colors"
                      :class="
                        selectedCarrierPreset === preset.key
                          ? 'bg-primary text-on-primary border-primary font-semibold'
                          : 'bg-surface-container-lowest text-silver-muted border-outline-variant/30 hover:border-outline hover:text-on-surface'
                      "
                      @click="selectCarrierPreset(preset.key)"
                    >
                      {{ preset.shortLabel }}
                    </button>
                  </div>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div v-if="selectedCarrierPreset === 'custom'" class="space-y-1.5 sm:col-span-2">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Nombre de la paquetería
                    </label>
                    <input
                      v-model="shipmentForm.carrier_name"
                      type="text"
                      required
                      maxlength="80"
                      placeholder="Ej. Mensajería Regional"
                      class="theme-input text-xs"
                    />
                  </div>

                  <div class="space-y-1.5">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Número de Guía o Referencia
                    </label>
                    <input
                      v-model="shipmentForm.tracking_number"
                      type="text"
                      required
                      maxlength="120"
                      :placeholder="selectedCarrierPreset === 'local' ? `LOCAL-${selectedOrder.order_number}` : 'Ej. EST1234567890'"
                      class="theme-input text-xs font-numeric"
                      @input="onTrackingNumberInput"
                    />
                  </div>

                  <div class="space-y-1.5">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Costo Real de Guía (MXN, opc.)
                    </label>
                    <input
                      v-model="shipmentForm.actual_label_cost_mxn"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      class="theme-input text-xs font-numeric"
                    />
                  </div>

                  <div class="space-y-1.5 sm:col-span-2">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      URL de Rastreo (Opcional)
                    </label>
                    <input
                      v-model="shipmentForm.tracking_url"
                      type="url"
                      maxlength="500"
                      placeholder="https://..."
                      class="theme-input text-xs"
                    />
                  </div>
                </div>

                <div class="flex flex-col gap-2 text-xs">
                  <label
                    v-if="Number(shipmentForm.actual_label_cost_mxn) > 0"
                    class="inline-flex items-center gap-2 cursor-pointer text-silver select-none"
                  >
                    <input
                      v-model="shipmentForm.record_expense"
                      type="checkbox"
                      class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
                    />
                    <span>Registrar gasto en Finanzas (categoría <strong>Envíos</strong>)</span>
                  </label>

                  <label class="inline-flex items-center gap-2 cursor-pointer text-silver select-none">
                    <input
                      v-model="shipmentForm.mark_as_shipped"
                      type="checkbox"
                      class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
                    />
                    <span>Marcar pedido automáticamente como <strong>Enviado</strong></span>
                  </label>
                </div>

                <div>
                  <button
                    type="submit"
                    :disabled="isCreatingShipment"
                    class="theme-btn-primary px-5 py-2.5 text-xs"
                  >
                    <span class="material-symbols-outlined text-base">local_shipping</span>
                    <span>{{ isCreatingShipment ? 'Registrando...' : 'Registrar Guía de Envío' }}</span>
                  </button>
                </div>
              </form>
            </div>

            <!-- ============ TAB 3: HISTORIAL ============ -->
            <div v-show="activeDrawerTab === 'historial'" class="space-y-5">
              <!-- Notas Internas -->
              <form class="theme-card p-5 space-y-3" @submit.prevent="submitInternalNotes">
                <label class="block font-label-caps text-[10px] uppercase tracking-wider text-outline">
                  Notas Internas de Administración (Solo equipo)
                </label>
                <textarea
                  v-model="internalNotes"
                  rows="3"
                  maxlength="2000"
                  placeholder="Anotaciones privadas sobre tueste, empaque o seguimiento con el cliente..."
                  class="theme-input text-xs"
                />
                <button
                  type="submit"
                  :disabled="isSavingNotes"
                  class="theme-btn-secondary px-4 py-2 text-[11px]"
                >
                  {{ isSavingNotes ? 'Guardando...' : 'Guardar Nota Interna' }}
                </button>
              </form>

              <!-- Bitácora de Estados -->
              <div class="theme-card p-5 space-y-3">
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
                  Bitácora de Movimientos
                </span>
                <div v-if="selectedOrder.status_histories.length === 0" class="text-silver-muted text-xs">
                  Sin movimientos registrados aún.
                </div>
                <div v-else class="space-y-2.5">
                  <div
                    v-for="entry in selectedOrder.status_histories"
                    :key="entry.id"
                    class="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/20 space-y-1"
                  >
                    <div class="flex flex-wrap items-center justify-between gap-2">
                      <span class="font-semibold text-primary">
                        {{ entry.new_status_label }}
                      </span>
                      <span class="text-[10.5px] text-outline font-numeric">
                        {{ entry.created_at ? formatDateTime(entry.created_at) : '—' }}
                      </span>
                    </div>
                    <p v-if="entry.comment" class="text-on-surface text-xs">{{ entry.comment }}</p>
                    <div class="flex flex-wrap items-center gap-3 text-[10.5px] text-silver-muted">
                      <span>{{ entry.is_visible_to_customer ? 'Visible para cliente' : 'Solo interno' }}</span>
                      <span v-if="entry.changed_by">Por: {{ entry.changed_by.name }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </template>
        </div>
      </aside>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import type {
  AdminOrderDetail,
  AdminOrderListItem,
  AdminOrderShipment,
  AdminOrderSummary,
  AdminOrdersResponse,
  PaginationMeta,
  ShipmentLabelAttachment,
} from '~/types/shop'
import {
  SHIPPING_CARRIER_PRESETS,
  buildCarrierTrackingUrl,
  formatAddressForClipboard,
  shipmentStatusBadgeClasses,
} from '~/utils/shippingCarriers'

definePageMeta({
  layout: 'admin',
  middleware: ['admin'],
})

useHead({
  title: 'Panel Admin · Gestión de Pedidos · ALTABRUMA',
})

const api = useApi()
const { confirm: confirmAction } = useConfirm()
const { upload: uploadFile } = useFileUpload()

const isLoadingList = ref(true)
const isLoadingDetail = ref(false)
const listError = ref<string | null>(null)
const drawerSuccess = ref<string | null>(null)
const drawerError = ref<string | null>(null)

const orders = ref<AdminOrderListItem[]>([])
const summary = ref<AdminOrderSummary | null>(null)
const meta = ref<PaginationMeta | null>(null)
const currentPage = ref(1)

const searchQuery = ref('')
const selectedStatus = ref('')
const selectedPaymentMethod = ref('')

const isDrawerOpen = ref(false)
const activeDrawerTab = ref<'resumen' | 'envio' | 'historial'>('resumen')
const selectedOrder = ref<AdminOrderDetail | null>(null)
const copiedLink = ref(false)
const copiedAddress = ref(false)
const copiedKey = ref<string | null>(null)

const isUpdatingStatus = ref(false)
const isCreatingShipment = ref(false)
const isSavingNotes = ref(false)
const updatingShipmentId = ref<number | null>(null)
const uploadingLabelId = ref<number | null>(null)
const showAdditionalShipmentForm = ref(false)
const selectedCarrierPreset = ref('dhl')

const statusForm = reactive({
  status: 'payment_confirmed',
  comment: '',
  is_visible_to_customer: true,
})

const shipmentForm = reactive({
  provider_type: 'manual_external_platform',
  carrier_name: 'DHL Express',
  tracking_number: '',
  tracking_url: '',
  actual_label_cost_mxn: '' as string | number,
  record_expense: true,
  mark_as_shipped: true,
})

const internalNotes = ref('')

const statusFilterTabs = [
  { value: '', label: 'Todos' },
  { value: 'pending_payment', label: 'Pendiente de Pago' },
  { value: 'payment_confirmed', label: 'Pago Confirmado' },
  { value: 'in_roasting_grind', label: 'En Preparación' },
  { value: 'shipped', label: 'Enviado' },
  { value: 'delivered', label: 'Entregado' },
  { value: 'cancelled', label: 'Cancelado' },
]

const orderStatusOptions = computed(() => {
  const base = [
    { value: 'pending_payment', label: 'Pendiente de Pago' },
    { value: 'payment_confirmed', label: 'Pago Confirmado' },
    { value: 'in_roasting_grind', label: 'En Preparación' },
    { value: 'shipped', label: 'Enviado' },
    { value: 'delivered', label: 'Entregado' },
    { value: 'cancelled', label: 'Cancelado' },
    { value: 'refunded', label: 'Reembolsado' },
  ]
  if (selectedOrder.value?.status === 'ready_for_pickup') {
    base.splice(3, 0, { value: 'ready_for_pickup', label: 'Listo para Envío (legado)' })
  }
  return base
})

let ordersFetchSeq = 0
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null
let skipNextSearchWatch = false

async function fetchOrders(page = 1) {
  const reqId = ++ordersFetchSeq
  isLoadingList.value = true
  listError.value = null
  currentPage.value = page

  try {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('per_page', '15')

    if (selectedStatus.value) params.set('status', selectedStatus.value)
    if (selectedPaymentMethod.value) params.set('payment_method_type', selectedPaymentMethod.value)
    if (searchQuery.value.trim()) params.set('search', searchQuery.value.trim())

    const res = await api.get<AdminOrdersResponse>(`/admin/orders?${params.toString()}`)
    if (reqId !== ordersFetchSeq) return
    orders.value = res.orders
    meta.value = res.meta
    summary.value = res.summary
  } catch (err: any) {
    if (reqId !== ordersFetchSeq) return
    listError.value = err?.data?.message || 'No se pudieron cargar los pedidos.'
  } finally {
    if (reqId === ordersFetchSeq) {
      isLoadingList.value = false
    }
  }
}

watch(searchQuery, () => {
  if (skipNextSearchWatch) {
    skipNextSearchWatch = false
    return
  }
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  searchDebounceTimer = setTimeout(() => {
    void fetchOrders(1)
  }, 280)
})

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
})

function selectStatusTab(statusValue: string) {
  selectedStatus.value = statusValue
  void fetchOrders(1)
}

function applyFilters() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  void fetchOrders(1)
}

function clearSearch() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  skipNextSearchWatch = true
  searchQuery.value = ''
  void fetchOrders(1)
}

async function openOrderDetail(orderId: number, initialTab: 'resumen' | 'envio' | 'historial' = 'resumen') {
  isDrawerOpen.value = true
  activeDrawerTab.value = initialTab
  showAdditionalShipmentForm.value = false
  isLoadingDetail.value = true
  drawerSuccess.value = null
  drawerError.value = null

  try {
    const res = await api.get<{ order: AdminOrderDetail }>(`/admin/orders/${orderId}`)
    syncSelectedOrder(res.order)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo cargar el detalle del pedido.'
  } finally {
    isLoadingDetail.value = false
  }
}

function syncSelectedOrder(order: AdminOrderDetail) {
  selectedOrder.value = order
  statusForm.status = order.status
  statusForm.comment = ''
  statusForm.is_visible_to_customer = true
  internalNotes.value = order.internal_admin_notes || ''
}

function closeDrawer() {
  isDrawerOpen.value = false
  selectedOrder.value = null
  showAdditionalShipmentForm.value = false
  drawerSuccess.value = null
  drawerError.value = null
}

function isOrderAwaitingShipment(status: string): boolean {
  return ['payment_confirmed', 'in_roasting_grind', 'ready_for_pickup'].includes(status)
}

function selectCarrierPreset(presetKey: string) {
  selectedCarrierPreset.value = presetKey
  const preset = SHIPPING_CARRIER_PRESETS.find((p) => p.key === presetKey)
  if (!preset) return

  shipmentForm.provider_type = preset.providerType
  if (presetKey !== 'custom') {
    shipmentForm.carrier_name = preset.carrierName
  } else {
    shipmentForm.carrier_name = ''
  }

  if (presetKey === 'local' && selectedOrder.value && !shipmentForm.tracking_number.trim()) {
    shipmentForm.tracking_number = `LOCAL-${selectedOrder.value.order_number}`
  }

  shipmentForm.tracking_url = buildCarrierTrackingUrl(presetKey, shipmentForm.tracking_number)
}

function onTrackingNumberInput() {
  if (selectedCarrierPreset.value === 'custom' || selectedCarrierPreset.value === 'local') return
  shipmentForm.tracking_url = buildCarrierTrackingUrl(
    selectedCarrierPreset.value,
    shipmentForm.tracking_number
  )
}

async function quickConfirmPayment() {
  if (!selectedOrder.value) return
  statusForm.status = 'payment_confirmed'
  statusForm.comment = 'Pago SPEI confirmado desde revisión de comprobante.'
  statusForm.is_visible_to_customer = true
  await submitStatusUpdate()
}

async function submitStatusUpdate() {
  if (!selectedOrder.value) return
  drawerSuccess.value = null
  drawerError.value = null
  isUpdatingStatus.value = true

  try {
    const res = await api.patch<{ message: string; order: AdminOrderDetail }>(
      `/admin/orders/${selectedOrder.value.id}/status`,
      {
        status: statusForm.status,
        comment: statusForm.comment || null,
        is_visible_to_customer: statusForm.is_visible_to_customer,
      }
    )

    syncSelectedOrder(res.order)
    drawerSuccess.value = res.message
    await fetchOrders(currentPage.value)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo actualizar el estado del pedido.'
  } finally {
    isUpdatingStatus.value = false
  }
}

async function submitManualShipment() {
  if (!selectedOrder.value) return
  drawerSuccess.value = null
  drawerError.value = null
  isCreatingShipment.value = true

  try {
    const costVal = shipmentForm.actual_label_cost_mxn !== '' && shipmentForm.actual_label_cost_mxn !== null
      ? Number(shipmentForm.actual_label_cost_mxn)
      : null

    const res = await api.post<{ message: string; order: AdminOrderDetail }>(
      `/admin/orders/${selectedOrder.value.id}/manual-shipment`,
      {
        provider_type: shipmentForm.provider_type,
        carrier_name: shipmentForm.carrier_name,
        tracking_number: shipmentForm.tracking_number,
        tracking_url: shipmentForm.tracking_url || null,
        actual_label_cost_mxn: costVal !== null && Number.isFinite(costVal) ? costVal : null,
        record_expense: Boolean(costVal && costVal > 0 && shipmentForm.record_expense),
        mark_as_shipped: shipmentForm.mark_as_shipped,
      }
    )

    syncSelectedOrder(res.order)
    shipmentForm.tracking_number = ''
    shipmentForm.tracking_url = ''
    shipmentForm.actual_label_cost_mxn = ''
    shipmentForm.record_expense = true
    showAdditionalShipmentForm.value = false
    drawerSuccess.value = res.message
    await fetchOrders(currentPage.value)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo registrar la guía de envío.'
  } finally {
    isCreatingShipment.value = false
  }
}

async function markShipmentDelivered(shipmentId: number) {
  if (!selectedOrder.value) return
  drawerSuccess.value = null
  drawerError.value = null
  updatingShipmentId.value = shipmentId

  try {
    await api.patch<{ message: string; shipment: AdminOrderShipment }>(
      `/admin/shipments/${shipmentId}`,
      {
        status: 'delivered',
        sync_order_status: true,
      }
    )
    const detail = await api.get<{ order: AdminOrderDetail }>(`/admin/orders/${selectedOrder.value.id}`)
    syncSelectedOrder(detail.order)
    drawerSuccess.value = 'Envío y pedido marcados como entregados.'
    await fetchOrders(currentPage.value)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo marcar el envío como entregado.'
  } finally {
    updatingShipmentId.value = null
  }
}

async function onDrawerLabelFileSelected(event: Event, shipmentId: number) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || !selectedOrder.value) return

  drawerSuccess.value = null
  drawerError.value = null
  uploadingLabelId.value = shipmentId

  try {
    const res = await uploadFile<{ message: string; label_attachment: ShipmentLabelAttachment }>(
      `/admin/shipments/${shipmentId}/label`,
      file,
      'label'
    )
    const target = selectedOrder.value.shipments.find((s) => s.id === shipmentId)
    if (target) {
      target.label_attachment = res.label_attachment
    }
    drawerSuccess.value = res.message
  } catch (err: any) {
    drawerError.value = err?.data?.errors?.label?.[0] || err?.data?.message || 'No se pudo subir la etiqueta.'
  } finally {
    uploadingLabelId.value = null
  }
}

async function deleteShipmentLabel(shipmentId: number) {
  if (!selectedOrder.value) return
  const confirmed = await confirmAction({
    title: 'Eliminar etiqueta',
    message: '¿Seguro que deseas eliminar el archivo de etiqueta adjunto?',
    confirmText: 'Eliminar',
    variant: 'danger',
  })
  if (!confirmed) return

  drawerSuccess.value = null
  drawerError.value = null

  try {
    const res = await api.delete<{ message: string }>(`/admin/shipments/${shipmentId}/label`)
    const target = selectedOrder.value.shipments.find((s) => s.id === shipmentId)
    if (target) {
      target.label_attachment = null
    }
    drawerSuccess.value = res.message
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo eliminar la etiqueta.'
  }
}

function copyOrderAddress(order: AdminOrderDetail) {
  if (typeof window === 'undefined') return
  const text = formatAddressForClipboard(order.shipping_address, order.customer, order.order_number)
  navigator.clipboard?.writeText(text)
  copiedAddress.value = true
  setTimeout(() => {
    copiedAddress.value = false
  }, 2000)
}

function copyText(value: string, key: string) {
  if (typeof window === 'undefined') return
  navigator.clipboard?.writeText(value)
  copiedKey.value = key
  setTimeout(() => {
    if (copiedKey.value === key) copiedKey.value = null
  }, 2000)
}

function formatWeightKg(grams?: number): string {
  const g = Number(grams || 0)
  if (g <= 0) return '—'
  return `${(g / 1000).toFixed(2)} kg`
}

async function submitInternalNotes() {
  if (!selectedOrder.value) return
  drawerSuccess.value = null
  drawerError.value = null
  isSavingNotes.value = true

  try {
    const res = await api.patch<{ message: string; internal_admin_notes: string | null }>(
      `/admin/orders/${selectedOrder.value.id}/notes`,
      { internal_admin_notes: internalNotes.value }
    )
    selectedOrder.value.internal_admin_notes = res.internal_admin_notes
    drawerSuccess.value = res.message
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo guardar la nota interna.'
  } finally {
    isSavingNotes.value = false
  }
}

async function deletePaymentReceipt(receiptId: number, filename: string | null) {
  if (!selectedOrder.value) return
  const confirmed = await confirmAction({
    title: 'Eliminar comprobante',
    message: `¿Seguro que deseas eliminar "${filename || 'este comprobante'}"?`,
    confirmText: 'Eliminar comprobante',
    variant: 'danger',
  })
  if (!confirmed) return

  drawerSuccess.value = null
  drawerError.value = null

  try {
    const res = await api.delete<{ message: string }>(
      `/admin/orders/${selectedOrder.value.id}/payment-receipts/${receiptId}`
    )
    selectedOrder.value.payment_receipts = (selectedOrder.value.payment_receipts || []).filter(
      (r) => r.id !== receiptId
    )
    drawerSuccess.value = res.message
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo eliminar el comprobante.'
  }
}

function copyPublicTrackingLink(token: string) {
  if (typeof window === 'undefined') return
  const url = `${window.location.origin}/pedido/${token}`
  navigator.clipboard?.writeText(url)
  copiedLink.value = true
  setTimeout(() => {
    copiedLink.value = false
  }, 2000)
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function formatPaymentMethod(methodType: string): string {
  if (methodType === 'card') return 'Tarjeta'
  if (methodType === 'spei_transfer') return 'Transferencia SPEI'
  if (methodType === 'cash_voucher') return 'Efectivo'
  return methodType
}

function formatPaymentStatus(status: string): string {
  switch (status) {
    case 'succeeded':
      return 'Pagado'
    case 'pending':
    case 'requires_customer_action':
    case 'processing':
      return 'Pendiente'
    case 'failed':
      return 'Rechazado'
    case 'cancelled':
      return 'Cancelado'
    default:
      return status
  }
}

function paymentBadgeClasses(status: string): string {
  if (status === 'succeeded') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
  }
  if (status === 'failed' || status === 'cancelled') {
    return 'bg-error-container/30 text-error border-error/40'
  }
  return 'bg-surface-container-highest text-silver border-outline-variant/30'
}

function orderStatusClasses(status: string): string {
  switch (status) {
    case 'delivered':
    case 'payment_confirmed':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    case 'in_roasting_grind':
    case 'ready_for_pickup':
    case 'shipped':
      return 'bg-primary/15 text-primary border-primary/40'
    case 'cancelled':
    case 'refunded':
      return 'bg-error-container/35 text-error border-error/40'
    default:
      return 'bg-surface-container-highest text-silver border-outline-variant/35'
  }
}

onMounted(() => {
  void fetchOrders(1)
})
</script>
