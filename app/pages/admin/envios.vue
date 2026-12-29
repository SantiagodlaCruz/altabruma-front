<template>
  <div class="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-8 space-y-6">
    <!-- 1. Cabecera y KPIs Logísticos -->
    <section class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block mb-1">
            Operación &middot; Logística
          </span>
          <h1 class="font-jakarta text-2xl sm:text-3xl font-semibold tracking-tight text-on-surface">
            Centro de Envíos
          </h1>
          <p class="text-xs sm:text-sm text-silver-muted mt-1">
            Prepara paquetes, copia datos de destino, registra guías y adjunta etiquetas en un solo lugar.
          </p>
        </div>

        <button
          type="button"
          :disabled="isLoading"
          class="theme-btn-secondary px-5 py-2.5 text-xs shrink-0"
          @click="fetchQueue(currentPage)"
        >
          <span class="material-symbols-outlined text-base" :class="isLoading ? 'animate-spin' : ''">
            refresh
          </span>
          <span>{{ isLoading ? 'Actualizando...' : 'Actualizar' }}</span>
        </button>
      </div>

      <!-- 4 KPIs -->
      <div v-if="summary" class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="theme-card p-5 space-y-1.5 border-primary/30">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-primary block">
            Por Despachar
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-primary block">
            {{ summary.to_dispatch_count }}
          </span>
          <p class="text-[11px] text-silver-muted">
            {{ summary.payment_confirmed_count }} confirmados &middot; {{ summary.in_prep_count }} en preparación
          </p>
        </div>

        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            En Tránsito
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.in_transit_count }}
          </span>
          <p class="text-[11px] text-silver-muted">
            {{ summary.issues_count > 0 ? `${summary.issues_count} con incidencia` : 'Sin incidencias activas' }}
          </p>
        </div>

        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Entregados (Mes)
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-emerald-300 block">
            {{ summary.delivered_this_month_count }}
          </span>
          <p class="text-[11px] text-silver-muted">
            {{ summary.delivered_total_count }} entregados en total
          </p>
        </div>

        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Costo de Guías (Mes)
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ formatMxn(summary.shipping_cost_month_mxn) }}
          </span>
          <p v-if="summary.issues_count > 0" class="text-[11px] text-error font-medium">
            {{ summary.issues_count }} envío(s) requieren atención
          </p>
          <p v-else class="text-[11px] text-silver-muted">
            Suma de costos reales registrados
          </p>
        </div>
      </div>
    </section>

    <!-- 2. Etapas, Buscador Reactivo y Filtro de Paquetería -->
    <section class="theme-card p-4 sm:p-5 space-y-4">
      <div class="flex flex-wrap gap-2">
        <button
          v-for="tab in stageTabs"
          :key="tab.value"
          type="button"
          class="inline-flex items-center gap-2 px-3.5 py-2 rounded-full border font-label-caps text-[11px] uppercase tracking-wider transition-colors"
          :class="stageTabClasses(tab.value)"
          @click="selectStage(tab.value)"
        >
          <span>{{ tab.label }}</span>
          <span
            v-if="tab.count !== null"
            class="px-1.5 py-0.5 rounded-full text-[9.5px] font-numeric"
            :class="
              selectedStage === tab.value
                ? 'bg-black/20 text-inherit font-semibold'
                : tab.value === 'issues' && tab.count > 0
                  ? 'bg-error-container/60 text-error font-semibold'
                  : 'bg-surface-container-highest text-silver'
            "
          >
            {{ tab.count }}
          </span>
        </button>
      </div>

      <div class="flex flex-col md:flex-row gap-3 items-stretch md:items-center">
        <form class="flex-1" @submit.prevent="applySearchNow">
          <div class="relative">
            <span
              class="material-symbols-outlined text-base text-outline absolute left-3.5 top-1/2 -translate-y-1/2"
              :class="isLoading ? 'animate-spin text-primary' : ''"
            >
              {{ isLoading ? 'progress_activity' : 'search' }}
            </span>
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Buscar por folio, guía, cliente, ciudad o CP..."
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

        <div class="flex items-center gap-2 shrink-0">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline">
            Paquetería:
          </span>
          <select
            v-model="selectedCarrier"
            class="theme-input text-sm py-2.5 min-w-[180px]"
            @change="fetchQueue(1)"
          >
            <option value="">Todas</option>
            <option value="dhl">DHL Express</option>
            <option value="estafeta">Estafeta</option>
            <option value="fedex">FedEx</option>
            <option value="jt">J&T Express</option>
            <option value="paquetexpress">Paquetexpress</option>
            <option value="99minutos">99Minutos</option>
            <option value="correos">Correos de México</option>
            <option value="local_own_delivery">Entrega Local</option>
          </select>
        </div>
      </div>
    </section>

    <!-- Error global -->
    <div
      v-if="listError"
      class="rounded-lg p-4 bg-error-container/30 border border-error/40 text-error text-xs flex items-center gap-2.5"
    >
      <span class="material-symbols-outlined text-base">error</span>
      <span>{{ listError }}</span>
    </div>

    <!-- 3. Split-View: Cola Operativa + Mesa de Despacho -->
    <section class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <!-- Columna Izquierda: Cola de Paquetes -->
      <div class="lg:col-span-7 space-y-3">
        <div
          v-if="isLoading && queue.length === 0"
          class="theme-card p-12 text-center text-sm text-silver-muted"
        >
          Cargando cola de envíos...
        </div>

        <div
          v-else-if="queue.length === 0"
          class="theme-card p-12 text-center space-y-2"
        >
          <span class="material-symbols-outlined text-4xl text-outline">inventory</span>
          <p class="text-sm text-on-surface font-medium">
            No hay paquetes en esta etapa.
          </p>
          <p class="text-xs text-silver-muted">
            {{ selectedStage === 'to_dispatch' ? 'Todos los pedidos confirmados ya fueron despachados.' : 'Prueba otra pestaña o limpia el buscador.' }}
          </p>
        </div>

        <div
          v-else
          class="space-y-2.5 transition-opacity duration-150"
          :class="isLoading ? 'opacity-60 pointer-events-none' : ''"
        >
          <button
            v-for="item in queue"
            :key="item.order_id"
            type="button"
            class="w-full text-left theme-card p-4 sm:p-5 transition-all cursor-pointer block"
            :class="
              selectedItem?.order_id === item.order_id
                ? 'border-primary bg-surface-container-high/55 ring-1 ring-primary/35'
                : 'hover:border-outline/60 hover:bg-surface-container-high/30'
            "
            @click="selectQueueItem(item)"
          >
            <div class="flex flex-wrap items-start justify-between gap-3">
              <div class="space-y-1 min-w-0">
                <div class="flex flex-wrap items-center gap-2">
                  <span class="font-numeric font-semibold text-base text-on-surface">
                    {{ item.order_number }}
                  </span>
                  <span
                    class="px-2 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                    :class="orderStatusClasses(item.status)"
                  >
                    {{ item.status_label }}
                  </span>
                  <span
                    v-if="item.latest_shipment && isIssueShipmentStatus(item.latest_shipment.status)"
                    class="px-2 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold bg-error-container/35 text-error border-error/45"
                  >
                    {{ item.latest_shipment.status_label }}
                  </span>
                </div>

                <p class="text-sm text-on-surface font-medium truncate">
                  {{ item.shipping_address.recipient_name || item.customer.name || 'Sin destinatario' }}
                </p>
                <p class="text-xs text-silver-muted">
                  {{ formatCityLine(item.shipping_address) }}
                </p>
              </div>

              <div class="text-right shrink-0 space-y-1">
                <p class="font-numeric text-sm font-semibold text-primary">
                  {{ item.packing.total_weight_kg.toFixed(2) }} kg
                </p>
                <p class="text-[11px] text-silver-muted">
                  {{ item.packing.items_count }} {{ item.packing.items_count === 1 ? 'artículo' : 'artículos' }}
                </p>
                <p class="text-[10.5px] text-outline font-numeric">
                  {{ item.paid_at ? formatShortDate(item.paid_at) : item.created_at ? formatShortDate(item.created_at) : '—' }}
                </p>
              </div>
            </div>

            <div
              class="mt-3 pt-3 border-t border-outline-variant/15 flex flex-wrap items-center justify-between gap-2 text-[11px]"
            >
              <div class="flex flex-wrap items-center gap-2 text-silver-muted min-w-0">
                <template v-if="item.latest_shipment">
                  <span class="material-symbols-outlined text-sm text-primary">local_shipping</span>
                  <span class="text-on-surface font-medium">{{ item.latest_shipment.carrier_name }}</span>
                  <code class="text-primary font-numeric">{{ item.latest_shipment.tracking_number }}</code>
                  <span
                    v-if="item.latest_shipment.label_attachment"
                    class="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-300 text-[9.5px] font-label-caps uppercase"
                  >
                    <span class="material-symbols-outlined text-[11px]">attach_file</span>
                    Etiqueta
                  </span>
                </template>
                <template v-else>
                  <span class="material-symbols-outlined text-sm text-outline">schedule</span>
                  <span>Sin guía registrada</span>
                </template>
              </div>

              <span class="text-primary text-[11px] font-medium shrink-0 inline-flex items-center gap-0.5">
                <span>{{ selectedItem?.order_id === item.order_id ? 'En mesa' : 'Abrir' }}</span>
                <span class="material-symbols-outlined text-sm">chevron_right</span>
              </span>
            </div>
          </button>

          <!-- Paginación -->
          <div
            v-if="meta && meta.last_page > 1"
            class="theme-card px-4 py-3 flex items-center justify-between text-xs"
          >
            <span class="text-silver-muted">
              Página <strong class="text-on-surface">{{ meta.current_page }}</strong> de
              <strong class="text-on-surface">{{ meta.last_page }}</strong>
            </span>
            <div class="flex items-center gap-2">
              <button
                type="button"
                :disabled="meta.current_page <= 1 || isLoading"
                class="theme-btn-secondary px-3 py-1.5 text-[11px] disabled:opacity-40"
                @click="fetchQueue(meta.current_page - 1)"
              >
                Anterior
              </button>
              <button
                type="button"
                :disabled="meta.current_page >= meta.last_page || isLoading"
                class="theme-btn-secondary px-3 py-1.5 text-[11px] disabled:opacity-40"
                @click="fetchQueue(meta.current_page + 1)"
              >
                Siguiente
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Columna Derecha: Mesa de Despacho -->
      <aside
        ref="dispatchPanelRef"
        class="lg:col-span-5 lg:sticky lg:top-6 space-y-4"
      >
        <div
          v-if="!selectedItem"
          class="theme-card p-10 text-center space-y-3"
        >
          <span class="material-symbols-outlined text-4xl text-outline">local_shipping</span>
          <p class="text-sm font-medium text-on-surface">Mesa de Despacho</p>
          <p class="text-xs text-silver-muted max-w-xs mx-auto">
            Selecciona un paquete de la lista para ver qué empacar, copiar la dirección y registrar la guía de envío.
          </p>
        </div>

        <template v-else>
          <!-- Encabezado de Mesa -->
          <div class="theme-card p-5 space-y-4 border-primary/30">
            <div class="flex items-start justify-between gap-3">
              <div class="space-y-1 min-w-0">
                <span class="font-label-caps text-[10px] uppercase tracking-[0.16em] text-primary block">
                  Mesa de Despacho
                </span>
                <h2 class="font-numeric text-2xl font-semibold text-on-surface truncate">
                  {{ selectedItem.order_number }}
                </h2>
                <span
                  class="inline-flex px-2.5 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                  :class="orderStatusClasses(selectedItem.status)"
                >
                  {{ selectedItem.status_label }}
                </span>
              </div>

              <div class="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-outline-variant/30 text-silver hover:text-primary hover:border-primary/40"
                  title="Copiar link de seguimiento público"
                  @click="copyPublicLink(selectedItem.public_tracking_token)"
                >
                  <span class="material-symbols-outlined text-base">
                    {{ copiedKey === 'track-link' ? 'check' : 'link' }}
                  </span>
                </button>
                <a
                  :href="`/pedido/${selectedItem.public_tracking_token}`"
                  target="_blank"
                  rel="noopener noreferrer"
                  class="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-outline-variant/30 text-silver hover:text-primary hover:border-primary/40"
                  title="Abrir vista del cliente"
                >
                  <span class="material-symbols-outlined text-base">open_in_new</span>
                </a>
              </div>
            </div>

            <!-- Feedback inline -->
            <div
              v-if="panelSuccess"
              class="rounded-lg p-3 bg-primary/15 border border-primary/40 text-primary text-xs flex items-center gap-2"
            >
              <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
              <span>{{ panelSuccess }}</span>
            </div>

            <div
              v-if="panelError"
              class="rounded-lg p-3 bg-error-container/30 border border-error/45 text-error text-xs flex items-center gap-2"
            >
              <span class="material-symbols-outlined text-base shrink-0">error</span>
              <span>{{ panelError }}</span>
            </div>

            <!-- Bloque 1: ¿Qué empacar? -->
            <div class="pt-4 border-t border-outline-variant/20 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline inline-flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-sm text-primary">package_2</span>
                  <span>1. Empaque</span>
                </span>
                <span class="font-numeric text-xs font-semibold text-primary">
                  {{ selectedItem.packing.total_weight_kg.toFixed(2) }} kg total
                </span>
              </div>

              <div class="space-y-2">
                <div
                  v-for="line in selectedItem.packing.items"
                  :key="line.id"
                  class="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/20 flex items-start justify-between gap-3"
                >
                  <div class="space-y-1 min-w-0">
                    <p class="text-xs font-semibold text-on-surface">
                      <span class="font-numeric text-primary mr-1">{{ line.quantity }}&times;</span>
                      {{ line.product_name }}
                    </p>
                    <div class="flex flex-wrap items-center gap-1.5">
                      <span v-if="line.variant_label" class="text-[11px] text-silver-muted">
                        {{ line.variant_label }}
                      </span>
                      <span
                        v-if="line.grind_type"
                        class="px-2 py-0.5 rounded bg-primary/15 text-primary border border-primary/30 text-[10px] font-medium"
                      >
                        {{ line.grind_type }}
                      </span>
                      <span
                        v-if="line.batch_code"
                        class="px-2 py-0.5 rounded bg-surface-container-highest text-silver text-[9.5px] font-numeric"
                      >
                        Lote {{ line.batch_code }}
                      </span>
                    </div>
                  </div>
                  <span v-if="line.weight_grams" class="text-[11px] font-numeric text-outline shrink-0">
                    {{ ((line.weight_grams * line.quantity) / 1000).toFixed(2) }} kg
                  </span>
                </div>
              </div>

              <p
                v-if="selectedItem.customer_notes"
                class="p-2.5 rounded-lg bg-primary/10 border border-primary/25 text-xs text-primary italic"
              >
                Nota cliente: "{{ selectedItem.customer_notes }}"
              </p>

              <!-- Selector interactivo de etapa de preparación (permite avanzar o revertir en 1 clic) -->
              <div
                v-if="['payment_confirmed', 'in_roasting_grind', 'ready_for_pickup'].includes(selectedItem.status)"
                class="space-y-2 pt-1"
              >
                <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                  Etapa de preparación
                </span>
                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="stage in prepStageOptions"
                    :key="stage.value"
                    type="button"
                    :disabled="isUpdatingPrep || selectedItem.status === stage.value"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] transition-colors disabled:cursor-default"
                    :class="
                      selectedItem.status === stage.value
                        ? stage.value === 'payment_confirmed'
                          ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/45 font-semibold'
                          : 'bg-primary/15 text-primary border-primary/45 font-semibold'
                        : 'bg-surface-container-lowest text-silver-muted border-outline-variant/30 hover:border-outline hover:text-on-surface cursor-pointer disabled:opacity-50'
                    "
                    @click="updateOrderPrepStatus(stage.value)"
                  >
                    <span class="material-symbols-outlined text-sm">{{ stage.icon }}</span>
                    <span>{{ stage.label }}</span>
                  </button>
                </div>
              </div>
            </div>

            <!-- Bloque 2: ¿A dónde enviar? -->
            <div class="pt-4 border-t border-outline-variant/20 space-y-2.5">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline inline-flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-sm text-primary">location_on</span>
                  <span>2. Destino</span>
                </span>
                <button
                  type="button"
                  class="theme-btn-secondary px-3 py-1 text-[10.5px]"
                  @click="copyDestinationAddress"
                >
                  <span class="material-symbols-outlined text-xs text-primary">
                    {{ copiedKey === 'address' ? 'check' : 'content_copy' }}
                  </span>
                  <span>{{ copiedKey === 'address' ? 'Copiado' : 'Copiar datos' }}</span>
                </button>
              </div>

              <div class="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20 text-xs space-y-1">
                <p class="font-semibold text-on-surface">
                  {{ selectedItem.shipping_address.recipient_name || selectedItem.customer.name || '—' }}
                </p>
                <p class="text-silver-muted">
                  Tel: {{ selectedItem.shipping_address.recipient_phone || selectedItem.customer.phone || '—' }}
                </p>
                <p class="text-silver leading-relaxed">
                  {{ selectedItem.shipping_address.street }} {{ selectedItem.shipping_address.ext_number }}
                  <span v-if="selectedItem.shipping_address.int_number">
                    , Int. {{ selectedItem.shipping_address.int_number }}
                  </span>
                  <br />
                  Col. {{ selectedItem.shipping_address.neighborhood }}, CP {{ selectedItem.shipping_address.postal_code }}
                  <br />
                  {{ selectedItem.shipping_address.city }}, {{ selectedItem.shipping_address.state_name }}
                </p>
                <p
                  v-if="selectedItem.shipping_address.delivery_references"
                  class="text-[11px] text-silver-muted pt-1"
                >
                  Ref: {{ selectedItem.shipping_address.delivery_references }}
                </p>
              </div>
            </div>

            <!-- Bloque 3: Guía, Etiqueta R2 y Seguimiento -->
            <div class="pt-4 border-t border-outline-variant/20 space-y-3">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline inline-flex items-center gap-1.5">
                  <span class="material-symbols-outlined text-sm text-primary">local_shipping</span>
                  <span>3. Guía y Etiqueta</span>
                </span>
                <span class="text-[11px] text-silver-muted font-numeric">
                  Cobrado: {{ selectedItem.packing.shipping_charged_mxn === 0 ? 'Gratis' : formatMxn(selectedItem.packing.shipping_charged_mxn) }}
                </span>
              </div>

              <!-- Guía activa (si ya tiene) -->
              <div v-if="selectedItem.latest_shipment && !showNewShipmentForm" class="space-y-3">
                <div class="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/25 space-y-3">
                  <div class="flex items-start justify-between gap-2">
                    <div class="space-y-1 min-w-0">
                      <p class="font-semibold text-on-surface text-sm">
                        {{ selectedItem.latest_shipment.carrier_name }}
                      </p>
                      <div class="flex items-center gap-2">
                        <code class="text-primary font-numeric text-xs">
                          {{ selectedItem.latest_shipment.tracking_number }}
                        </code>
                        <button
                          v-if="selectedItem.latest_shipment.tracking_number"
                          type="button"
                          class="text-outline hover:text-primary"
                          title="Copiar guía"
                          @click="copyValue(selectedItem.latest_shipment.tracking_number, 'tracking')"
                        >
                          <span class="material-symbols-outlined text-sm">
                            {{ copiedKey === 'tracking' ? 'check' : 'content_copy' }}
                          </span>
                        </button>
                      </div>
                    </div>

                    <a
                      v-if="selectedItem.latest_shipment.tracking_url"
                      :href="selectedItem.latest_shipment.tracking_url"
                      target="_blank"
                      rel="noopener noreferrer"
                      class="theme-btn-secondary px-2.5 py-1.5 text-[10.5px] shrink-0"
                    >
                      <span>Rastrear</span>
                      <span class="material-symbols-outlined text-xs">open_in_new</span>
                    </a>
                  </div>

                  <!-- Comparativa Envío Cobrado vs Costo Real -->
                  <div class="grid grid-cols-3 gap-2 pt-2 border-t border-outline-variant/15 text-[11px]">
                    <div>
                      <span class="text-outline block text-[10px]">Paquetes</span>
                      <strong class="font-numeric text-on-surface">
                        {{ selectedItem.latest_shipment.packages_count || 1 }}
                      </strong>
                    </div>
                    <div>
                      <span class="text-outline block text-[10px]">Costo guía</span>
                      <strong class="font-numeric text-on-surface">
                        {{
                          selectedItem.latest_shipment.actual_label_cost_mxn !== null &&
                          selectedItem.latest_shipment.actual_label_cost_mxn !== undefined
                            ? formatMxn(selectedItem.latest_shipment.actual_label_cost_mxn)
                            : '—'
                        }}
                      </strong>
                    </div>
                    <div>
                      <span class="text-outline block text-[10px]">Diferencia</span>
                      <strong
                        class="font-numeric"
                        :class="shippingMarginClass(selectedItem)"
                      >
                        {{ formatShippingMargin(selectedItem) }}
                      </strong>
                    </div>
                  </div>

                  <!-- Estado Logístico + Confirmar Entrega -->
                  <div class="space-y-2 pt-2 border-t border-outline-variant/15">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Estado del Envío
                    </label>
                    <div class="flex gap-2">
                      <select
                        v-model="activeShipmentStatus"
                        class="theme-input text-xs flex-1"
                        :disabled="isUpdatingShipment"
                      >
                        <option
                          v-for="opt in SHIPMENT_STATUS_OPTIONS"
                          :key="opt.value"
                          :value="opt.value"
                        >
                          {{ opt.label }}
                        </option>
                      </select>
                      <button
                        type="button"
                        :disabled="isUpdatingShipment || activeShipmentStatus === selectedItem.latest_shipment.status"
                        class="theme-btn-secondary px-3.5 py-2 text-[11px] shrink-0 disabled:opacity-40"
                        @click="updateShipmentStatus(selectedItem.latest_shipment.id, activeShipmentStatus)"
                      >
                        Guardar
                      </button>
                    </div>

                    <button
                      v-if="selectedItem.latest_shipment.status !== 'delivered'"
                      type="button"
                      :disabled="isUpdatingShipment"
                      class="w-full theme-btn-primary py-2.5 text-xs mt-1"
                      @click="updateShipmentStatus(selectedItem.latest_shipment.id, 'delivered')"
                    >
                      <span class="material-symbols-outlined text-base">check_circle</span>
                      <span>{{ isUpdatingShipment ? 'Guardando...' : 'Confirmar Entrega' }}</span>
                    </button>
                  </div>

                  <!-- Etiqueta PDF/Imagen en R2 -->
                  <div class="pt-3 border-t border-outline-variant/15 space-y-2">
                    <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Etiqueta / Archivo de Guía (PDF o Imagen)
                    </span>

                    <div
                      v-if="selectedItem.latest_shipment.label_attachment"
                      class="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant/20"
                    >
                      <div class="flex items-center gap-2 min-w-0">
                        <span class="material-symbols-outlined text-base text-primary shrink-0">picture_as_pdf</span>
                        <span class="text-xs text-on-surface truncate">
                          {{ selectedItem.latest_shipment.label_attachment.original_filename || 'Etiqueta guardada' }}
                        </span>
                      </div>
                      <div class="flex items-center gap-1.5 shrink-0">
                        <a
                          :href="selectedItem.latest_shipment.label_attachment.url"
                          target="_blank"
                          rel="noopener noreferrer"
                          class="theme-btn-secondary px-2.5 py-1 text-[10px]"
                        >
                          <span>Ver / Imprimir</span>
                          <span class="material-symbols-outlined text-xs">open_in_new</span>
                        </a>
                        <button
                          type="button"
                          class="inline-flex items-center justify-center w-7 h-7 rounded-lg text-outline hover:text-error hover:bg-error-container/25"
                          title="Eliminar etiqueta"
                          @click="deleteShipmentLabel(selectedItem.latest_shipment.id)"
                        >
                          <span class="material-symbols-outlined text-sm">delete</span>
                        </button>
                      </div>
                    </div>

                    <label class="theme-btn-secondary w-full py-2 text-[11px] cursor-pointer justify-center">
                      <span class="material-symbols-outlined text-sm text-primary">upload_file</span>
                      <span>
                        {{
                          isUploadingLabel
                            ? 'Subiendo etiqueta...'
                            : selectedItem.latest_shipment.label_attachment
                              ? 'Reemplazar etiqueta'
                              : 'Subir etiqueta PDF o foto (máx. 5 MB)'
                        }}
                      </span>
                      <input
                        type="file"
                        class="hidden"
                        accept=".pdf,image/jpeg,image/png,image/webp"
                        :disabled="isUploadingLabel"
                        @change="onLabelFileSelected($event, selectedItem.latest_shipment.id)"
                      />
                    </label>
                  </div>
                </div>

                <button
                  type="button"
                  class="text-xs text-silver-muted hover:text-primary inline-flex items-center gap-1"
                  @click="showNewShipmentForm = true"
                >
                  <span class="material-symbols-outlined text-sm">add</span>
                  <span>Registrar guía adicional</span>
                </button>
              </div>

              <!-- Formulario de Despacho -->
              <form
                v-else
                class="space-y-3.5"
                @submit.prevent="submitDispatch"
              >
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[11px] text-silver-muted">Selecciona la paquetería:</span>
                  <button
                    v-if="selectedItem.latest_shipment"
                    type="button"
                    class="text-[11px] text-outline hover:text-on-surface"
                    @click="showNewShipmentForm = false"
                  >
                    Cancelar
                  </button>
                </div>

                <div class="flex flex-wrap gap-1.5">
                  <button
                    v-for="preset in SHIPPING_CARRIER_PRESETS"
                    :key="preset.key"
                    type="button"
                    class="px-2.5 py-1.5 rounded-full border text-[11px] transition-colors"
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

                <div v-if="selectedCarrierPreset === 'custom'" class="space-y-1">
                  <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                    Paquetería *
                  </label>
                  <input
                    v-model="dispatchForm.carrier_name"
                    type="text"
                    required
                    maxlength="80"
                    placeholder="Nombre de mensajería"
                    class="theme-input text-xs"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                    Número de Guía o Referencia *
                  </label>
                  <input
                    v-model="dispatchForm.tracking_number"
                    type="text"
                    required
                    maxlength="120"
                    :placeholder="selectedCarrierPreset === 'local' ? `LOCAL-${selectedItem.order_number}` : 'Escanea o pega la guía'"
                    class="theme-input text-xs font-numeric"
                    @input="onTrackingInput"
                  />
                </div>

                <div class="space-y-1">
                  <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                    URL de Rastreo (autogenerada, editable)
                  </label>
                  <input
                    v-model="dispatchForm.tracking_url"
                    type="url"
                    maxlength="500"
                    placeholder="https://..."
                    class="theme-input text-xs"
                  />
                </div>

                <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  <div class="space-y-1">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Costo guía ($)
                    </label>
                    <input
                      v-model="dispatchForm.actual_label_cost_mxn"
                      type="number"
                      step="0.01"
                      min="0"
                      placeholder="0.00"
                      class="theme-input text-xs font-numeric"
                    />
                  </div>
                  <div class="space-y-1">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Paquetes
                    </label>
                    <input
                      v-model.number="dispatchForm.packages_count"
                      type="number"
                      min="1"
                      max="50"
                      class="theme-input text-xs font-numeric"
                    />
                  </div>
                  <div class="space-y-1 col-span-2 sm:col-span-1">
                    <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                      Entrega est.
                    </label>
                    <input
                      v-model="dispatchForm.estimated_delivery_date"
                      type="date"
                      class="theme-input text-xs font-numeric"
                    />
                  </div>
                </div>

                <label
                  v-if="Number(dispatchForm.actual_label_cost_mxn) > 0"
                  class="inline-flex items-center gap-2 cursor-pointer text-xs text-silver select-none"
                >
                  <input
                    v-model="dispatchForm.record_expense"
                    type="checkbox"
                    class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
                  />
                  <span>Registrar en Finanzas como gasto de <strong>Envíos</strong></span>
                </label>

                <button
                  type="submit"
                  :disabled="isDispatching"
                  class="w-full theme-btn-primary py-3 text-xs font-semibold"
                >
                  <span class="material-symbols-outlined text-base">local_shipping</span>
                  <span>{{ isDispatching ? 'Despachando...' : 'Despachar Paquete' }}</span>
                </button>
              </form>
            </div>
          </div>
        </template>
      </aside>
    </section>
  </div>
