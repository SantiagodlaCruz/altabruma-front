<template>
  <BaseModal
    :open="open"
    eyebrow="Inventario"
    title="Ajuste o Salida de Stock"
    max-width="md"
    @close="$emit('close')"
  >
    <form :id="formId" class="space-y-4" @submit.prevent="submit">
      <div v-if="errorMsg" class="px-4 py-2.5 rounded-lg border border-error/40 bg-error-container/25 text-xs text-error">
        {{ errorMsg }}
      </div>

      <BaseSelect
        v-model="form.inventory_item_id"
        label="Artículo"
        required
        :options="itemOptions"
      />

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BaseSelect
          v-model="form.direction"
          label="Operación"
          :options="directionOptions"
        />
        <BaseField
          v-model="form.quantity"
          label="Cantidad"
          type="number"
          step="0.01"
          min="0"
          required
        />
      </div>

      <BaseSelect
        v-model="form.reason"
        label="Motivo"
        :options="reasonOptions"
      />

      <BaseField
        v-model="form.notes"
        label="Notas"
        placeholder="Ej. Conteo físico mensual"
      />
    </form>

    <template #footer>
      <button type="button" class="theme-btn-secondary px-5 py-2.5 text-xs" @click="$emit('close')">
        Cancelar
      </button>
      <button type="submit" :form="formId" :disabled="isSubmitting" class="theme-btn-primary px-6 py-2.5 text-xs">
        {{ isSubmitting ? 'Aplicando...' : 'Aplicar Ajuste' }}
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
  initialItemId?: number | null
}>()

const emit = defineEmits<{
  close: []
  created: [message: string]
}>()

const api = useApi()
const formId = `inv-adjust-form-${useId()}`
const isSubmitting = ref(false)
const errorMsg = ref<string | null>(null)

const directionOptions = [
  { value: 'out', label: 'Salida (-)' },
  { value: 'in', label: 'Entrada (+)' },
  { value: 'set', label: 'Fijar exacto (=)' },
]

const reasonOptions = [
  { value: 'manual_adjustment', label: 'Ajuste manual / Corrección' },
  { value: 'waste_shrinkage', label: 'Merma / Desperdicio' },
  { value: 'return_restock', label: 'Devolución / Reingreso' },
]

const itemOptions = computed(() => {
  const pres = (props.overview?.presentations || [])
    .filter((p) => p.inventory_item_id !== null)
    .map((p) => ({
      value: p.inventory_item_id as number,
      label: `${p.display_name} (Actual: ${p.stock_on_hand})`,
    }))
  const sup = (props.overview?.supplies_and_bulk || []).map((s) => ({
    value: s.inventory_item_id,
    label: `${s.name} (Actual: ${s.stock_on_hand})`,
  }))
  return [...pres, ...sup]
})

const form = reactive({
  inventory_item_id: 0,
  direction: 'out' as 'out' | 'in' | 'set',
  quantity: 1,
  reason: 'manual_adjustment' as 'manual_adjustment' | 'waste_shrinkage' | 'return_restock',
  notes: '',
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    errorMsg.value = null
    form.inventory_item_id = props.initialItemId || props.overview?.presentations[0]?.inventory_item_id || 0
    form.direction = 'out'
    form.quantity = 1
    form.reason = 'manual_adjustment'
    form.notes = ''
  }
)

async function submit() {
  isSubmitting.value = true
  errorMsg.value = null
  try {
    const res = await api.post<{ message: string }>('/admin/inventory-panel/adjustments', form)
    emit('created', res.message)
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.data?.message || 'Error al aplicar ajuste.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
