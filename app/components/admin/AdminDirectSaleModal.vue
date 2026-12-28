<template>
  <BaseModal
    :open="open"
    eyebrow="Registro Rápido"
    title="Nueva Venta Directa"
    max-width="2xl"
    @close="$emit('close')"
  >
    <form :id="formId" class="space-y-5" @submit.prevent="submit">
      <div v-if="errorMsg" class="px-4 py-2.5 rounded-lg border border-error/40 bg-error-container/25 text-xs text-error">
        {{ errorMsg }}
      </div>

      <!-- Cliente y Fecha -->
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="sm:col-span-2">
          <BaseField
            v-model="form.customer_name"
            label="Cliente / Referencia"
            placeholder="Venta Directa"
          />
        </div>
        <BaseField
          v-model="form.sold_at"
          label="Fecha"
          type="date"
          required
        />
      </div>

      <!-- Selects en grid 2x2 holgado -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BaseSelect
          v-model="form.pricing_tier"
          label="Esquema de Precio"
          :options="pricingTierOptions"
        />
        <BaseSelect
          v-model="form.payment_status"
          label="Estado de Pago"
          :options="paymentStatusOptions"
          :disabled="form.pricing_tier === 'sample_gift'"
        />
        <BaseSelect
          v-model="form.payment_method"
          label="Método de Pago"
          :options="paymentMethodOptions"
          :disabled="form.pricing_tier === 'sample_gift' || form.payment_status === 'sample_gift'"
        />
        <BaseSelect
          v-model="form.delivery_status"
          label="Estado de Entrega"
          :options="deliveryStatusOptions"
        />
      </div>

      <!-- Líneas de productos -->
      <div class="space-y-3">
        <div class="flex items-center justify-between">
          <span class="font-label-caps text-[10px] uppercase tracking-[0.14em] text-outline">
            Productos
          </span>
          <button
            type="button"
            class="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            @click="addLine"
          >
            <span class="material-symbols-outlined text-base">add</span>
            <span>Agregar línea</span>
          </button>
        </div>

        <div
          v-for="(line, idx) in form.items"
          :key="idx"
          class="grid grid-cols-12 gap-3 items-end p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/25"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseSelect
              v-model="line.tariff_id"
              :label="idx === 0 ? 'Presentación' : undefined"
              size="sm"
              :options="tariffOptions"
            />
          </div>
          <div class="col-span-5 sm:col-span-3">
            <BaseField
              v-model="line.quantity"
              :label="idx === 0 ? 'Cant.' : undefined"
              type="number"
              min="1"
              size="sm"
              align="center"
            />
          </div>
          <div class="col-span-5 sm:col-span-3">
            <BaseField
              v-if="form.pricing_tier === 'special'"
              v-model="line.unit_price_mxn"
              :label="idx === 0 ? 'Precio c/u' : undefined"
              type="number"
              step="0.01"
              min="0"
              size="sm"
              align="right"
              placeholder="0.00"
            />
            <div v-else class="text-right font-numeric py-1.5">
              <p class="text-[11px] text-silver-muted">{{ formatMxn(resolveLinePrice(line)) }} c/u</p>
              <p class="text-sm font-semibold text-primary">{{ formatMxn(resolveLinePrice(line) * (line.quantity || 0)) }}</p>
            </div>
          </div>
          <div class="col-span-2 sm:col-span-1 flex justify-end pb-1">
            <button
              v-if="form.items.length > 1"
              type="button"
              class="w-8 h-8 rounded-full inline-flex items-center justify-center text-outline hover:text-error hover:bg-error-container/20 transition-colors"
              aria-label="Quitar línea"
              @click="form.items.splice(idx, 1)"
            >
              <span class="material-symbols-outlined text-base">delete</span>
            </button>
          </div>

          <!-- Selector de lote con costo propio (solo si la presentación tiene lotes activos) -->
          <div v-if="lotOptionsForLine(line).length > 1" class="col-span-12 pt-2 border-t border-outline-variant/15">
            <BaseSelect
              v-model="line.inventory_cost_lot_id"
              label="Lote de costo"
              size="sm"
              :options="lotOptionsForLine(line)"
              search-placeholder="Buscar lote..."
            />
          </div>
        </div>
      </div>

      <!-- Resumen proyectado en vivo -->
      <div class="p-4 rounded-xl bg-surface-container-lowest border border-primary/30 flex flex-wrap items-center justify-between gap-4 font-numeric">
        <div class="space-y-1 text-xs">
          <p class="text-silver-muted">
            Peso total: <strong class="text-on-surface">{{ livePreview.totalKg }} kg</strong>
            <span v-if="form.pricing_tier === 'wholesale'" class="text-primary ml-1.5">
              ({{ livePreview.wholesaleLabel }})
            </span>
          </p>
          <p class="text-silver-muted">
            Costo estimado: {{ formatMxn(livePreview.totalCost) }} &middot; Utilidad:
            <strong :class="livePreview.profit >= 0 ? 'text-emerald-400' : 'text-error'">
              {{ formatMxn(livePreview.profit) }}
            </strong>
          </p>
        </div>
        <div class="text-right">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">Total Venta</span>
          <span class="text-2xl font-semibold text-primary">{{ formatMxn(livePreview.subtotal) }}</span>
        </div>
      </div>

      <!-- Opciones extra -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <label class="inline-flex items-center gap-2.5 text-xs text-silver cursor-pointer pt-1">
          <input
            v-model="form.deduct_inventory"
            type="checkbox"
            class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
          />
          <span>Descontar automáticamente de inventario</span>
        </label>
        <BaseField
          v-model="form.notes"
          size="sm"
          placeholder="Notas opcionales..."
        />
      </div>
    </form>

    <template #footer>
      <button type="button" class="theme-btn-secondary px-5 py-2.5 text-xs" @click="$emit('close')">
        Cancelar
      </button>
      <button type="submit" :form="formId" :disabled="isSubmitting" class="theme-btn-primary px-6 py-2.5 text-xs">
        {{ isSubmitting ? 'Guardando...' : 'Guardar Venta Directa' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseField from '~/components/ui/BaseField.vue'
import BaseModal from '~/components/ui/BaseModal.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import type { AdminProductTariff } from '~/types/shop'

const props = defineProps<{
  open: boolean
  tariffs: AdminProductTariff[]
}>()

const emit = defineEmits<{
  close: []
  created: [payload: { message: string; stock_warnings: string[] }]
}>()

const api = useApi()
const formId = `direct-sale-form-${useId()}`
const isSubmitting = ref(false)
const errorMsg = ref<string | null>(null)

const pricingTierOptions = [
  { value: 'public', label: 'Público General' },
  { value: 'wholesale', label: 'Mayoreo (auto por kg)' },
  { value: 'reseller', label: 'Revendedor' },
  { value: 'special', label: 'Precio Especial' },
  { value: 'sample_gift', label: 'Muestra / Regalo ($0)' },
]

const paymentStatusOptions = [
  { value: 'paid', label: 'Pagado' },
  { value: 'pending', label: 'Pendiente de cobro' },
  { value: 'sample_gift', label: 'Muestra / Regalo' },
]

const paymentMethodOptions = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'transfer', label: 'Transferencia' },
  { value: 'card', label: 'Tarjeta' },
]