</template>

<script setup lang="ts">
import type {
  AdminOrderShipment,
  AdminShipmentQueueItem,
  AdminShipmentsResponse,
  AdminShipmentsSummary,
  PaginationMeta,
  ShipmentLabelAttachment,
  ShippingAddressPayload,
} from '~/types/shop'
import {
  SHIPMENT_STATUS_OPTIONS,
  SHIPPING_CARRIER_PRESETS,
  buildCarrierTrackingUrl,
  formatAddressForClipboard,
  isIssueShipmentStatus,
} from '~/utils/shippingCarriers'

definePageMeta({
  layout: 'admin',
  middleware: ['admin'],
})

useHead({
  title: 'Panel Admin · Centro de Envíos · ALTABRUMA',
})

const route = useRoute()
const api = useApi()
const { confirm: confirmAction } = useConfirm()
const { upload: uploadFile } = useFileUpload()

const isLoading = ref(true)
const listError = ref<string | null>(null)
const panelSuccess = ref<string | null>(null)
const panelError = ref<string | null>(null)

const queue = ref<AdminShipmentQueueItem[]>([])
const summary = ref<AdminShipmentsSummary | null>(null)
const meta = ref<PaginationMeta | null>(null)
const currentPage = ref(1)

const initialSearch = typeof route.query.search === 'string' ? route.query.search.trim() : ''
const selectedStage = ref<string>(initialSearch ? 'all' : 'to_dispatch')
const searchQuery = ref(initialSearch)
const selectedCarrier = ref('')

