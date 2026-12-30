<template>
  <section class="space-y-6">
    <!-- KPIs de Ventas en Línea (Separación real: Café, Envíos, Stripe y Neto Libre) -->
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
      <div class="theme-card p-5 space-y-1.5">
        <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
          Ventas de Café
        </span>
        <span class="font-numeric text-2xl font-semibold text-on-surface block">
          {{ formatMxn(summary.coffee_revenue_mxn ?? summary.paid_total_mxn) }}
        </span>
        <span class="text-[11px] text-silver-muted">
          {{ summary.paid_count }} pagados &middot; {{ summary.pending_count }} por cobrar
        </span>
      </div>

      <div class="theme-card p-5 space-y-1.5">
        <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
          Envíos Cobrados
        </span>
        <span class="font-numeric text-2xl font-semibold text-on-surface block">
          {{ formatMxn(summary.shipping_revenue_mxn ?? 0) }}
        </span>
        <span class="text-[11px] text-silver-muted font-numeric">
          Costo guías: {{ formatMxn(summary.shipping_labels_cost_mxn ?? 0) }}
        </span>
      </div>

      <div class="theme-card p-5 space-y-1.5 border-error/30">
        <span class="font-label-caps text-[10px] uppercase tracking-wider text-error block">
          Comisiones Stripe
        </span>
        <span class="font-numeric text-2xl font-semibold text-error block">
          &minus;{{ formatMxn(summary.gateway_fees_mxn ?? 0) }}
        </span>
        <span class="text-[11px] text-silver-muted">
          Incluye IVA sobre comisión
        </span>
      </div>

      <div class="theme-card p-5 space-y-1.5 border-emerald-500/35">
        <span class="font-label-caps text-[10px] uppercase tracking-wider text-emerald-400 block">
          Neto Libre Online
        </span>
        <span class="font-numeric text-2xl font-semibold text-emerald-400 block">
          {{ formatMxn(summary.net_after_fees_and_shipping_mxn ?? summary.paid_total_mxn) }}
        </span>
        <span class="text-[11px] text-silver-muted font-numeric">
          Bruto {{ formatMxn(summary.paid_total_mxn) }}
          <span v-if="summary.pending_total_mxn > 0"> &middot; Pend. {{ formatMxn(summary.pending_total_mxn) }}</span>
        </span>
      </div>
    </div>

    <!-- Filtros -->
    <div class="theme-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
      <div class="md:col-span-6">
        <BaseField
          v-model="filters.search"
          size="sm"
          placeholder="Buscar por folio, cliente o correo..."
          @keyup.enter="triggerImmediateSearch"
        />
      </div>
      <div class="md:col-span-3">
        <BaseSelect
          v-model="filters.payment_state"
          size="sm"
          :options="paymentStateOptions"
          @change="fetchOnlineSales(1)"
        />
      </div>
      <div class="md:col-span-3">
        <BaseSelect
          v-model="filters.payment_method"
          size="sm"
          :options="paymentMethodOptions"
          @change="fetchOnlineSales(1)"
        />
      </div>
    </div>

    <!-- Error -->
    <div
      v-if="errorMsg"
      class="px-4 py-3 rounded-lg border border-error/40 bg-error-container/25 text-error text-xs"
    >
      {{ errorMsg }}
    </div>

    <!-- Tabla de Ventas en Línea -->
    <div class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
            Historial de Ventas en Línea
          </h2>
          <p class="text-xs text-silver-muted">
            Pedidos generados desde la tienda web. Usa <strong>Actualizar</strong> arriba para consultar compras nuevas.
          </p>
        </div>
        <NuxtLink to="/admin/pedidos" class="theme-btn-secondary px-4 py-2 text-[11px]">
          <span class="material-symbols-outlined text-sm text-primary">local_shipping</span>
          <span>Gestionar envíos en Pedidos</span>
        </NuxtLink>
      </div>

      <div v-if="isLoading && sales.length === 0" class="p-10 text-center text-xs text-silver-muted">
        Cargando ventas en línea...
      </div>

      <div v-else-if="sales.length === 0" class="p-10 text-center space-y-2">
        <span class="material-symbols-outlined text-3xl text-outline">storefront</span>
        <p class="text-sm text-on-surface">No hay ventas en línea con estos filtros.</p>
        <p class="text-xs text-silver-muted">Prueba cambiando el periodo o el filtro de estado de pago.</p>
      </div>

      <div
        v-else
        class="overflow-x-auto transition-opacity duration-150"
        :class="isLoading ? 'opacity-60 pointer-events-none' : ''"
      >
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-3 px-4">Folio / Fecha</th>
              <th class="py-3 px-3">Cliente</th>
              <th class="py-3 px-3">Artículos</th>
              <th class="py-3 px-3">Método</th>
              <th class="py-3 px-3">Estado</th>
              <th class="py-3 px-3 text-right">Café / Envío</th>
              <th class="py-3 px-3 text-right">Stripe / Guía</th>
              <th class="py-3 px-3 text-right">Bruto / Neto</th>
              <th class="py-3 px-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr
              v-for="sale in sales"
              :key="sale.id"
              class="hover:bg-surface-container-high/40 transition-colors"
            >
              <td class="py-3.5 px-4 whitespace-nowrap">
                <div class="flex items-center gap-2">
                  <span class="font-numeric font-semibold text-on-surface">{{ sale.order_number }}</span>
                  <span
                    v-if="sale.has_subscription"
                    class="font-label-caps text-[8.5px] uppercase tracking-wider px-1.5 py-0.5 rounded bg-primary/15 text-primary border border-primary/35 font-semibold"
                  >
                    Suscripción
                  </span>
                </div>
                <span class="block text-[11px] text-silver-muted font-numeric mt-0.5">
                  {{ formatDateTime(sale.paid_at || sale.created_at) }}
                </span>
              </td>

              <td class="py-3.5 px-3">
                <div class="flex items-center gap-1.5">
                  <span class="text-on-surface font-medium">{{ sale.customer_name }}</span>
                  <span
                    v-if="sale.is_guest_order"
                    class="text-[9px] font-label-caps uppercase px-1.5 py-0.5 rounded bg-surface-container-highest text-outline border border-outline-variant/25"
                  >
                    Invitado
                  </span>
                </div>
                <span v-if="sale.customer_email" class="block text-[11px] text-silver-muted truncate max-w-[210px]">
                  {{ sale.customer_email }}
                </span>
              </td>

              <td class="py-3.5 px-3 min-w-[200px]">
                <ul class="space-y-0.5 text-[11px] text-silver">
                  <li v-for="(item, idx) in sale.items" :key="idx">
                    <span class="font-numeric text-on-surface font-medium">{{ item.quantity }}×</span>
                    {{ item.product_name }}
                    <span v-if="item.variant_name" class="text-silver-muted">({{ item.variant_name }})</span>
                  </li>
                  <li v-if="sale.items.length === 0" class="text-outline italic">Sin partidas</li>
                </ul>
              </td>

              <td class="py-3.5 px-3 whitespace-nowrap">
                <span class="text-on-surface text-xs font-medium">{{ sale.payment_method_label }}</span>
              </td>

              <td class="py-3.5 px-3 whitespace-nowrap">
                <span
                  class="inline-block font-label-caps text-[9px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold"
                  :class="orderStatusClasses(sale.status)"
                >
                  {{ sale.status_label }}
                </span>
              </td>

              <td class="py-3.5 px-3 text-right whitespace-nowrap font-numeric">
                <span class="text-on-surface block font-medium">
                  {{ formatMxn(sale.coffee_revenue_mxn ?? sale.subtotal_mxn) }}
                </span>
                <span class="block text-[10px] text-silver-muted">
                  {{ (sale.shipping_with_tax_mxn ?? sale.shipping_mxn) > 0 ? `Envío ${formatMxn(sale.shipping_with_tax_mxn ?? sale.shipping_mxn)}` : 'Envío gratis' }}
                </span>
              </td>

              <td class="py-3.5 px-3 text-right whitespace-nowrap font-numeric">
                <span v-if="sale.is_paid && (sale.gateway_fee_mxn ?? 0) > 0" class="block text-error text-[11px]">
                  &minus;{{ formatMxn(sale.gateway_fee_mxn ?? 0) }}
                </span>
                <span v-else class="block text-outline text-[11px]">—</span>
                <span
                  v-if="sale.label_cost_mxn !== null && sale.label_cost_mxn !== undefined"
                  class="block text-[10px] text-silver-muted"
                >
                  Guía &minus;{{ formatMxn(sale.label_cost_mxn) }}
                </span>
              </td>

              <td class="py-3.5 px-3 text-right whitespace-nowrap font-numeric">
                <span class="text-sm font-semibold text-primary block">
                  {{ formatMxn(sale.grand_total_mxn) }}
                </span>
                <span v-if="sale.is_paid" class="block text-[10.5px] font-medium text-emerald-400">
                  Neto {{ formatMxn(sale.net_after_fees_mxn ?? sale.grand_total_mxn) }}
                </span>
              </td>

              <td class="py-3.5 px-4 text-right whitespace-nowrap">
                <NuxtLink
                  :to="`/pedido/${sale.public_tracking_token}`"
                  target="_blank"
                  class="theme-btn-secondary px-3.5 py-1.5 text-[10.5px] group"
                >
                  <span class="material-symbols-outlined text-sm text-primary">visibility</span>
                  <span>Ver detalle</span>
                  <span class="material-symbols-outlined text-[13px] text-outline group-hover:text-primary transition-colors">arrow_outward</span>
                </NuxtLink>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Paginación -->
      <div
        v-if="meta.last_page > 1"
        class="px-6 py-4 border-t border-outline-variant/20 flex items-center justify-between text-xs text-silver-muted"
      >
        <span class="font-numeric">
          Página {{ meta.current_page }} de {{ meta.last_page }} &middot; {{ meta.total }} pedidos
        </span>
        <div class="flex items-center gap-2">
          <button
            type="button"
            :disabled="meta.current_page <= 1 || isLoading"
            class="theme-btn-secondary px-3 py-1.5 text-[11px] disabled:opacity-40"
            @click="fetchOnlineSales(meta.current_page - 1)"
          >
            Anterior
          </button>
          <button
            type="button"
            :disabled="meta.current_page >= meta.last_page || isLoading"
            class="theme-btn-secondary px-3 py-1.5 text-[11px] disabled:opacity-40"
            @click="fetchOnlineSales(meta.current_page + 1)"
          >
            Siguiente
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import BaseField from '~/components/ui/BaseField.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import type { AdminOnlineSale, AdminOnlineSalesResponse, PaginationMeta } from '~/types/shop'