const deliveryStatusOptions = [
  { value: 'delivered', label: 'Entregado' },
  { value: 'pending', label: 'Pendiente de entrega' },
]

const tariffOptions = computed(() =>
  props.tariffs.map((t) => ({
    value: t.id,
    label: `${t.display_name} (${t.inventory_available_stock} disp.)`,
  }))
)

const form = reactive({
  sold_at: new Date().toISOString().slice(0, 10),
  customer_name: '',
  pricing_tier: 'public' as 'public' | 'wholesale' | 'reseller' | 'special' | 'sample_gift',
  payment_status: 'paid' as 'paid' | 'pending' | 'sample_gift',
  payment_method: 'cash' as 'cash' | 'transfer' | 'card' | 'none',
  delivery_status: 'delivered' as 'pending' | 'delivered',
  deduct_inventory: true,
  notes: '',
  items: [] as Array<{ tariff_id: number; quantity: number; unit_price_mxn: number | null; inventory_cost_lot_id: number | string }>,
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    errorMsg.value = null
    form.sold_at = new Date().toISOString().slice(0, 10)
    form.customer_name = ''
    form.pricing_tier = 'public'
    form.payment_status = 'paid'
    form.payment_method = 'cash'
    form.delivery_status = 'delivered'
    form.deduct_inventory = true
    form.notes = ''
    const first = props.tariffs.find((t) => !t.is_sample) || props.tariffs[0]
    form.items = first
      ? [{ tariff_id: first.id, quantity: 1, unit_price_mxn: first.public_price_mxn, inventory_cost_lot_id: '' }]
      : []
  }
)

function addLine() {
  const first = props.tariffs.find((t) => !t.is_sample) || props.tariffs[0]
  if (first) {
    form.items.push({ tariff_id: first.id, quantity: 1, unit_price_mxn: first.public_price_mxn, inventory_cost_lot_id: '' })
  }
}