const selectedItem = ref<AdminShipmentQueueItem | null>(null)
const dispatchPanelRef = ref<HTMLElement | null>(null)
const showNewShipmentForm = ref(false)
const activeShipmentStatus = ref('in_transit')

const isUpdatingPrep = ref(false)
const isDispatching = ref(false)
const isUpdatingShipment = ref(false)
const isUploadingLabel = ref(false)
const copiedKey = ref<string | null>(null)

const selectedCarrierPreset = ref('dhl')
const dispatchForm = reactive({
  provider_type: 'manual_external_platform',
  carrier_name: 'DHL Express',
  tracking_number: '',
  tracking_url: '',
  actual_label_cost_mxn: '' as string | number,
  packages_count: 1,
  estimated_delivery_date: '',
  record_expense: false,
})

const stageTabs = computed(() => [
  { value: 'to_dispatch', label: 'Por Despachar', count: summary.value?.to_dispatch_count ?? null },
  { value: 'in_transit', label: 'En Tránsito', count: summary.value?.in_transit_count ?? null },
  { value: 'issues', label: 'Incidencias', count: summary.value?.issues_count ?? null },
  { value: 'delivered', label: 'Entregados', count: summary.value?.delivered_this_month_count ?? null },
  { value: 'all', label: 'Todos', count: null },
])