const props = defineProps<{
  periodQuery: Record<string, string>
}>()

const api = useApi()

const isLoading = ref(false)
const errorMsg = ref<string | null>(null)
const sales = ref<AdminOnlineSale[]>([])
const summary = ref({
  orders_count: 0,
  paid_count: 0,
  paid_total_mxn: 0,
  coffee_revenue_mxn: 0,
  shipping_revenue_mxn: 0,
  gateway_fees_mxn: 0,
  shipping_labels_cost_mxn: 0,
  net_after_fees_and_shipping_mxn: 0,
  pending_count: 0,
  pending_total_mxn: 0,
  avg_ticket_mxn: 0,
})
const meta = ref<PaginationMeta>({
  current_page: 1,
  last_page: 1,
  per_page: 20,
  total: 0,
})

const filters = reactive({
  search: '',
  payment_state: 'all',
  payment_method: 'all',
})

const paymentStateOptions = [
  { value: 'all', label: 'Pago: Todos' },
  { value: 'paid', label: 'Pagados' },
  { value: 'pending', label: 'Por cobrar' },
  { value: 'cancelled', label: 'Cancelados / Reembolsados' },
]

const paymentMethodOptions = [
  { value: 'all', label: 'Método: Todos' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'spei_transfer', label: 'Transferencia SPEI' },
]

