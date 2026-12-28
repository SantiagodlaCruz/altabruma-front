<template>
  <BaseModal
    :open="open"
    :eyebrow="mode === 'pack' ? 'Paso 2 · Empaque desde Lote' : 'Insumos y Granel'"
    :title="mode === 'pack' ? 'Empacar Bolsas desde Lote' : 'Entrada de Insumos / Granel'"
    max-width="xl"
    @close="$emit('close')"
  >
    <div class="space-y-4">
      <!-- Switch de modo -->
      <div class="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container-lowest border border-outline-variant/25">
        <button
          type="button"
          class="px-3.5 py-1.5 rounded-md font-label-caps text-[10.5px] uppercase tracking-wider transition-colors"
          :class="mode === 'pack' ? 'bg-primary text-on-primary font-semibold' : 'text-silver-muted hover:text-on-surface'"
          @click="mode = 'pack'"
        >
          Empacar desde Lote
        </button>
        <button
          type="button"
          class="px-3.5 py-1.5 rounded-md font-label-caps text-[10.5px] uppercase tracking-wider transition-colors"
          :class="mode === 'supply' ? 'bg-primary text-on-primary font-semibold' : 'text-silver-muted hover:text-on-surface'"
          @click="mode = 'supply'"
        >
          Insumos / Granel
        </button>
      </div>

      <div v-if="errorMsg" class="px-4 py-2.5 rounded-lg border border-error/40 bg-error-container/25 text-xs text-error">
        {{ errorMsg }}
      </div>

      <!-- MODO 1: EMPACAR BOLSAS DESDE UN LOTE (SIN PEDIR PRECIO/KG) -->
      <form v-if="mode === 'pack'" :id="formId" class="space-y-4" @submit.prevent="submitPack">
        <div
          v-if="!availableLotOptions.length"
          class="p-6 rounded-xl bg-surface-container-lowest border border-amber-500/35 text-center space-y-3"
        >
          <p class="text-sm text-on-surface font-medium">Aún no tienes lotes de café con saldo disponible.</p>
          <p class="text-xs text-silver-muted">
            Primero registra cuánto compraste en verde, cuántos kg finales recibiste y cuánto pagaste; así calculamos el costo/kg automáticamente.
          </p>
          <button
            type="button"
            class="theme-btn-primary px-5 py-2.5 text-xs"
            @click="$emit('requestNewLot')"
          >
            + Registrar Lote de Café
          </button>
        </div>

        <template v-else>
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div class="sm:col-span-2">
              <BaseSelect
                v-model="packForm.lot_id"
                label="Lote de Café"
                required
                :options="availableLotOptions"
                search-placeholder="Buscar lote (ddmmaaaa o línea)..."
              />
            </div>
            <BaseField
              v-model="packForm.packed_at"
              label="Fecha de Empaque"
              type="date"
              required
            />
          </div>

          <!-- Info del lote seleccionado -->
          <div
            v-if="selectedLot"
            class="p-3.5 rounded-xl bg-surface-container-lowest border border-primary/30 flex flex-wrap items-center justify-between gap-3 text-xs font-numeric"
          >
            <div class="space-y-0.5">
              <p class="text-on-surface font-semibold">
                Lote {{ selectedLot.lot_code }} &middot; {{ selectedLot.category_label }}
              </p>
              <p class="text-silver-muted text-[11px]">
                Disponible por empacar: <strong class="text-primary">{{ selectedLot.remaining_weight_kg }} kg</strong>
                <span v-if="selectedLot.shrinkage_percent !== null"> &middot; Merma {{ selectedLot.shrinkage_percent }}%</span>
              </p>
            </div>
            <div class="text-right">
              <span class="font-label-caps text-[9.5px] uppercase text-outline block">Costo automático del lote</span>
              <strong class="text-lg text-primary">{{ formatMxn(selectedLot.cost_per_kg_mxn) }} / kg</strong>
            </div>
          </div>

          <!-- Cantidades por presentación -->
          <div v-if="selectedLot" class="space-y-2.5">
            <span class="font-label-caps text-[10px] uppercase tracking-[0.14em] text-outline block">
              ¿Cuántas bolsas salieron de este lote?
            </span>

            <div
              v-for="row in packRows"
              :key="row.tariff_id"
              class="grid grid-cols-12 gap-3 items-center p-3 rounded-xl bg-surface-container-lowest border border-outline-variant/20"
            >
              <div class="col-span-6 sm:col-span-5">
                <p class="text-xs font-medium text-on-surface">
                  {{ row.display_name }}
                  <span v-if="row.is_sample" class="ml-1 text-[9px] px-1.5 py-0.5 rounded bg-surface-container-highest text-silver-muted uppercase">Interna</span>
                </p>
                <p class="text-[10.5px] text-silver-muted font-numeric">
                  Costo real c/u: <strong class="text-primary">{{ formatMxn(unitCostForPackRow(row)) }}</strong>
                </p>
              </div>
              <div class="col-span-3 sm:col-span-3">
                <BaseField
                  v-model="row.quantity"
                  type="number"
                  min="0"
                  step="1"
                  size="sm"
                  align="center"
                  placeholder="0"
                />
              </div>
              <div class="col-span-3 sm:col-span-4 text-right font-numeric text-xs text-silver-muted">
                <span>{{ ((row.weight_grams * Number(row.quantity || 0)) / 1000).toFixed(2) }} kg</span>
              </div>
            </div>

            <!-- Total kg empacados -->
            <div class="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/25 flex items-center justify-between text-xs font-numeric">
              <span class="text-silver-muted">Total a empacar:</span>
              <strong
                :class="totalPackedKg > (selectedLot.remaining_weight_kg + 0.001) ? 'text-amber-300' : 'text-emerald-400'"
                class="text-sm"
              >
                {{ totalPackedKg.toFixed(2) }} kg / {{ selectedLot.remaining_weight_kg }} kg disp.
              </strong>
            </div>
          </div>

          <BaseField
            v-model="packForm.notes"
            label="Notas (opcional)"
            placeholder="Ej. Molido medio para cafeteras"
          />
        </template>
      </form>

      <!-- MODO 2: INSUMOS / GRANEL -->
      <form v-else :id="formId" class="space-y-4" @submit.prevent="submitSupply">
        <BaseSelect
          v-model="supplyForm.inventory_item_id"
          label="Insumo o Granel"
          required
          :options="supplyOptions"
          search-placeholder="Buscar insumo..."
        />

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <BaseField v-model="supplyForm.quantity" label="Cantidad (+)" type="number" step="0.01" min="0.01" required />
          <BaseField v-model="supplyForm.total_cost_mxn" label="Costo Total MXN" type="number" step="0.01" min="0" />
          <BaseField v-model="supplyForm.spent_at" label="Fecha" type="date" required />
        </div>

        <div class="p-4 rounded-xl bg-surface-container-lowest border border-primary/25 space-y-3">
          <label class="inline-flex items-center gap-2.5 text-xs text-on-surface cursor-pointer">
            <input
              v-model="supplyForm.also_record_expense"
              type="checkbox"
              class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
            />
            <span>Registrar también automáticamente en <strong>Gastos</strong></span>
          </label>
          <div v-if="supplyForm.also_record_expense" class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <BaseSelect v-model="supplyForm.expense_category" label="Categoría" size="sm" :options="categoryOptions" />
            <BaseSelect v-model="supplyForm.payment_method" label="Método de Pago" size="sm" :options="paymentMethodOptions" />
          </div>
        </div>

        <BaseField v-model="supplyForm.notes" label="Notas" placeholder="Ej. Compra de bolsas o etiquetas" />
      </form>
    </div>

    <template #footer>
      <button type="button" class="theme-btn-secondary px-5 py-2.5 text-xs" @click="$emit('close')">
        Cancelar
      </button>
      <button
        v-if="mode === 'supply' || availableLotOptions.length > 0"
        type="submit"
        :form="formId"
        :disabled="isSubmitting"
        class="theme-btn-primary px-6 py-2.5 text-xs"
      >
        {{ isSubmitting ? 'Guardando...' : mode === 'pack' ? 'Empacar Bolsas' : 'Guardar Entrada' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseField from '~/components/ui/BaseField.vue'
import BaseModal from '~/components/ui/BaseModal.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import type { AdminSimpleInventoryOverview } from '~/types/shop'

const props = defineProps<{
  open: boolean
  overview: AdminSimpleInventoryOverview | null
  initialLotId?: number | null
  initialMode?: 'pack' | 'supply'
  initialItemId?: number | null
}>()

const emit = defineEmits<{
  close: []
  created: [message: string]
  requestNewLot: []
}>()

const api = useApi()
const formId = `inv-entry-form-${useId()}`
const mode = ref<'pack' | 'supply'>('pack')
const isSubmitting = ref(false)
const errorMsg = ref<string | null>(null)

const categoryOptions = [
  { value: 'insumos', label: 'Insumos' },
  { value: 'cafe', label: 'Café' },
  { value: 'equipo', label: 'Equipo' },
  { value: 'otros', label: 'Otros' },
]

const paymentMethodOptions = [
  { value: 'transfer', label: 'Transferencia' },
  { value: 'cash', label: 'Efectivo' },
  { value: 'card', label: 'Tarjeta' },
]

const availableLotOptions = computed(() =>
  (props.overview?.production_lots || []).map((lot) => ({
    value: lot.id,
    label: `Lote ${lot.lot_code} · ${lot.category_label} · ${lot.remaining_weight_kg} kg disp. · ${formatMxn(lot.cost_per_kg_mxn)}/kg`,
  }))
)

const supplyOptions = computed(() =>
  (props.overview?.supplies_and_bulk || []).map((s) => ({
    value: s.inventory_item_id,
    label: `${s.name} (Actual: ${s.stock_on_hand})`,
  }))
)

const packForm = reactive({
  lot_id: 0,
  packed_at: new Date().toISOString().slice(0, 10),
  notes: '',
})

interface PackRow {
  tariff_id: number
  display_name: string
  weight_grams: number
  is_sample: boolean
  bag_cost_mxn: number
  label_cost_mxn: number
  commission_cost_mxn: number
  quantity: number
}

const packRows = ref<PackRow[]>([])

const selectedLot = computed(() =>
  props.overview?.production_lots.find((l) => l.id === packForm.lot_id) || null
)

function rebuildPackRows() {
  const lot = selectedLot.value
  if (!lot || !props.overview) {
    packRows.value = []
    return
  }
  packRows.value = props.overview.presentations
    .filter((p) => p.is_sample || p.category_label === lot.category_label)
    .map((p) => ({
      tariff_id: p.tariff_id,
      display_name: p.display_name,
      weight_grams: p.weight_grams,
      is_sample: p.is_sample,
      bag_cost_mxn: p.default_costs.bag_cost_mxn,
      label_cost_mxn: p.default_costs.label_cost_mxn,
      commission_cost_mxn: p.default_costs.commission_cost_mxn,
      quantity: 0,
    }))
}

function unitCostForPackRow(row: PackRow): number {
  const perKg = selectedLot.value?.cost_per_kg_mxn || 0
  const coffee = perKg * (row.weight_grams / 1000)
  return Math.round((coffee + row.bag_cost_mxn + row.label_cost_mxn + row.commission_cost_mxn) * 100) / 100
}

const totalPackedKg = computed(() =>
  packRows.value.reduce((acc, row) => acc + (row.weight_grams * Number(row.quantity || 0)) / 1000, 0)
)

const supplyForm = reactive({
  inventory_item_id: 0,
  quantity: 1,
  total_cost_mxn: 0,
  spent_at: new Date().toISOString().slice(0, 10),
  also_record_expense: true,
  expense_category: 'insumos',
  payment_method: 'transfer',
  notes: '',
})

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

watch(() => packForm.lot_id, () => {
  rebuildPackRows()
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    errorMsg.value = null
    mode.value = props.initialMode || 'pack'
    packForm.packed_at = new Date().toISOString().slice(0, 10)
    packForm.notes = ''
    packForm.lot_id =
      props.initialLotId ||
      props.overview?.production_lots.find((l) => l.remaining_weight_kg > 0)?.id ||
      props.overview?.production_lots[0]?.id ||
      0
    rebuildPackRows()

    supplyForm.inventory_item_id =
      props.initialItemId ||
      props.overview?.supplies_and_bulk[0]?.inventory_item_id ||
      0
    supplyForm.quantity = 1
    supplyForm.total_cost_mxn = 0
    supplyForm.spent_at = new Date().toISOString().slice(0, 10)
    supplyForm.also_record_expense = true
    supplyForm.expense_category = 'insumos'
    supplyForm.payment_method = 'transfer'
    supplyForm.notes = ''
  }
)

async function submitPack() {
  const items = packRows.value
    .filter((r) => Number(r.quantity || 0) > 0)
    .map((r) => ({
      tariff_id: r.tariff_id,
      quantity: Number(r.quantity),
    }))

  if (!packForm.lot_id || items.length === 0) {
    errorMsg.value = 'Indica al menos una bolsa para empacar desde este lote.'
    return
  }

  isSubmitting.value = true
  errorMsg.value = null
  try {
    const res = await api.post<{ message: string; weight_warning?: string | null }>(
      `/admin/inventory-panel/lots/${packForm.lot_id}/pack`,
      {
        packed_at: packForm.packed_at,
        notes: packForm.notes || null,
        items,
      }
    )
    const warn = res.weight_warning ? ` Aviso: ${res.weight_warning}` : ''
    emit('created', `${res.message}${warn}`)
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.data?.message || 'Error al empacar bolsas del lote.'
  } finally {
    isSubmitting.value = false
  }
}

async function submitSupply() {
  isSubmitting.value = true
  errorMsg.value = null
  try {
    const res = await api.post<{ message: string }>('/admin/inventory-panel/entries', supplyForm)
    emit('created', res.message)
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.data?.message || 'Error al registrar entrada de insumo.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