let fetchSeq = 0
let searchTimer: ReturnType<typeof setTimeout> | null = null
let skipNextSearchWatch = false

async function fetchQueue(page = 1, preferredOrderId?: number | null) {
  const reqId = ++fetchSeq
  isLoading.value = true
  listError.value = null
  currentPage.value = page

  try {
    const params = new URLSearchParams()
    params.set('stage', selectedStage.value)
    params.set('page', String(page))
    params.set('per_page', '20')
    if (searchQuery.value.trim()) params.set('search', searchQuery.value.trim())
    if (selectedCarrier.value) params.set('carrier', selectedCarrier.value)

    const res = await api.get<AdminShipmentsResponse>(`/admin/shipments?${params.toString()}`)
    if (reqId !== fetchSeq) return

    queue.value = res.queue
    meta.value = res.meta
    summary.value = res.summary

    if (preferredOrderId) {
      const match = res.queue.find((q) => q.order_id === preferredOrderId)
      if (match) {
        applySelection(match)
        return
      }
    }

    if (selectedItem.value) {
      const stillInQueue = res.queue.find((q) => q.order_id === selectedItem.value?.order_id)
      if (stillInQueue) {
        applySelection(stillInQueue)
        return
      }
    }

    applySelection(res.queue[0] ?? null)
  } catch (err: any) {
    if (reqId !== fetchSeq) return
    listError.value = err?.data?.message || 'No se pudo cargar la cola de envíos.'
  } finally {
    if (reqId === fetchSeq) {
      isLoading.value = false
    }
  }
}

