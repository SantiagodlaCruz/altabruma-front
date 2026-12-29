<template>
  <div class="space-y-8">
    <!-- Tarjetas de Resumen KPI -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="theme-card p-5 space-y-1.5">
        <span class="block font-label-caps text-[10px] uppercase tracking-wider text-outline">
          Total de pedidos
        </span>
        <span class="font-numeric text-2xl sm:text-3xl text-on-surface font-semibold tracking-tight">
          {{ summary.total_orders }}
        </span>
      </div>

      <div class="theme-card p-5 space-y-1.5">
        <span class="block font-label-caps text-[10px] uppercase tracking-wider text-outline">
          Pendientes de pago
        </span>
        <span class="font-numeric text-2xl sm:text-3xl text-primary font-semibold tracking-tight">
          {{ summary.pending_payment }}
        </span>
      </div>

      <div class="theme-card p-5 space-y-1.5">
        <span class="block font-label-caps text-[10px] uppercase tracking-wider text-outline">
          En proceso / envío
        </span>
        <span class="font-numeric text-2xl sm:text-3xl text-on-surface font-semibold tracking-tight">
          {{ summary.in_progress }}
        </span>
      </div>

      <div class="theme-card p-5 space-y-1.5">
        <span class="block font-label-caps text-[10px] uppercase tracking-wider text-outline">
          Entregados
        </span>
        <span class="font-numeric text-2xl sm:text-3xl text-primary font-semibold tracking-tight">
          {{ summary.delivered }}
        </span>
      </div>
    </div>

    <!-- Filtros por Estado -->
    <div class="flex flex-wrap items-center gap-2">
      <button
        v-for="tab in statusTabs"
        :key="tab.value"
        type="button"
        class="font-label-caps text-[10px] uppercase tracking-[0.14em] px-4 py-2 rounded-full border transition-all duration-200"
        :class="
          selectedStatus === tab.value
            ? 'bg-primary text-on-primary border-primary font-semibold shadow-sm'
            : 'bg-surface-container-low/80 text-silver-muted border-outline-variant/25 hover:border-primary/45 hover:text-on-surface'
        "
        @click="selectStatus(tab.value)"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- Estado de carga -->
    <div v-if="isLoadingOrders" class="theme-card p-10 text-center text-sm text-silver-muted">
      Cargando tu historial de pedidos...
    </div>

    <!-- Error -->
    <div
      v-else-if="loadError"
      class="theme-card p-8 sm:p-10 text-center space-y-4 border-error/40"
    >
      <span class="material-symbols-outlined text-3xl text-error">error_outline</span>
      <p class="text-xs text-error">{{ loadError }}</p>
      <button type="button" class="theme-btn-secondary px-5 py-2.5 text-xs" @click="fetchOrders(currentPage)">
        Reintentar
      </button>
    </div>

    <!-- Sin pedidos -->
    <div
      v-else-if="orders.length === 0"
      class="theme-card p-10 sm:p-14 text-center space-y-5"
    >
      <div class="w-16 h-16 rounded-full bg-surface-container border border-outline-variant/25 flex items-center justify-center text-primary mx-auto">
        <span class="material-symbols-outlined text-3xl">receipt_long</span>
      </div>
      <div class="space-y-2 max-w-md mx-auto">
        <h3 class="font-headline-md text-2xl text-on-surface font-normal">
          {{ selectedStatus ? 'No hay pedidos con este filtro' : 'Aún no tienes pedidos registrados' }}
        </h3>
        <p class="text-xs text-silver-muted leading-relaxed">
          {{
            selectedStatus
              ? 'Prueba seleccionando otro estado o revisa todos tus pedidos.'
              : 'Explora nuestro café de estricta altura y realiza tu primera orden.'
          }}
        </p>
      </div>
      <button
        v-if="selectedStatus"
        type="button"
        class="theme-btn-secondary px-6 py-3"
        @click="selectStatus('')"
      >
        Ver todos mis pedidos
      </button>
      <NuxtLink v-else to="/tienda" class="theme-btn-primary px-7 py-3.5">
        <span>Explorar Tienda</span>
        <span class="material-symbols-outlined text-base">arrow_forward</span>
      </NuxtLink>
    </div>

    <!-- Listado de Pedidos -->
    <div v-else class="space-y-5">
      <article
        v-for="order in orders"
        :key="order.id"
        class="theme-card p-6 sm:p-7 space-y-5 hover:border-primary/40 transition-colors duration-200"
      >
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/20 pb-4">
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2.5">
              <h3 class="font-numeric text-xl text-on-surface font-semibold tracking-tight">
                {{ order.order_number }}
              </h3>
              <span
                class="font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold"
                :class="statusBadgeClasses(order.status)"
              >
                {{ order.status_label }}
              </span>
            </div>
            <p class="text-[11px] text-silver-muted">
              Realizado el {{ formatDate(order.created_at) }}
            </p>
          </div>

          <div class="sm:text-right space-y-0.5">
            <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
              Total
            </span>
            <span class="font-numeric text-2xl text-primary font-semibold tracking-tight">
              {{ formatMxn(order.financials.grand_total_mxn) }}
            </span>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-center">
          <div class="lg:col-span-7 space-y-1.5 text-xs">
            <span class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline mb-1">
              Artículos
            </span>
            <div
              v-for="item in (order.items || []).slice(0, 3)"
              :key="item.id"
              class="flex items-center justify-between gap-3 text-silver"
            >
              <span class="truncate">
                <strong class="text-on-surface font-medium">{{ item.quantity }}&times;</strong>
                {{ item.product_name }} &middot; {{ item.variant_label }}
              </span>
              <span class="font-label-numeric text-silver-muted shrink-0">
                {{ formatMxn(item.line_total_mxn) }}
              </span>
            </div>
            <p
              v-if="(order.items || []).length > 3"
              class="text-[11px] text-primary pt-0.5"
            >
              +{{ (order.items || []).length - 3 }}
              {{ (order.items || []).length - 3 === 1 ? 'artículo más' : 'artículos más' }}
            </p>
          </div>

          <div class="lg:col-span-5 flex flex-col sm:flex-row lg:flex-col xl:flex-row sm:items-center lg:items-end xl:items-center justify-between gap-4 border-t lg:border-t-0 border-outline-variant/15 pt-4 lg:pt-0">
            <div class="space-y-1 text-[11px] text-silver-muted">
              <p>
                <strong class="text-on-surface font-medium">Pago:</strong>
                {{ paymentMethodLabel(order.payments?.[0]?.method_type) }}
              </p>
              <p v-if="order.shipping_address">
                <strong class="text-on-surface font-medium">Envío:</strong>
                {{ order.shipping_address.city }}, {{ order.shipping_address.state_name }}
                <span v-if="order.shipping_address.postal_code">
                  &middot; CP {{ order.shipping_address.postal_code }}
                </span>
              </p>
            </div>

            <NuxtLink
              :to="`/pedido/${order.public_tracking_token}`"
              class="theme-btn-secondary px-4 py-2.5 text-[10.5px] shrink-0 hover:border-primary/60 hover:text-primary"
            >
              <span>Ver detalle y rastreo</span>
              <span class="material-symbols-outlined text-sm">arrow_forward</span>
            </NuxtLink>
          </div>
        </div>
      </article>

      <!-- Paginación -->
      <div
        v-if="meta.last_page > 1"
        class="flex items-center justify-between pt-4 border-t border-outline-variant/20 text-xs"
      >
        <span class="text-silver-muted">
          Página <strong class="text-on-surface">{{ meta.current_page }}</strong> de
          <strong class="text-on-surface">{{ meta.last_page }}</strong>
        </span>

        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="meta.current_page <= 1 || isLoadingOrders"
            class="theme-btn-secondary px-4 py-2 text-[10.5px] disabled:opacity-40 disabled:pointer-events-none"
            @click="goToPage(meta.current_page - 1)"
          >
            <span class="material-symbols-outlined text-sm">west</span>
            <span>Anterior</span>
          </button>
          <button
            type="button"
            :disabled="meta.current_page >= meta.last_page || isLoadingOrders"
            class="theme-btn-secondary px-4 py-2 text-[10.5px] disabled:opacity-40 disabled:pointer-events-none"
            @click="goToPage(meta.current_page + 1)"
          >
            <span>Siguiente</span>
            <span class="material-symbols-outlined text-sm">east</span>
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import type {
  CustomerOrdersResponse,
  CustomerOrdersSummary,
  OrderResource,
  PaginationMeta,
} from '~/types/shop'

