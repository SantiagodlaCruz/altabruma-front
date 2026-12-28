<template>
  <BaseModal
    :open="open"
    eyebrow="Operación Interna"
    title="Registrar Gasto o Movimiento"
    max-width="lg"
    @close="$emit('close')"
  >
    <form :id="formId" class="space-y-4" @submit.prevent="submit">
      <div v-if="errorMsg" class="px-4 py-2.5 rounded-lg border border-error/40 bg-error-container/25 text-xs text-error">
        {{ errorMsg }}
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <BaseSelect
          v-model="form.entry_type"
          label="Tipo de Movimiento"
          :options="entryTypeOptions"
        />
        <BaseSelect
          v-model="form.category"
          label="Categoría"
          :options="categoryOptions"
        />
      </div>

      <BaseField
        v-model="form.description"
        label="Descripción"
        placeholder="Ej. Compra de etiquetas / Uber entrega / Pago pauta"
        required
      />

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BaseField
          v-model="form.amount_mxn"
          label="Monto (MXN)"
          type="number"
          step="0.01"
          min="0.01"
          required
        />
        <BaseField
          v-model="form.spent_at"
          label="Fecha"
          type="date"
          required
        />
        <BaseSelect
          v-model="form.payment_method"
          label="Método"
          :options="paymentMethodOptions"
        />
      </div>

      <BaseField
        v-model="form.responsible_label"
        label="Responsable"
        placeholder="Nombre del responsable"
      />

      <BaseField
        v-model="form.notes"
        label="Notas (opcional)"
        type="textarea"
        :rows="2"
      />
    </form>

    <template #footer>
      <button type="button" class="theme-btn-secondary px-5 py-2.5 text-xs" @click="$emit('close')">
        Cancelar
      </button>
      <button type="submit" :form="formId" :disabled="isSubmitting" class="theme-btn-primary px-6 py-2.5 text-xs">
        {{ isSubmitting ? 'Guardando...' : 'Guardar Movimiento' }}
      </button>
    </template>
  </BaseModal>
</template>

<script setup lang="ts">
import BaseField from '~/components/ui/BaseField.vue'
import BaseModal from '~/components/ui/BaseModal.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'

const props = defineProps<{
  open: boolean
  defaultResponsible: string
}>()

const emit = defineEmits<{
  close: []
  created: [message: string]
}>()

const api = useApi()
const formId = `expense-form-${useId()}`
const isSubmitting = ref(false)
const errorMsg = ref<string | null>(null)

const entryTypeOptions = [
  { value: 'expense', label: 'Gasto Operativo' },
  { value: 'capital_contribution', label: 'Aporte de Capital (Opcional)' },
  { value: 'withdrawal', label: 'Retiro' },
]

const categoryOptions = [
  { value: 'cafe', label: 'Café' },
  { value: 'insumos', label: 'Insumos' },
  { value: 'pasajes', label: 'Pasajes' },
  { value: 'equipo', label: 'Equipo' },
  { value: 'envios', label: 'Envíos' },
  { value: 'digital', label: 'Digital' },
  { value: 'otros', label: 'Otros' },
]

const paymentMethodOptions = [
  { value: 'cash', label: 'Efectivo' },
  { value: 'transfer', label: 'Transferencia' },
  { value: 'card', label: 'Tarjeta' },
]

const form = reactive({
  spent_at: new Date().toISOString().slice(0, 10),
  entry_type: 'expense' as 'expense' | 'capital_contribution' | 'withdrawal',
  category: 'cafe',
  description: '',
  amount_mxn: 0,
  payment_method: 'cash' as 'cash' | 'transfer' | 'card',
  responsible_label: '',
  notes: '',
})

watch(
  () => props.open,
  (isOpen) => {
    if (!isOpen) return
    errorMsg.value = null
    form.spent_at = new Date().toISOString().slice(0, 10)
    form.entry_type = 'expense'
    form.category = 'cafe'
    form.description = ''
    form.amount_mxn = 0
    form.payment_method = 'cash'
    form.responsible_label = props.defaultResponsible || 'Admin'
    form.notes = ''
  }
)

async function submit() {
  isSubmitting.value = true
  errorMsg.value = null
  try {
    await api.post('/admin/finance/expenses', form)
    emit('created', 'Movimiento registrado correctamente.')
    emit('close')
  } catch (err: any) {
    errorMsg.value = err?.data?.message || 'Error al registrar movimiento.'
  } finally {
    isSubmitting.value = false
  }
}
</script>