function applySelection(item: AdminShipmentQueueItem | null) {
  selectedItem.value = item
  showNewShipmentForm.value = false
  if (item?.latest_shipment) {
    activeShipmentStatus.value = item.latest_shipment.status
  } else if (item && selectedCarrierPreset.value === 'local') {
    dispatchForm.tracking_number = `LOCAL-${item.order_number}`
  }
}

function selectQueueItem(item: AdminShipmentQueueItem) {
  panelSuccess.value = null
  panelError.value = null
  applySelection(item)

  if (typeof window !== 'undefined' && window.innerWidth < 1024 && dispatchPanelRef.value) {
    dispatchPanelRef.value.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

watch(searchQuery, () => {
  if (skipNextSearchWatch) {
    skipNextSearchWatch = false
    return
  }
  if (searchTimer) clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    void fetchQueue(1)
  }, 280)
})

onBeforeUnmount(() => {
  if (searchTimer) clearTimeout(searchTimer)
})

function selectStage(stage: string) {
  selectedStage.value = stage
  panelSuccess.value = null
  panelError.value = null
  void fetchQueue(1)
}

function applySearchNow() {
  if (searchTimer) clearTimeout(searchTimer)
  void fetchQueue(1)
}

function clearSearch() {
  if (searchTimer) clearTimeout(searchTimer)
  skipNextSearchWatch = true
  searchQuery.value = ''
  void fetchQueue(1)
}