function lotOptionsForLine(line: { tariff_id: number }) {
  const t = props.tariffs.find((x) => x.id === line.tariff_id)
  if (!t || !t.active_lots?.length) return []
  return [
    { value: '', label: 'Automático (FIFO — lote más antiguo primero)' },
    ...t.active_lots.map((lot) => ({
      value: lot.id,
      label: `${lot.lot_code} · ${lot.remaining_quantity} disp. · ${formatMxn(lot.unit_cost_mxn)} c/u`,
    })),
  ]
}

function resolveLineUnitCost(t: AdminProductTariff, lotId: number | string): number {
  if (lotId !== '' && lotId !== null) {
    const manual = t.active_lots?.find((l) => String(l.id) === String(lotId))
    if (manual) return manual.unit_cost_mxn
  }
  if (t.active_lots?.length) {
    return t.active_lots[0].unit_cost_mxn
  }
  return t.unit_cost_mxn
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

const livePreview = computed(() => {
  let totalGrams = 0
  for (const line of form.items) {
    const t = props.tariffs.find((x) => x.id === line.tariff_id)
    if (t) totalGrams += t.weight_grams * Number(line.quantity || 0)
  }
  const totalKg = totalGrams / 1000
  let wholesaleKey: 'base' | 'gt_5kg' | 'gt_10kg' | 'gt_20kg' = 'base'
  let wholesaleLabel = 'Base (≤ 5 kg)'
  if (totalKg > 20) {
    wholesaleKey = 'gt_20kg'
    wholesaleLabel = 'Escala > 20 kg'
  } else if (totalKg > 10) {
    wholesaleKey = 'gt_10kg'
    wholesaleLabel = 'Escala > 10 kg'
  } else if (totalKg > 5) {
    wholesaleKey = 'gt_5kg'
    wholesaleLabel = 'Escala > 5 kg'
  }

  let subtotal = 0
  let totalCost = 0
  for (const line of form.items) {
    const t = props.tariffs.find((x) => x.id === line.tariff_id)
    if (!t) continue
    const qty = Number(line.quantity || 0)
    const price = resolveWithTier(t, wholesaleKey, line.unit_price_mxn)
    subtotal += price * qty
    totalCost += resolveLineUnitCost(t, line.inventory_cost_lot_id) * qty
  }

  return {
    totalKg: Math.round(totalKg * 100) / 100,
    wholesaleKey,
    wholesaleLabel,
    subtotal,
    totalCost,
    profit: subtotal - totalCost,
  }
})

function resolveWithTier(
  t: AdminProductTariff,
  wholesaleKey: 'base' | 'gt_5kg' | 'gt_10kg' | 'gt_20kg',
  customPrice: number | null
): number {
  if (t.is_sample || form.pricing_tier === 'sample_gift') return 0
  if (form.pricing_tier === 'special') return Number(customPrice ?? t.public_price_mxn)
  if (form.pricing_tier === 'reseller') return t.reseller_price_mxn
  if (form.pricing_tier === 'wholesale') {
    if (wholesaleKey === 'gt_20kg') return t.wholesale_20kg_price_mxn
    if (wholesaleKey === 'gt_10kg') return t.wholesale_10kg_price_mxn
    if (wholesaleKey === 'gt_5kg') return t.wholesale_5kg_price_mxn
    return t.public_price_mxn
  }
  return t.public_price_mxn
}

function resolveLinePrice(line: { tariff_id: number; quantity: number; unit_price_mxn: number | null }): number {
  const t = props.tariffs.find((x) => x.id === line.tariff_id)
  if (!t) return 0
  return resolveWithTier(t, livePreview.value.wholesaleKey, line.unit_price_mxn)
}

async function submit() {
  isSubmitting.value = true
  errorMsg.value = null
  try {
    const res = await api.post<{ message: string; stock_warnings: string[] }>('/admin/finance/direct-sales', {
      sold_at: form.sold_at,
      customer_name: form.customer_name || 'Venta Directa',
      pricing_tier: form.pricing_tier,
      payment_status: form.pricing_tier === 'sample_gift' ? 'sample_gift' : form.payment_status,
      payment_method: form.pricing_tier === 'sample_gift' ? 'none' : form.payment_method,
      delivery_status: form.delivery_status,
      deduct_inventory: form.deduct_inventory,
      notes: form.notes || null,
      items: form.items.map((line) => ({
        tariff_id: line.tariff_id,
        quantity: line.quantity,
        unit_price_mxn: line.unit_price_mxn,
        inventory_cost_lot_id: line.inventory_cost_lot_id !== '' ? Number(line.inventory_cost_lot_id) : null,
      })),
    })
    emit('created', { message: res.message, stock_warnings: res.stock_warnings || [] })
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.data?.message || 'Error al registrar la venta directa.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
