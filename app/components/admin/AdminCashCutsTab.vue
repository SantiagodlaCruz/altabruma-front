<template>
  <section class="space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
      <!-- 1. Inicio de Caja (estado confirmado para todo el equipo admin) -->
      <div
        class="theme-card p-6 space-y-4"
        :class="openingBalance?.is_configured ? 'border-emerald-500/35' : 'border-amber-500/40'"
      >
        <div class="flex items-start justify-between gap-2 border-b border-outline-variant/20 pb-3">
          <div class="space-y-1">
            <span
              class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold"
              :class="
                openingBalance?.is_configured
                  ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                  : 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
              "
            >
              <span class="material-symbols-outlined text-[13px]">
                {{ openingBalance?.is_configured ? 'verified' : 'pending' }}
              </span>
              <span>{{ openingBalance?.is_configured ? 'Configurado' : 'Sin configurar' }}</span>
            </span>
            <h2 class="font-headline-md text-lg text-on-surface pt-1">Saldo Inicial del Negocio</h2>
          </div>

          <button
            v-if="openingBalance?.is_configured && !isEditingOpening"
            type="button"
            class="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline shrink-0"
            @click="startEditOpening"
          >
            <span class="material-symbols-outlined text-sm">edit</span>
            <span>Editar</span>
          </button>
        </div>

        <!-- Vista confirmada (solo lectura) para cualquier admin -->
        <div v-if="openingBalance?.is_configured && !isEditingOpening" class="space-y-4">
          <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-2.5">
            <div>
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
                Total inicial registrado
              </span>
              <span class="font-numeric text-3xl font-semibold text-primary block">
                {{ formatMxn(openingBalance.amount_mxn) }}
              </span>
            </div>
            <div class="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant/15 text-[11px] font-numeric">
              <div>
                <span class="text-outline block text-[9.5px] font-label-caps uppercase">Banco / Digital</span>
                <strong class="text-on-surface">{{ formatMxn(openingBalance.bank_amount_mxn) }}</strong>
              </div>
              <div>
                <span class="text-outline block text-[9.5px] font-label-caps uppercase">Efectivo</span>
                <strong class="text-on-surface">{{ formatMxn(openingBalance.cash_amount_mxn) }}</strong>
              </div>
            </div>
            <p class="text-[11px] text-silver-muted font-numeric pt-1">
              Vigente desde: <strong class="text-on-surface">{{ openingBalance.effective_date }}</strong>
            </p>
          </div>

          <p v-if="openingBalance.notes" class="text-xs text-silver-muted italic">
            "{{ openingBalance.notes }}"
          </p>

          <div class="pt-3 border-t border-outline-variant/20 space-y-1 text-[11px] text-silver-muted">
            <p class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-sm text-emerald-400">person</span>
              <span>Registrado por <strong class="text-on-surface">{{ openingBalance.updated_by_name || 'Administrador' }}</strong></span>
            </p>
            <p v-if="openingBalance.updated_at" class="flex items-center gap-1.5 font-numeric">
              <span class="material-symbols-outlined text-sm text-outline">schedule</span>
              <span>{{ formatDateTime(openingBalance.updated_at) }}</span>
            </p>
          </div>
        </div>

        <!-- Formulario (solo cuando no se ha configurado o al dar clic en Editar) -->
        <form v-else class="space-y-3.5" @submit.prevent="saveOpeningBalance">
          <p v-if="!openingBalance?.is_configured" class="text-xs text-silver-muted">
            Nadie ha definido el monto inicial todavía. Captúralo una vez y cualquier admin podrá verlo confirmado.
          </p>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <BaseField
              v-model="openingForm.bank_amount_mxn"
              label="Banco / Digital (MXN)"
              type="number"
              step="0.01"
              min="0"
              size="sm"
            />
            <BaseField
              v-model="openingForm.cash_amount_mxn"
              label="Efectivo en mano (MXN)"
              type="number"
              step="0.01"
              min="0"
              size="sm"
            />
          </div>
          <p class="text-[11px] text-silver-muted font-numeric">
            Total inicial: <strong class="text-primary">{{ formatMxn(Number(openingForm.bank_amount_mxn || 0) + Number(openingForm.cash_amount_mxn || 0)) }}</strong>
          </p>
          <BaseField
            v-model="openingForm.effective_date"
            label="Fecha Efectiva"
            type="date"
            size="sm"
            required
          />
          <BaseField
            v-model="openingForm.notes"
            label="Notas"
            size="sm"
            placeholder="Ej. Fondo inicial en efectivo y cuenta"
          />

          <div class="flex items-center gap-2 pt-1">
            <button
              v-if="openingBalance?.is_configured"
              type="button"
              class="theme-btn-secondary flex-1 py-2 text-xs"
              @click="cancelEditOpening"
            >
              Cancelar
            </button>
            <button type="submit" :disabled="isSavingOpening" class="theme-btn-primary flex-1 py-2.5 text-xs">
              {{ isSavingOpening ? 'Guardando...' : 'Guardar Saldo Inicial' }}
            </button>
          </div>
        </form>
      </div>

      <!-- 2. Nuevo Corte de Caja (flujo de 1 paso con cálculo automático) -->
      <div class="theme-card p-6 space-y-5 lg:col-span-2 border-primary/25">
        <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-outline-variant/20 pb-3">
          <div>
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
              Conciliación de 1 paso
            </span>
            <h2 class="font-headline-md text-lg text-on-surface">Hacer Cierre / Conciliación</h2>
          </div>

          <!-- 3 botones rápidos -->
          <div class="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container-lowest border border-outline-variant/25">
            <button
              v-for="mode in cutModes"
              :key="mode.key"
              type="button"
              class="px-3 py-1.5 rounded-md font-label-caps text-[10.5px] uppercase tracking-wider transition-colors"
              :class="
                cutForm.cut_type === mode.key
                  ? 'bg-primary text-on-primary font-semibold'
                  : 'text-silver-muted hover:text-on-surface'
              "
              @click="selectCutMode(mode.key)"
            >
              {{ mode.label }}
            </button>
          </div>
        </div>

        <!-- Rango visible claro (inputs solo si elige "Otro rango") -->
        <div v-if="cutForm.cut_type !== 'custom'" class="text-xs text-silver-muted font-numeric flex items-center gap-2">
          <span class="material-symbols-outlined text-base text-primary">date_range</span>
          <span>Periodo del corte: <strong class="text-on-surface">{{ cutForm.period_start }}</strong> al <strong class="text-on-surface">{{ cutForm.period_end }}</strong></span>
        </div>
        <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <BaseField v-model="cutForm.period_start" label="Desde" type="date" size="sm" />
          <BaseField v-model="cutForm.period_end" label="Hasta" type="date" size="sm" />
        </div>

        <!-- Cálculo automático compacto -->
        <div v-if="isLoadingPreview" class="p-6 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-center text-xs text-silver-muted">
          Calculando movimientos del periodo...
        </div>

        <div v-else-if="cutPreview" class="space-y-4">
          <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <!-- Arranca con -->
            <div class="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <div class="flex items-center justify-between gap-2">
                <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline">Arranca con</span>
                <button
                  type="button"
                  class="text-[10px] text-primary hover:underline"
                  @click="showOpeningOverride = !showOpeningOverride"
                >
                  {{ showOpeningOverride ? 'Auto' : 'Ajustar' }}
                </button>
              </div>
              <p class="font-numeric text-lg font-semibold text-on-surface">
                {{ formatMxn(cutPreview.opening_balance_mxn) }}
              </p>
              <p class="text-[10.5px] text-silver-muted">
                {{
                  cutPreview.opening_source === 'previous_cut'
                    ? `Heredado de ${cutPreview.previous_cut_number}`
                    : cutPreview.opening_source === 'manual_override'
                      ? 'Ajustado manualmente'
                      : 'Desde inicio de caja'
                }}
              </p>
            </div>

            <!-- Entradas -->
            <div class="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">+ Entradas cobradas</span>
              <p class="font-numeric text-lg font-semibold text-emerald-400">
                +{{ formatMxn(totalInflows) }}
              </p>
              <p class="text-[10.5px] text-silver-muted font-numeric">
                Online {{ formatMxn(cutPreview.online_revenue_mxn) }} &middot; Directa {{ formatMxn(cutPreview.direct_sales_revenue_mxn) }}
                <span v-if="cutPreview.capital_contributions_mxn > 0"> &middot; Aportes {{ formatMxn(cutPreview.capital_contributions_mxn) }}</span>
              </p>
            </div>

            <!-- Salidas -->
            <div class="p-3.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">- Salidas</span>
              <p class="font-numeric text-lg font-semibold text-error">
                -{{ formatMxn(totalOutflows) }}
              </p>
              <p class="text-[10.5px] text-silver-muted font-numeric">
                Gastos {{ formatMxn(cutPreview.total_expenses_mxn) }}
                <span v-if="cutPreview.withdrawals_mxn > 0"> &middot; Retiros {{ formatMxn(cutPreview.withdrawals_mxn) }}</span>
              </p>
            </div>
          </div>

          <!-- Override opcional solo si el usuario da clic en "Ajustar" -->
          <div v-if="showOpeningOverride" class="p-3 rounded-lg bg-surface-container-lowest border border-primary/25 flex flex-col sm:flex-row sm:items-end gap-3">
            <div class="flex-1">
              <BaseField
                v-model="cutForm.opening_balance_mxn"
                label="Saldo inicial manual para este corte (MXN)"
                type="number"
                step="0.01"
                min="0"
                size="sm"
                placeholder="Deja vacío para automático"
              />
            </div>
            <button type="button" class="theme-btn-secondary px-4 py-2 text-xs shrink-0" @click="fetchPreview">
              Recalcular
            </button>
          </div>

          <!-- Resultado esperado + Real contado -->
          <div class="p-4 sm:p-5 rounded-xl bg-surface-container-lowest border border-primary/35 space-y-4">
            <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="space-y-1.5">
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
                  Debería haber en el fondo
                </span>
                <span class="font-numeric text-3xl font-semibold text-primary block">
                  {{ formatMxn(cutPreview.expected_balance_mxn) }}
                </span>
                <div class="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10.5px] text-silver-muted font-numeric">
                  <span>Mov. Banco / Digital: <strong :class="cutPreview.bank_net_mxn >= 0 ? 'text-emerald-400' : 'text-error'">{{ cutPreview.bank_net_mxn >= 0 ? '+' : '' }}{{ formatMxn(cutPreview.bank_net_mxn) }}</strong></span>
                  <span>Mov. Efectivo: <strong :class="cutPreview.cash_net_mxn >= 0 ? 'text-emerald-400' : 'text-error'">{{ cutPreview.cash_net_mxn >= 0 ? '+' : '' }}{{ formatMxn(cutPreview.cash_net_mxn) }}</strong></span>
                </div>
                <p v-if="cutPreview.pending_payments_mxn > 0" class="text-[10.5px] text-amber-300 font-numeric">
                  {{ formatMxn(cutPreview.pending_payments_mxn) }} pendientes de cobro (no incluidos)
                </p>
              </div>

              <div class="w-full sm:w-56 space-y-1.5">
                <BaseField
                  v-model="cutForm.actual_counted_mxn"
                  label="¿Cuánto contaste realmente? (MXN)"
                  type="number"
                  step="0.01"
                  size="md"
                  align="right"
                />
                <div class="flex justify-end">
                  <span
                    class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-semibold font-numeric"
                    :class="
                      cutLiveDiffStatus === 'balanced'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : cutLiveDiffStatus === 'surplus'
                          ? 'bg-primary/15 text-primary border border-primary/35'
                          : 'bg-error-container/30 text-error border border-error/35'
                    "
                  >
                    <span>{{ cutLiveDiffLabel }}</span>
                    <span v-if="cutLiveDiffStatus !== 'balanced'">({{ cutLiveDiff >= 0 ? '+' : '' }}{{ formatMxn(cutLiveDiff) }})</span>
                  </span>
                </div>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-3 pt-3 border-t border-outline-variant/20">
              <div class="flex-1">
                <BaseField
                  v-model="cutForm.notes"
                  size="sm"
                  placeholder="Nota opcional (ej. efectivo + banco cuadrado)"
                />
              </div>
              <button
                type="button"
                :disabled="isSavingCut"
                class="theme-btn-primary px-6 py-2.5 text-xs shrink-0"
                @click="saveCashCut"
              >
                <span class="material-symbols-outlined text-base">check_circle</span>
                <span>{{ isSavingCut ? 'Cerrando...' : 'Cerrar Corte' }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Historial de Cortes -->
    <div class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
        <h3 class="font-headline-md text-lg text-on-surface">Historial de Cierres</h3>
        <span class="text-xs text-outline font-numeric">{{ cuts.length }} registro(s)</span>
      </div>
      <div v-if="cuts.length === 0" class="p-10 text-center text-sm text-silver-muted">
        Aún no se han guardado cortes de caja. El saldo real contado de cada corte se heredará automáticamente en el siguiente periodo.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-3 px-4">Folio / Tipo</th>
              <th class="py-3 px-3">Periodo</th>
              <th class="py-3 px-3 text-right">Inicial</th>
              <th class="py-3 px-3 text-right">Esperado</th>
              <th class="py-3 px-3 text-right">Real</th>
              <th class="py-3 px-3 text-right">Diferencia</th>
              <th class="py-3 px-3">Estado</th>
              <th class="py-3 px-3">Cerró</th>
              <th class="py-3 px-4 text-right"></th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr v-for="cut in cuts" :key="cut.id" class="hover:bg-surface-container-high/25">
              <td class="py-3 px-4">
                <p class="font-numeric font-semibold text-primary">{{ cut.cut_number }}</p>
                <p class="text-[10.5px] text-outline">{{ cut.cut_type_label }}</p>
              </td>
              <td class="py-3 px-3 font-numeric text-silver">{{ cut.period_start }} &rarr; {{ cut.period_end }}</td>
              <td class="py-3 px-3 text-right font-numeric text-silver">{{ formatMxn(cut.opening_balance_mxn) }}</td>
              <td class="py-3 px-3 text-right font-numeric text-on-surface">{{ formatMxn(cut.expected_balance_mxn) }}</td>
              <td class="py-3 px-3 text-right font-numeric font-semibold text-primary">{{ formatMxn(cut.actual_counted_mxn) }}</td>
              <td
                class="py-3 px-3 text-right font-numeric"
                :class="cut.status === 'balanced' ? 'text-emerald-400' : cut.status === 'surplus' ? 'text-primary' : 'text-error'"
              >
                {{ cut.difference_mxn >= 0 ? '+' : '' }}{{ formatMxn(cut.difference_mxn) }}
              </td>
              <td class="py-3 px-3">
                <span
                  class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase"
                  :class="
                    cut.status === 'balanced'
                      ? 'bg-emerald-500/15 text-emerald-400'
                      : cut.status === 'surplus'
                        ? 'bg-primary/15 text-primary'
                        : 'bg-error-container/30 text-error'
                  "
                >
                  {{ cut.status_label }}
                </span>
              </td>
              <td class="py-3 px-3 text-silver-muted">{{ cut.closed_by_name || 'Admin' }}</td>
              <td class="py-3 px-4 text-right">
                <button
                  type="button"
                  class="text-outline hover:text-error transition-colors"
                  title="Eliminar corte"
                  @click="deleteCashCut(cut)"
                >
                  <span class="material-symbols-outlined text-lg">delete</span>
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import BaseField from '~/components/ui/BaseField.vue'
import type { AdminCashCut, AdminCashCutPreview, AdminOpeningBalanceConfig } from '~/types/shop'

const emit = defineEmits<{
  updated: []
  notify: [payload: { message: string; type: 'success' | 'error' }]
}>()

const api = useApi()

const openingBalance = ref<AdminOpeningBalanceConfig | null>(null)
const cuts = ref<AdminCashCut[]>([])
const cutPreview = ref<AdminCashCutPreview | null>(null)

const isEditingOpening = ref(false)
const isSavingOpening = ref(false)
const isLoadingPreview = ref(false)
const isSavingCut = ref(false)
const showOpeningOverride = ref(false)

const openingForm = reactive({
  bank_amount_mxn: 0,
  cash_amount_mxn: 0,
  effective_date: todayIso(),
  notes: 'Saldo inicial del negocio',
})

const cutModes: Array<{ key: 'weekly' | 'monthly' | 'custom'; label: string }> = [
  { key: 'weekly', label: 'Esta Semana' },
  { key: 'monthly', label: 'Este Mes' },
  { key: 'custom', label: 'Otro Rango' },
]

const cutForm = reactive({
  cut_type: 'weekly' as 'weekly' | 'monthly' | 'custom',
  period_start: startOfWeekIso(),
  period_end: todayIso(),
  opening_balance_mxn: '' as string | number,
  actual_counted_mxn: 0,
  notes: '',
})

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function startOfWeekIso(): string {
  const d = new Date()
  const day = d.getDay()
  const diff = d.getDate() - day + (day === 0 ? -6 : 1)
  d.setDate(diff)
  return d.toISOString().slice(0, 10)
}

function startOfMonthIso(): string {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

const totalInflows = computed(() => {
  if (!cutPreview.value) return 0
  return (
    cutPreview.value.online_revenue_mxn +
    cutPreview.value.direct_sales_revenue_mxn +
    cutPreview.value.capital_contributions_mxn
  )
})

const totalOutflows = computed(() => {
  if (!cutPreview.value) return 0
  return cutPreview.value.total_expenses_mxn + cutPreview.value.withdrawals_mxn
})

const cutLiveDiff = computed(() => {
  if (!cutPreview.value) return 0
  return Math.round((Number(cutForm.actual_counted_mxn || 0) - cutPreview.value.expected_balance_mxn) * 100) / 100
})

const cutLiveDiffStatus = computed(() => {
  if (Math.abs(cutLiveDiff.value) < 0.01) return 'balanced'
  return cutLiveDiff.value > 0 ? 'surplus' : 'shortage'
})

const cutLiveDiffLabel = computed(() => {
  if (cutLiveDiffStatus.value === 'balanced') return 'Cuadrada'
  return cutLiveDiffStatus.value === 'surplus' ? 'Sobrante' : 'Faltante'
})

async function fetchCashCuts() {
  const res = await api.get<{ opening_balance: AdminOpeningBalanceConfig; cuts: AdminCashCut[] }>('/admin/finance/cash-cuts')
  openingBalance.value = res.opening_balance
  cuts.value = res.cuts
  openingForm.bank_amount_mxn = res.opening_balance.bank_amount_mxn
  openingForm.cash_amount_mxn = res.opening_balance.cash_amount_mxn
  openingForm.effective_date = res.opening_balance.effective_date
  openingForm.notes = res.opening_balance.notes
}

async function fetchPreview() {
  if (!cutForm.period_start || !cutForm.period_end || cutForm.period_start > cutForm.period_end) {
    return
  }
  isLoadingPreview.value = true
  try {
    const query: Record<string, string> = {
      period_start: cutForm.period_start,
      period_end: cutForm.period_end,
    }
    if (showOpeningOverride.value && cutForm.opening_balance_mxn !== '' && cutForm.opening_balance_mxn !== null) {
      query.opening_balance_mxn = String(cutForm.opening_balance_mxn)
    }
    const res = await api.get<{ preview: AdminCashCutPreview }>('/admin/finance/cash-cuts/preview', { query })
    cutPreview.value = res.preview
    cutForm.actual_counted_mxn = res.preview.expected_balance_mxn
  } catch (err: any) {
    emit('notify', { message: err?.data?.message || 'Error al calcular el corte de caja.', type: 'error' })
  } finally {
    isLoadingPreview.value = false
  }
}

function selectCutMode(mode: 'weekly' | 'monthly' | 'custom') {
  cutForm.cut_type = mode
  if (mode === 'weekly') {
    cutForm.period_start = startOfWeekIso()
    cutForm.period_end = todayIso()
  } else if (mode === 'monthly') {
    cutForm.period_start = startOfMonthIso()
    cutForm.period_end = todayIso()
  }
  fetchPreview()
}

function startEditOpening() {
  if (!openingBalance.value) return
  openingForm.bank_amount_mxn = openingBalance.value.bank_amount_mxn
  openingForm.cash_amount_mxn = openingBalance.value.cash_amount_mxn
  openingForm.effective_date = openingBalance.value.effective_date
  openingForm.notes = openingBalance.value.notes
  isEditingOpening.value = true
}

function cancelEditOpening() {
  isEditingOpening.value = false
}

async function saveOpeningBalance() {
  isSavingOpening.value = true
  try {
    const res = await api.put<{ message: string; opening_balance: AdminOpeningBalanceConfig }>(
      '/admin/finance/opening-balance',
      {
        bank_amount_mxn: Number(openingForm.bank_amount_mxn || 0),
        cash_amount_mxn: Number(openingForm.cash_amount_mxn || 0),
        effective_date: openingForm.effective_date,
        notes: openingForm.notes,
      }
    )
    openingBalance.value = res.opening_balance
    isEditingOpening.value = false
    emit('notify', { message: res.message, type: 'success' })
    await fetchPreview()
    emit('updated')
  } catch (err: any) {
    emit('notify', { message: err?.data?.message || 'Error al guardar inicio de caja.', type: 'error' })
  } finally {
    isSavingOpening.value = false
  }
}

async function saveCashCut() {
  isSavingCut.value = true
  try {
    await api.post('/admin/finance/cash-cuts', {
      cut_type: cutForm.cut_type,
      period_start: cutForm.period_start,
      period_end: cutForm.period_end,
      opening_balance_mxn:
        showOpeningOverride.value && cutForm.opening_balance_mxn !== ''
          ? Number(cutForm.opening_balance_mxn)
          : null,
      actual_counted_mxn: Number(cutForm.actual_counted_mxn || 0),
      notes: cutForm.notes || null,
    })
    cutForm.notes = ''
    showOpeningOverride.value = false
    cutForm.opening_balance_mxn = ''
    emit('notify', { message: 'Corte de caja cerrado y guardado.', type: 'success' })
    await fetchCashCuts()
    await fetchPreview()
    emit('updated')
  } catch (err: any) {
    emit('notify', { message: err?.data?.message || 'Error al guardar corte de caja.', type: 'error' })
  } finally {
    isSavingCut.value = false
  }
}

async function deleteCashCut(cut: AdminCashCut) {
  if (!confirm(`¿Eliminar corte ${cut.cut_number}?`)) return
  try {
    await api.delete(`/admin/finance/cash-cuts/${cut.id}`)
    emit('notify', { message: `Corte ${cut.cut_number} eliminado.`, type: 'success' })
    await fetchCashCuts()
    await fetchPreview()
    emit('updated')
  } catch {
    emit('notify', { message: 'No se pudo eliminar el corte.', type: 'error' })
  }
}

watch(
  () => [cutForm.period_start, cutForm.period_end],
  () => {
    if (cutForm.cut_type === 'custom') {
      fetchPreview()
    }
  }
)

watch(showOpeningOverride, (enabled) => {
  if (!enabled) {
    cutForm.opening_balance_mxn = ''
    fetchPreview()
  }
})

async function refresh() {
  await fetchCashCuts()
  await fetchPreview()
}

defineExpose({ refresh })

onMounted(() => {
  refresh()
})
</script>