function selectCarrierPreset(presetKey: string) {
  selectedCarrierPreset.value = presetKey
  const preset = SHIPPING_CARRIER_PRESETS.find((p) => p.key === presetKey)
  if (!preset) return

  dispatchForm.provider_type = preset.providerType
  dispatchForm.carrier_name = presetKey === 'custom' ? '' : preset.carrierName

  if (presetKey === 'local' && selectedItem.value) {
    dispatchForm.tracking_number = `LOCAL-${selectedItem.value.order_number}`
  }

  dispatchForm.tracking_url = buildCarrierTrackingUrl(presetKey, dispatchForm.tracking_number)
}

function onTrackingInput() {
  if (selectedCarrierPreset.value === 'custom' || selectedCarrierPreset.value === 'local') return
  dispatchForm.tracking_url = buildCarrierTrackingUrl(
    selectedCarrierPreset.value,
    dispatchForm.tracking_number
  )
}

const prepStageOptions = [
  { value: 'payment_confirmed', label: 'Pago Confirmado', icon: 'paid', rank: 1 },
  { value: 'in_roasting_grind', label: 'En Preparación', icon: 'coffee_maker', rank: 2 },
]

const prepStageComments: Record<string, string> = {
  in_roasting_grind: 'Tu pedido está en preparación.',
}