let fetchSeq = 0
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null

async function fetchOnlineSales(page = 1) {
  const reqId = ++fetchSeq
  isLoading.value = true
  errorMsg.value = null

  try {
    const query: Record<string, string> = {
      per_page: '20',
      page: String(page),
    }

    if (props.periodQuery.period) query.period = props.periodQuery.period
    if (props.periodQuery.from) query.from = props.periodQuery.from
    if (props.periodQuery.to) query.to = props.periodQuery.to
    if (filters.search.trim()) query.search = filters.search.trim()
    if (filters.payment_state !== 'all') query.payment_state = filters.payment_state
    if (filters.payment_method !== 'all') query.payment_method = filters.payment_method

    const res = await api.get<AdminOnlineSalesResponse>('/admin/finance/online-sales', { query })
    if (reqId !== fetchSeq) return
    sales.value = res.sales
    summary.value = res.summary
    meta.value = res.meta
  } catch (err: any) {
    if (reqId !== fetchSeq) return
    errorMsg.value = err?.data?.message || 'No pudimos cargar las ventas en línea.'
  } finally {
    if (reqId === fetchSeq) {
      isLoading.value = false
    }
  }
}

function triggerImmediateSearch() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  void fetchOnlineSales(1)
}

watch(
  () => filters.search,
  () => {
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
    searchDebounceTimer = setTimeout(() => {
      void fetchOnlineSales(1)
    }, 280)
  }
)

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
})

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function formatDateTime(iso: string | null): string {
  if (!iso) return '—'
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

function orderStatusClasses(status: string): string {
  if (status === 'payment_confirmed' || status === 'delivered') {
    return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
  }
  if (status === 'pending_payment') {
    return 'bg-amber-500/15 text-amber-300 border-amber-500/40'
  }
  if (status === 'cancelled' || status === 'refunded') {
    return 'bg-error-container/35 text-error border-error/40'
  }
  if (status === 'in_roasting_grind' || status === 'ready_for_pickup' || status === 'shipped') {
    return 'bg-primary/15 text-primary border-primary/40'
  }
  return 'bg-surface-container-highest text-silver border-outline-variant/35'
}

defineExpose({
  refresh: () => fetchOnlineSales(meta.value.current_page || 1),
})

onMounted(() => {
  void fetchOnlineSales(1)
})
</script>