const api = useApi()

const isLoadingOrders = ref(true)
const loadError = ref<string | null>(null)
const selectedStatus = ref('')
const currentPage = ref(1)

const orders = ref<OrderResource[]>([])
const summary = ref<CustomerOrdersSummary>({
  total_orders: 0,
  pending_payment: 0,
  in_progress: 0,
  delivered: 0,
})
const meta = ref<PaginationMeta>({
  current_page: 1,
  last_page: 1,
  per_page: 10,
  total: 0,
})

const statusTabs = [
  { label: 'Todos', value: '' },
  { label: 'Pendiente de Pago', value: 'pending_payment' },
  { label: 'Pago Confirmado', value: 'payment_confirmed' },
  { label: 'En Preparación', value: 'in_roasting_grind' },
  { label: 'Enviado', value: 'shipped' },
  { label: 'Entregado', value: 'delivered' },
  { label: 'Cancelado', value: 'cancelled' },
]

async function fetchOrders(page = 1) {
  isLoadingOrders.value = true
  loadError.value = null

  try {
    const query = new URLSearchParams({
      page: String(page),
      per_page: '10',
    })
    if (selectedStatus.value) {
      query.set('status', selectedStatus.value)
    }

    const res = await api.get<CustomerOrdersResponse>(`/orders?${query.toString()}`)
    orders.value = res.orders
    meta.value = res.meta
    summary.value = res.summary
    currentPage.value = res.meta.current_page
  } catch (err: any) {
    loadError.value =
      err?.data?.message || 'No pudimos cargar tu historial de pedidos en este momento.'
  } finally {
    isLoadingOrders.value = false
  }
}

function selectStatus(status: string) {
  if (selectedStatus.value === status) return
  selectedStatus.value = status
  void fetchOrders(1)
}

function goToPage(page: number) {
  if (page < 1 || page > meta.value.last_page) return
  void fetchOrders(page)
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

function paymentMethodLabel(methodType?: string): string {
  if (methodType === 'card') return 'Tarjeta'
  if (methodType === 'spei_transfer') return 'Transferencia SPEI'
  if (methodType === 'cash_voucher') return 'OXXO / Efectivo'
  return 'Por confirmar'
}

function statusBadgeClasses(status: string): string {
  switch (status) {
    case 'pending_payment':
      return 'bg-primary/15 text-primary border-primary/40'
    case 'payment_confirmed':
      return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
    case 'in_roasting_grind':
    case 'ready_for_pickup':
    case 'shipped':
      return 'bg-surface-container-highest text-silver border-outline/40'
    case 'delivered':
      return 'bg-emerald-500/20 text-emerald-200 border-emerald-400/50'
    case 'cancelled':
    case 'refunded':
      return 'bg-error-container/35 text-error border-error/40'
    default:
      return 'bg-surface-container-highest text-silver border-outline-variant/30'
  }
}

onMounted(() => {
  void fetchOrders(1)
})
</script>