async function updateOrderPrepStatus(newStatus: string) {
  if (!selectedItem.value) return
  const currentStatus = selectedItem.value.status
  if (newStatus === currentStatus) return

  const prepRank: Record<string, number> = {
    payment_confirmed: 1,
    in_roasting_grind: 2,
    ready_for_pickup: 3,
  }

  const isRevert = (prepRank[newStatus] ?? 0) < (prepRank[currentStatus] ?? 0)
  const comment = isRevert
    ? 'Corrección interna de etapa de preparación.'
    : (prepStageComments[newStatus] || 'Estado de preparación actualizado.')

  panelSuccess.value = null
  panelError.value = null
  isUpdatingPrep.value = true

  try {
    const orderId = selectedItem.value.order_id
    await api.patch(`/admin/orders/${orderId}/status`, {
      status: newStatus,
      comment,
      is_visible_to_customer: !isRevert,
    })
    panelSuccess.value = isRevert
      ? 'Etapa revertida correctamente.'
      : 'Estado de preparación actualizado.'
    await fetchQueue(currentPage.value, orderId)
  } catch (err: any) {
    panelError.value = err?.data?.message || 'No se pudo actualizar el estado.'
  } finally {
    isUpdatingPrep.value = false
  }
}

async function submitDispatch() {
  if (!selectedItem.value) return
  panelSuccess.value = null
  panelError.value = null
  isDispatching.value = true

  const dispatchedOrderId = selectedItem.value.order_id
  const wasInDispatchQueue = selectedStage.value === 'to_dispatch'

  try {
    const costVal = dispatchForm.actual_label_cost_mxn !== '' && dispatchForm.actual_label_cost_mxn !== null
      ? Number(dispatchForm.actual_label_cost_mxn)
      : null

    const res = await api.post<{ message: string; shipment: AdminOrderShipment }>(
      `/admin/orders/${dispatchedOrderId}/manual-shipment`,
      {
        provider_type: dispatchForm.provider_type,
        carrier_name: dispatchForm.carrier_name,
        tracking_number: dispatchForm.tracking_number,
        tracking_url: dispatchForm.tracking_url || null,
        actual_label_cost_mxn: costVal !== null && Number.isFinite(costVal) ? costVal : null,
        packages_count: Number(dispatchForm.packages_count) || 1,
        estimated_delivery_date: dispatchForm.estimated_delivery_date || null,
        record_expense: Boolean(costVal && costVal > 0 && dispatchForm.record_expense),
        mark_as_shipped: true,
      }
    )

    dispatchForm.tracking_number = ''
    dispatchForm.tracking_url = ''
    dispatchForm.actual_label_cost_mxn = ''
    dispatchForm.packages_count = 1
    dispatchForm.estimated_delivery_date = ''
    dispatchForm.record_expense = false
    showNewShipmentForm.value = false

    panelSuccess.value = res.message
    await fetchQueue(currentPage.value, wasInDispatchQueue ? null : dispatchedOrderId)
  } catch (err: any) {
    panelError.value = err?.data?.message || 'No se pudo registrar la guía de envío.'
  } finally {
    isDispatching.value = false
  }
}

