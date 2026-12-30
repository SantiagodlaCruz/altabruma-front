<template>
  <BaseModal
    :open="open"
    :eyebrow="editingLot ? `Editar Lote ${editingLot.lot_code}` : 'Paso 1 &middot; Compra y Tueste'"
    :title="editingLot ? 'Editar Lote de Café' : 'Registrar Lote de Café'"
    max-width="lg"
    @close="$emit('close')"
  >
    <form :id="formId" class="space-y-4" @submit.prevent="submit">
      <div v-if="errorMsg" class="px-4 py-2.5 rounded-lg border border-error/40 bg-error-container/25 text-xs text-error">
        {{ errorMsg }}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div class="sm:col-span-3">
          <BaseSelect
            v-model="form.category_label"
            label="Línea de Café"
            required
            :options="categoryOptions"
          />
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BaseField
          v-model="form.received_at"
          label="Fecha del Lote"
          type="date"
          required
        />
        <BaseField
          :model-value="form.lot_code"
          label="Lote (ddmmaaaa)"
          placeholder="28122026"
          numeric
          required
          @update:model-value="onLotCodeInput"
        />
      </div>

      <!-- Pesos: verde vs final recibido -->
      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BaseField
          v-model="form.green_weight_kg"
          label="Kg en verde de este lote (opcional)"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Solo si compraste en verde"
        />
        <BaseField
          v-model="form.roasted_weight_kg"
          label="Kg finales de este lote (tostado/molido)"
          type="number"
          step="0.01"
          min="0.01"
          placeholder="Ej. 10"
          required
        />
      </div>

      <!-- Costos pagados del lote -->
      <div class="space-y-3">
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseField
            v-model="form.green_total_cost_mxn"
            label="Pago por el café de este lote (MXN)"
            type="number"
            step="0.01"
            min="0"
            placeholder="Ej. 1400"
            required
          />
          <BaseField
            v-model="form.extra_cost_mxn"
            label="Tueste / molienda / flete de este lote (MXN)"
            type="number"
            step="0.01"
            min="0"
            placeholder="Opcional, ej. 200"
          />
        </div>

        <div class="flex justify-end">
          <button
            type="button"
            class="inline-flex items-center gap-1.5 text-[11px] font-medium text-primary hover:underline text-right"
            @click="showProrationCalc = !showProrationCalc"
          >
            <span class="material-symbols-outlined text-[15px] shrink-0">calculate</span>
            <span>
              {{
                showProrationCalc
                  ? 'Ocultar calculadora'
                  : '¿Te cobraron tueste/flete junto con otros lotes? Calcular parte de este lote'
              }}
            </span>
          </button>
        </div>

        <!-- Mini-calculadora de prorrateo (Opción B) -->
        <div
          v-if="showProrationCalc"
          class="p-4 rounded-xl bg-surface-container-lowest border border-primary/25 space-y-3"
        >
          <div class="space-y-0.5">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
              Dividir cobro compartido entre varios lotes
            </span>
            <p class="text-[11px] text-silver-muted">
              Úsala solo si el proveedor te cobró un solo monto por varios lotes juntos (ej. Premium + Tradicional).
            </p>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <BaseField
              v-model="prorationForm.total_charge_mxn"
              label="Cobro total de la factura (MXN)"
              type="number"
              step="0.01"
              min="0"
              size="sm"
              placeholder="Ej. 300"
            />
            <BaseField
              v-model="prorationForm.total_order_kg"
              label="Suma de kg finales de TODOS los lotes juntos"
              type="number"
              step="0.01"
              min="0.01"
              size="sm"
              placeholder="Ej. 20 (10 + 10)"
            />
          </div>

          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-outline-variant/20 font-numeric text-xs">
            <div v-if="Number(form.roasted_weight_kg || 0) <= 0" class="text-amber-300 text-[11px]">
              Captura primero los <strong>kg finales de este lote</strong> arriba.
            </div>
            <div v-else-if="isProrationTotalTooSmall" class="text-amber-300 text-[11px]">
              La suma de todos los lotes debe ser al menos igual a los kg de este lote ({{ form.roasted_weight_kg }} kg).
            </div>
            <div v-else class="space-y-0.5">
              <p class="text-silver-muted text-[11px]">
                Tarifa: <strong class="text-on-surface">{{ formatMxn(prorationRatePerKg) }} / kg</strong>
              </p>
              <p class="text-on-surface">
                Corresponde a este lote ({{ form.roasted_weight_kg }} kg):
                <strong class="text-primary text-sm ml-1">{{ formatMxn(proratedExtraForLot) }}</strong>
              </p>
            </div>

            <button
              type="button"
              :disabled="!canApplyProration"
              class="theme-btn-primary px-4 py-2 text-[11px] shrink-0"
              @click="applyProratedCost"
            >
              Aplicar al lote
            </button>
          </div>
        </div>
      </div>

      <!-- Resumen automático en vivo -->
      <div class="p-4 rounded-xl bg-surface-container-lowest border border-primary/35 grid grid-cols-1 sm:grid-cols-3 gap-3 font-numeric">
        <div>
          <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">Merma de Tueste</span>
          <strong v-if="shrinkagePercent !== null" class="text-lg text-amber-300">
            {{ shrinkagePercent }}%
          </strong>
          <span v-else class="text-xs text-silver-muted">—</span>
          <p v-if="shrinkagePercent !== null" class="text-[10.5px] text-silver-muted">
            {{ form.green_weight_kg }} kg &rarr; {{ form.roasted_weight_kg }} kg
          </p>
        </div>

        <div>
          <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">Costo Total Lote</span>
          <strong class="text-lg text-on-surface">{{ formatMxn(totalCost) }}</strong>
        </div>

        <div class="sm:text-right">
          <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-primary block">Costo Real / kg Final</span>
          <strong class="text-2xl text-primary">{{ formatMxn(costPerKg) }}</strong>
          <p class="text-[10px] text-silver-muted">Se aplicará al empacar bolsas</p>
        </div>
      </div>

      <!-- Sincronización con Gastos -->
      <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/25 space-y-3">
        <label class="inline-flex items-center gap-2.5 text-xs text-on-surface cursor-pointer">
          <input
            v-model="form.also_record_expense"
            type="checkbox"
            class="rounded border-outline-variant bg-surface-container-lowest text-primary focus:ring-primary"
          />
          <span>
            {{ editingLot?.business_expense_id ? 'Mantener y actualizar gasto vinculado en' : 'Registrar también automáticamente en' }}
            <strong>Gastos (Café)</strong>
            <span class="font-numeric text-primary ml-1">({{ formatMxn(totalCost) }})</span>
          </span>
        </label>
        <div v-if="form.also_record_expense" class="max-w-xs">
          <BaseSelect
            v-model="form.payment_method"
            label="Método de Pago"
            size="sm"
            :options="paymentMethodOptions"
          />
        </div>
      </div>

      <BaseField
        v-model="form.notes"
        label="Notas (opcional)"
        placeholder="Ej. Productor, finca o tostador"
      />
    </form>

    <template #footer>
      <button type="button" class="theme-btn-secondary px-5 py-2.5 text-xs" @click="$emit('close')">
        Cancelar
      </button>
      <button type="submit" :form="formId" :disabled="isSubmitting" class="theme-btn-primary px-6 py-2.5 text-xs">
        {{ isSubmitting ? 'Guardando...' : editingLot ? 'Guardar Cambios' : 'Guardar Lote' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseField from '~/components/ui/BaseField.vue'
import BaseModal from '~/components/ui/BaseModal.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import type { AdminProductionCoffeeLot } from '~/types/shop'

const props = defineProps<{
  open: boolean
  editingLot?: AdminProductionCoffeeLot | null
}>()

const emit = defineEmits<{
  close: []
  created: [payload: { message: string; lot_id: number }]
}>()

const api = useApi()
const formId = `coffee-lot-form-${useId()}`
const isSubmitting = ref(false)
const errorMsg = ref<string | null>(null)
const lotCodeManuallyEdited = ref(false)
const showProrationCalc = ref(false)

const prorationForm = reactive({
  total_charge_mxn: '' as string | number,
  total_order_kg: '' as string | number,
})

const categoryOptions = [
  { value: 'Premium', label: 'Café Molido Premium' },
  { value: 'Premium en Grano', label: 'Café Premium en Grano' },
  { value: 'Tradicional', label: 'Café Tradicional' },
]

const paymentMethodOptions = [
  { value: 'transfer', label: 'Transferencia' },
  { value: 'cash', label: 'Efectivo' },
  { value: 'card', label: 'Tarjeta' },
]

const form = reactive({
  category_label: 'Premium',
  received_at: new Date().toISOString().slice(0, 10),
  lot_code: '',
  green_weight_kg: '' as string | number,
  roasted_weight_kg: 7 as string | number,
  green_total_cost_mxn: 0 as string | number,
  extra_cost_mxn: 0 as string | number,
  also_record_expense: true,
  payment_method: 'transfer',
  notes: '',
})

function dateIsoToLotCode(iso: string): string {
  const parts = iso.split('-')
  if (parts.length !== 3) return ''
  return `${parts[2]}${parts[1]}${parts[0]}`
}

function onLotCodeInput(raw: string | number) {
  lotCodeManuallyEdited.value = true
  form.lot_code = String(raw).replace(/\D/g, '').slice(0, 8)
}

const totalCost = computed(() =>
  Math.round((Number(form.green_total_cost_mxn || 0) + Number(form.extra_cost_mxn || 0)) * 100) / 100
)

const costPerKg = computed(() => {
  const roasted = Number(form.roasted_weight_kg || 0)
  if (roasted <= 0) return 0
  return Math.round((totalCost.value / roasted) * 100) / 100
})

const shrinkagePercent = computed(() => {
  const green = Number(form.green_weight_kg || 0)
  const roasted = Number(form.roasted_weight_kg || 0)
  if (green <= 0 || roasted <= 0) return null
  return Math.round(((green - roasted) / green) * 1000) / 10
})

const prorationRatePerKg = computed(() => {
  const charge = Number(prorationForm.total_charge_mxn || 0)
  const totalKg = Number(prorationForm.total_order_kg || 0)
  if (charge <= 0 || totalKg <= 0) return 0
  return Math.round((charge / totalKg) * 100) / 100
})

const proratedExtraForLot = computed(() => {
  const charge = Number(prorationForm.total_charge_mxn || 0)
  const totalKg = Number(prorationForm.total_order_kg || 0)
  const lotKg = Number(form.roasted_weight_kg || 0)
  if (charge <= 0 || totalKg <= 0 || lotKg <= 0) return 0
  return Math.round(((charge / totalKg) * lotKg) * 100) / 100
})

const isProrationTotalTooSmall = computed(() => {
  const totalKg = Number(prorationForm.total_order_kg || 0)
  const lotKg = Number(form.roasted_weight_kg || 0)
  return totalKg > 0 && lotKg > 0 && totalKg < lotKg
})

const canApplyProration = computed(() =>
  Number(prorationForm.total_charge_mxn || 0) > 0 &&
  Number(prorationForm.total_order_kg || 0) > 0 &&
  Number(form.roasted_weight_kg || 0) > 0 &&
  !isProrationTotalTooSmall.value
)

function applyProratedCost() {
  if (!canApplyProration.value) return
  form.extra_cost_mxn = proratedExtraForLot.value
  showProrationCalc.value = false
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

watch(() => form.received_at, (newDate) => {
  if (!lotCodeManuallyEdited.value && newDate) {
    form.lot_code = dateIsoToLotCode(newDate)
  }
})

watch(() => props.open, (isOpen) => {
  if (!isOpen) return
  errorMsg.value = null
  showProrationCalc.value = false
  prorationForm.total_charge_mxn = ''
  prorationForm.total_order_kg = ''

  if (props.editingLot) {
    const lot = props.editingLot
    form.category_label = lot.category_label || 'Premium'
    form.received_at = lot.received_at || new Date().toISOString().slice(0, 10)
    form.lot_code = lot.lot_code || dateIsoToLotCode(form.received_at)
    lotCodeManuallyEdited.value = lot.lot_code !== dateIsoToLotCode(lot.received_at)
    form.green_weight_kg = lot.green_weight_kg !== null && lot.green_weight_kg !== undefined ? lot.green_weight_kg : ''
    form.roasted_weight_kg = lot.roasted_weight_kg
    form.green_total_cost_mxn = lot.green_total_cost_mxn
    form.extra_cost_mxn = lot.extra_cost_mxn ?? 0
    form.also_record_expense = Boolean(lot.business_expense_id)
    form.payment_method = lot.expense_payment_method || 'transfer'
    form.notes = lot.notes ?? ''
    return
  }

  lotCodeManuallyEdited.value = false
  form.category_label = 'Premium'
  form.received_at = new Date().toISOString().slice(0, 10)
  form.lot_code = dateIsoToLotCode(form.received_at)
  form.green_weight_kg = ''
  form.roasted_weight_kg = ''
  form.green_total_cost_mxn = ''
  form.extra_cost_mxn = 0
  form.also_record_expense = true
  form.payment_method = 'transfer'
  form.notes = ''
})

async function submit() {
  if (!/^\d{8}$/.test(form.lot_code)) {
    errorMsg.value = 'El lote debe tener exactamente 8 dígitos en formato ddmmaaaa (ej. 28122026).'
    return
  }
  if (Number(form.roasted_weight_kg || 0) <= 0) {
    errorMsg.value = 'Indica cuántos kg finales recibiste del lote.'
    return
  }

  isSubmitting.value = true
  errorMsg.value = null
  try {
    const payload = {
      category_label: form.category_label,
      received_at: form.received_at,
      lot_code: form.lot_code,
      green_weight_kg: form.green_weight_kg !== '' ? Number(form.green_weight_kg) : null,
      roasted_weight_kg: Number(form.roasted_weight_kg),
      green_total_cost_mxn: Number(form.green_total_cost_mxn || 0),
      extra_cost_mxn: Number(form.extra_cost_mxn || 0),
      also_record_expense: form.also_record_expense,
      payment_method: form.payment_method,
      notes: form.notes || null,
    }

    const res = props.editingLot
      ? await api.patch<{ message: string; lot: { id: number } }>(
          `/admin/inventory-panel/lots/${props.editingLot.id}`,
          payload
        )
      : await api.post<{ message: string; lot: { id: number } }>(
          '/admin/inventory-panel/lots',
          payload
        )

    emit('created', { message: res.message, lot_id: res.lot.id })
    emit('close')
  } catch (err: any) {
    errorMsg.value =
      err?.data?.message || (props.editingLot ? 'Error al actualizar el lote de café.' : 'Error al registrar el lote de café.')
  } finally {
    isSubmitting.value = false
  }
}
</script>