async function updateShipmentStatus(shipmentId: number, status: string) {
  if (!selectedItem.value) return
  panelSuccess.value = null
  panelError.value = null
  isUpdatingShipment.value = true

  const orderId = selectedItem.value.order_id

  try {
    const res = await api.patch<{ message: string; shipment: AdminOrderShipment }>(
      `/admin/shipments/${shipmentId}`,
      {
        status,
        sync_order_status: true,
      }
    )
    panelSuccess.value = status === 'delivered'
      ? 'Entrega confirmada y pedido actualizado.'
      : res.message
    await fetchQueue(currentPage.value, orderId)
  } catch (err: any) {
    panelError.value = err?.data?.message || 'No se pudo actualizar el envío.'
  } finally {
    isUpdatingShipment.value = false
  }
}

async function onLabelFileSelected(event: Event, shipmentId: number) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file || !selectedItem.value) return

  panelSuccess.value = null
  panelError.value = null
  isUploadingLabel.value = true

  try {
    const res = await uploadFile<{ message: string; label_attachment: ShipmentLabelAttachment }>(
      `/admin/shipments/${shipmentId}/label`,
      file,
      'label'
    )
    if (selectedItem.value.latest_shipment?.id === shipmentId) {
      selectedItem.value.latest_shipment.label_attachment = res.label_attachment
    }
    const inList = selectedItem.value.shipments.find((s) => s.id === shipmentId)
    if (inList) {
      inList.label_attachment = res.label_attachment
    }
    panelSuccess.value = res.message
  } catch (err: any) {
    panelError.value = err?.data?.errors?.label?.[0] || err?.data?.message || 'No se pudo subir la etiqueta.'
  } finally {
    isUploadingLabel.value = false
  }
}

async function deleteShipmentLabel(shipmentId: number) {
  if (!selectedItem.value) return
  const confirmed = await confirmAction({
    title: 'Eliminar etiqueta',
    message: '¿Seguro que deseas eliminar el archivo de etiqueta adjunto?',
    confirmText: 'Eliminar',
    variant: 'danger',
  })
  if (!confirmed) return

  panelSuccess.value = null
  panelError.value = null

  try {
    const res = await api.delete<{ message: string }>(`/admin/shipments/${shipmentId}/label`)
    if (selectedItem.value.latest_shipment?.id === shipmentId) {
      selectedItem.value.latest_shipment.label_attachment = null
    }
    const inList = selectedItem.value.shipments.find((s) => s.id === shipmentId)
    if (inList) {
      inList.label_attachment = null
    }
    panelSuccess.value = res.message
  } catch (err: any) {
    panelError.value = err?.data?.message || 'No se pudo eliminar la etiqueta.'
  }
}

function copyDestinationAddress() {
  if (!selectedItem.value) return
  const text = formatAddressForClipboard(
    selectedItem.value.shipping_address,
    selectedItem.value.customer,
    selectedItem.value.order_number
  )
  copyValue(text, 'address')
}

function copyPublicLink(token: string) {
  if (typeof window === 'undefined') return
  copyValue(`${window.location.origin}/pedido/${token}`, 'track-link')
}

function copyValue(text: string, key: string) {
  if (typeof window === 'undefined') return
  navigator.clipboard?.writeText(text)
  copiedKey.value = key
  setTimeout(() => {
    if (copiedKey.value === key) copiedKey.value = null
  }, 2000)
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    day: '2-digit',
    month: 'short',
  }).format(new Date(iso))
}

function formatCityLine(address: Partial<ShippingAddressPayload>): string {
  const cityState = [address.city, address.state_name].filter(Boolean).join(', ')
  const cp = address.postal_code ? `CP ${address.postal_code}` : ''
  return [cityState, cp].filter(Boolean).join(' · ') || 'Dirección sin especificar'
}

function formatShippingMargin(item: AdminShipmentQueueItem): string {
  const cost = item.latest_shipment?.actual_label_cost_mxn
  if (cost === null || cost === undefined) return '—'
  const diff = item.packing.shipping_charged_mxn - cost
  const prefix = diff > 0 ? '+' : ''
  return `${prefix}${formatMxn(diff)}`
}

function shippingMarginClass(item: AdminShipmentQueueItem): string {
  const cost = item.latest_shipment?.actual_label_cost_mxn
  if (cost === null || cost === undefined) return 'text-silver-muted'
  const diff = item.packing.shipping_charged_mxn - cost
  if (diff > 0) return 'text-emerald-300'
  if (diff < 0) return 'text-error'
  return 'text-on-surface'
}

function stageTabClasses(value: string): string {
  if (selectedStage.value === value) {
    return value === 'issues'
      ? 'bg-error text-white border-error font-semibold'
      : 'bg-primary text-on-primary border-primary font-semibold'
  }
  if (value === 'issues' && (summary.value?.issues_count ?? 0) > 0) {
    return 'bg-error-container/25 text-error border-error/45 hover:bg-error-container/40'
  }
  return 'bg-surface-container-lowest text-silver-muted border-outline-variant/30 hover:border-outline hover:text-on-surface'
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
  void fetchQueue(1)
})
</script>
