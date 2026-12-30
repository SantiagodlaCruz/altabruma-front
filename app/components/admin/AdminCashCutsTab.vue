<template>
  <section class="space-y-6">
    <!-- 1. Saldo Inicial del Negocio (barra compacta cuando ya está configurado) -->
    <div
      v-if="openingBalance?.is_configured && !isEditingOpening"
      class="theme-card px-5 py-3.5 border-emerald-500/30 flex flex-wrap items-center justify-between gap-3"
    >
      <div class="flex flex-wrap items-center gap-3 min-w-0">
        <span class="inline-flex items-center gap-1.5 font-label-caps text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
          <span class="material-symbols-outlined text-[13px]">verified</span>
          <span>Saldo inicial</span>
        </span>
        <span class="font-numeric text-base font-semibold text-primary">
          {{ formatMxn(openingBalance.amount_mxn) }}
        </span>
        <span class="text-xs text-silver-muted font-numeric">
          Banco {{ formatMxn(openingBalance.bank_amount_mxn) }}
          &middot; Efectivo {{ formatMxn(openingBalance.cash_amount_mxn) }}
          &middot; desde {{ openingBalance.effective_date }}
        </span>
      </div>

      <button
        type="button"
        class="theme-btn-secondary px-3 py-1.5 text-[10.5px] shrink-0"
        @click="startEditOpening"
      >
        <span class="material-symbols-outlined text-sm text-primary">edit</span>
        <span>Editar</span>
      </button>
    </div>

    <!-- Formulario de configuración inicial (si aún no existe o si se pulsa Editar) -->
    <form
      v-else
      class="theme-card p-6 space-y-4"
      :class="openingBalance?.is_configured ? 'border-primary/35' : 'border-amber-500/40'"
      @submit.prevent="saveOpeningBalance"
    >
      <div class="flex items-start justify-between gap-3 border-b border-outline-variant/20 pb-3">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
            {{ openingBalance?.is_configured ? 'Editar Saldo Inicial del Negocio' : 'Configurar Saldo Inicial del Negocio' }}
          </h2>
          <p class="text-xs text-silver-muted mt-0.5">
            Registra con cuánto dinero arrancó el negocio (solo se captura una vez).
          </p>
        </div>
        <span
          v-if="!openingBalance?.is_configured"
          class="inline-flex items-center gap-1 font-label-caps text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0"
        >
          Requerido
        </span>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <BaseNumberInput
          v-model="openingForm.bank_amount_mxn"
          label="Banco / Digital (MXN)"
          size="sm"
          :min="0"
          step="0.01"
          :button-step="50"
        />
        <BaseNumberInput
          v-model="openingForm.cash_amount_mxn"
          label="Efectivo en mano (MXN)"
          size="sm"
          :min="0"
          step="0.01"
          :button-step="50"
        />
        <BaseField
          v-model="openingForm.effective_date"
          label="Fecha Efectiva"
          type="date"
          size="sm"
          required
        />
        <BaseField
          v-model="openingForm.notes"
          label="Notas (opcional)"
          size="sm"
          placeholder="Ej. Fondo inicial"
        />
      </div>

      <div class="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-outline-variant/15">
        <p class="text-xs text-silver-muted font-numeric">
          Total inicial:
          <strong class="text-primary text-sm ml-1">
            {{ formatMxn(Number(openingForm.bank_amount_mxn || 0) + Number(openingForm.cash_amount_mxn || 0)) }}
          </strong>
        </p>

        <div class="flex items-center gap-2">
          <button
            v-if="openingBalance?.is_configured"
            type="button"
            class="theme-btn-secondary px-4 py-2 text-xs"
            @click="cancelEditOpening"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isSavingOpening"
            class="theme-btn-primary px-5 py-2 text-xs"
          >
            {{ isSavingOpening ? 'Guardando...' : 'Guardar Saldo Inicial' }}
          </button>
        </div>
      </div>
    </form>

    <!-- 2. Corte Mensual Principal -->
    <div class="theme-card p-6 space-y-6 border-primary/25">
      <!-- Cabecera + Navegador de mes -->
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <h2 class="font-jakarta text-lg font-semibold tracking-tight text-on-surface">
            Corte Mensual
          </h2>
          <p class="text-xs text-silver-muted mt-0.5">
            Cierra el mes comparando el cálculo automático del sistema contra tu dinero real.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3 shrink-0">
          <span
            class="font-label-caps text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full font-semibold border"
            :class="monthStatusBadgeClass"
          >
            {{ monthStatusLabel }}
          </span>

          <div class="inline-flex items-center rounded-lg bg-surface-container-lowest border border-outline-variant/30 overflow-hidden">
            <button
              type="button"
              class="w-9 h-9 inline-flex items-center justify-center text-silver hover:text-primary hover:bg-surface-container-high/60 transition-colors"
              aria-label="Mes anterior"
              @click="shiftMonth(-1)"
            >
              <span class="material-symbols-outlined text-lg">chevron_left</span>
            </button>

            <span class="px-4 text-xs sm:text-sm font-semibold text-on-surface min-w-[140px] text-center select-none">
              {{ selectedMonthLabel }}
            </span>

            <button
              type="button"
              :disabled="isAtCurrentMonth"
              class="w-9 h-9 inline-flex items-center justify-center text-silver hover:text-primary hover:bg-surface-container-high/60 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-silver"
              aria-label="Mes siguiente"
              @click="shiftMonth(1)"
            >
              <span class="material-symbols-outlined text-lg">chevron_right</span>
            </button>
          </div>
        </div>
      </div>

      <!-- Aviso si este mes ya fue cerrado -->
      <div
        v-if="existingCutForMonth"
        class="p-5 rounded-xl bg-emerald-500/8 border border-emerald-500/35 space-y-4"
      >
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex items-center gap-2.5">
            <span class="material-symbols-outlined text-2xl text-emerald-400">check_circle</span>
            <div>
              <p class="text-sm font-semibold text-on-surface">
                {{ selectedMonthLabel }} ya está cerrado
              </p>
              <p class="text-xs text-silver-muted font-numeric">
                Folio <strong class="text-primary">{{ existingCutForMonth.cut_number }}</strong>
                &middot; Cerrado por {{ existingCutForMonth.closed_by_name || 'Administrador' }}
              </p>
            </div>
          </div>

          <span
            class="inline-block px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider border"
            :class="
              existingCutForMonth.status === 'balanced'
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                : existingCutForMonth.status === 'surplus'
                  ? 'bg-primary/15 text-primary border-primary/35'
                  : 'bg-error-container/30 text-error border-error/40'
            "
          >
            {{ existingCutForMonth.status_label }}
          </span>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 font-numeric">
          <div class="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20">
            <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">Esperado</span>
            <strong class="text-base text-on-surface">{{ formatMxn(existingCutForMonth.expected_balance_mxn) }}</strong>
          </div>
          <div class="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20">
            <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">Real contado</span>
            <strong class="text-base text-primary">{{ formatMxn(existingCutForMonth.actual_counted_mxn) }}</strong>
          </div>
          <div class="p-3.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20">
            <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">Diferencia</span>
            <strong
              class="text-base"
              :class="existingCutForMonth.status === 'balanced' ? 'text-emerald-400' : existingCutForMonth.status === 'surplus' ? 'text-primary' : 'text-error'"
            >
              {{ existingCutForMonth.difference_mxn >= 0 ? '+' : '' }}{{ formatMxn(existingCutForMonth.difference_mxn) }}
            </strong>
          </div>
        </div>

        <p v-if="existingCutForMonth.notes" class="text-xs text-silver-muted italic">
          "{{ existingCutForMonth.notes }}"
        </p>

        <p class="text-[11px] text-silver-muted">
          Usa las flechas <strong class="text-on-surface">&lsaquo; &rsaquo;</strong> arriba para revisar otro mes. Si necesitas rehacer este cierre, elimínalo en el historial de abajo.
        </p>
      </div>

      <!-- Flujo de 2 pasos cuando el mes está abierto -->
      <div v-else-if="isLoadingPreview" class="p-10 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-center text-xs text-silver-muted">
        Calculando movimientos de {{ selectedMonthLabel }}...
      </div>

      <div v-else-if="cutPreview" class="space-y-6">
        <!-- Paso 1: Ecuación visual clara del mes -->
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-5 h-5 rounded-full bg-primary/15 border border-primary/35 text-primary text-[11px] font-numeric font-semibold inline-flex items-center justify-center">
              1
            </span>
            <h3 class="font-jakarta text-sm font-semibold text-on-surface">
              Resumen de {{ selectedMonthLabel }}
            </h3>
            <span class="text-[11px] text-outline font-numeric">
              ({{ monthBounds.start }} al {{ monthBounds.end }})
            </span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <!-- Saldo inicial -->
            <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                Saldo inicial
              </span>
              <p class="font-numeric text-xl font-semibold text-on-surface">
                {{ formatMxn(cutPreview.opening_balance_mxn) }}
              </p>
              <p class="text-[11px] text-silver-muted">
                {{
                  cutPreview.opening_source === 'previous_cut'
                    ? `Del cierre ${cutPreview.previous_cut_number}`
                    : 'Saldo inicial del negocio'
                }}
              </p>
            </div>

            <!-- + Entradas cobradas -->
            <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                + Entradas cobradas
              </span>
              <p class="font-numeric text-xl font-semibold text-emerald-400">
                +{{ formatMxn(totalInflows) }}
              </p>
              <p class="text-[11px] text-silver-muted font-numeric">
                Online {{ formatMxn(cutPreview.online_revenue_mxn) }} &middot; Directas {{ formatMxn(cutPreview.direct_sales_revenue_mxn) }}
                <span v-if="cutPreview.capital_contributions_mxn > 0"> &middot; Aportes {{ formatMxn(cutPreview.capital_contributions_mxn) }}</span>
              </p>
            </div>

            <!-- − Gastos y salidas -->
            <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                &minus; Gastos y salidas
              </span>
              <p class="font-numeric text-xl font-semibold text-error">
                &minus;{{ formatMxn(totalOutflows) }}
              </p>
              <p class="text-[11px] text-silver-muted font-numeric">
                Gastos {{ formatMxn(cutPreview.total_expenses_mxn) }}
                <span v-if="(cutPreview.gateway_fees_mxn || 0) > 0"> &middot; Stripe {{ formatMxn(cutPreview.gateway_fees_mxn || 0) }}</span>
                <span v-if="cutPreview.withdrawals_mxn > 0"> &middot; Retiros {{ formatMxn(cutPreview.withdrawals_mxn) }}</span>
              </p>
            </div>

            <!-- = Saldo esperado -->
            <div class="p-4 rounded-xl bg-primary/10 border border-primary/40 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-primary block">
                = Saldo esperado
              </span>
              <p class="font-numeric text-2xl font-semibold text-primary">
                {{ formatMxn(cutPreview.expected_balance_mxn) }}
              </p>
              <p v-if="cutPreview.pending_payments_mxn > 0" class="text-[10.5px] text-amber-300 font-numeric">
                {{ formatMxn(cutPreview.pending_payments_mxn) }} por cobrar (excluidos)
              </p>
              <p v-else class="text-[11px] text-silver-muted">
                Total que debería haber
              </p>
            </div>
          </div>
        </div>

        <!-- Paso 2: Conteo real (Banco + Efectivo) -->
        <div class="space-y-3">
          <div class="flex items-center gap-2">
            <span class="w-5 h-5 rounded-full bg-primary/15 border border-primary/35 text-primary text-[11px] font-numeric font-semibold inline-flex items-center justify-center">
              2
            </span>
            <h3 class="font-jakarta text-sm font-semibold text-on-surface">
              ¿Cuánto dinero tienes realmente al cierre?
            </h3>
          </div>

          <div class="p-5 rounded-xl bg-surface-container-lowest border border-outline-variant/25 space-y-4">
            <div class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-center">
              <BaseNumberInput
                v-model="countedBank"
                label="En Banco / Cuenta (MXN)"
                size="sm"
                :min="0"
                step="0.01"
                :button-step="10"
              />

              <BaseNumberInput
                v-model="countedCash"
                label="En Efectivo (MXN)"
                size="sm"
                :min="0"
                step="0.01"
                :button-step="10"
              />

              <!-- Comparación en vivo -->
              <div class="p-3.5 rounded-lg bg-surface-container-low border border-outline-variant/25 flex items-center justify-between gap-3">
                <div>
                  <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                    Total contado
                  </span>
                  <span class="font-numeric text-lg font-semibold text-on-surface">
                    {{ formatMxn(totalCounted) }}
                  </span>
                  <button
                    v-if="cutLiveDiffStatus !== 'balanced'"
                    type="button"
                    class="block text-[10.5px] text-primary hover:underline mt-0.5"
                    @click="matchExpectedBalance"
                  >
                    Igualar al esperado
                  </button>
                </div>

                <span
                  class="inline-flex flex-col items-end px-2.5 py-1 rounded-lg text-[10.5px] font-semibold font-numeric border shrink-0"
                  :class="
                    cutLiveDiffStatus === 'balanced'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : cutLiveDiffStatus === 'surplus'
                        ? 'bg-primary/15 text-primary border-primary/35'
                        : 'bg-error-container/30 text-error border-error/40'
                  "
                >
                  <span>{{ cutLiveDiffLabel }}</span>
                  <span v-if="cutLiveDiffStatus !== 'balanced'">
                    {{ cutLiveDiff >= 0 ? '+' : '' }}{{ formatMxn(cutLiveDiff) }}
                  </span>
                </span>
              </div>
            </div>

            <div class="flex flex-col sm:flex-row gap-3 pt-3 border-t border-outline-variant/20">
              <div class="flex-1">
                <BaseField
                  v-model="cutNotes"
                  size="sm"
                  placeholder="Nota del cierre (opcional, ej. cuadrado con estado de cuenta)"
                />
              </div>

              <button
                type="button"
                :disabled="isSavingCut"
                class="theme-btn-primary px-6 py-2.5 text-xs shrink-0"
                @click="saveMonthlyCut"
              >
                <span class="material-symbols-outlined text-base">check_circle</span>
                <span>{{ isSavingCut ? 'Cerrando...' : `Cerrar ${selectedMonthLabel}` }}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 3. Historial de Cierres -->
    <div class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
        <h3 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
          Historial de Cierres Mensuales
        </h3>
        <span class="text-xs text-outline font-numeric">{{ cuts.length }} registro(s)</span>
      </div>

      <div v-if="cuts.length === 0" class="p-10 text-center space-y-1.5">
        <span class="material-symbols-outlined text-3xl text-outline">calendar_month</span>
        <p class="text-sm text-on-surface">Aún no hay cierres registrados.</p>
        <p class="text-xs text-silver-muted">
          El saldo real contado de cada mes pasará automáticamente como saldo inicial del siguiente.
        </p>
      </div>

      <div v-else class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-3 px-4">Mes</th>
              <th class="py-3 px-3">Folio</th>
              <th class="py-3 px-3 text-right">Inicial</th>
              <th class="py-3 px-3 text-right">Esperado</th>
              <th class="py-3 px-3 text-right">Real</th>
              <th class="py-3 px-3 text-right">Diferencia</th>
              <th class="py-3 px-3">Estado</th>
              <th class="py-3 px-3">Cerró</th>
              <th class="py-3 px-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr v-for="cut in cuts" :key="cut.id" class="hover:bg-surface-container-high/25 transition-colors">
              <td class="py-3.5 px-4 whitespace-nowrap">
                <p class="font-medium text-on-surface">{{ formatCutMonthLabel(cut) }}</p>
                <p class="text-[10.5px] text-outline font-numeric">{{ cut.period_start }} &rarr; {{ cut.period_end }}</p>
              </td>
              <td class="py-3.5 px-3 font-numeric font-semibold text-primary whitespace-nowrap">
                {{ cut.cut_number }}
              </td>
              <td class="py-3.5 px-3 text-right font-numeric text-silver whitespace-nowrap">
                {{ formatMxn(cut.opening_balance_mxn) }}
              </td>
              <td class="py-3.5 px-3 text-right font-numeric text-on-surface whitespace-nowrap">
                {{ formatMxn(cut.expected_balance_mxn) }}
              </td>
              <td class="py-3.5 px-3 text-right font-numeric font-semibold text-primary whitespace-nowrap">
                {{ formatMxn(cut.actual_counted_mxn) }}
              </td>
              <td
                class="py-3.5 px-3 text-right font-numeric whitespace-nowrap"
                :class="cut.status === 'balanced' ? 'text-emerald-400' : cut.status === 'surplus' ? 'text-primary' : 'text-error'"
              >
                {{ cut.difference_mxn >= 0 ? '+' : '' }}{{ formatMxn(cut.difference_mxn) }}
              </td>
              <td class="py-3.5 px-3 whitespace-nowrap">
                <span
                  class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border"
                  :class="
                    cut.status === 'balanced'
                      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
                      : cut.status === 'surplus'
                        ? 'bg-primary/15 text-primary border-primary/35'
                        : 'bg-error-container/30 text-error border-error/40'
                  "
                >
                  {{ cut.status_label }}
                </span>
              </td>
              <td class="py-3.5 px-3 text-silver-muted whitespace-nowrap">
                {{ cut.closed_by_name || 'Admin' }}
              </td>
              <td class="py-3.5 px-4 text-right whitespace-nowrap">
                <button
                  type="button"
                  class="text-outline hover:text-error transition-colors"
                  title="Eliminar cierre"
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
import BaseNumberInput from '~/components/ui/BaseNumberInput.vue'
import type { AdminCashCut, AdminCashCutPreview, AdminOpeningBalanceConfig } from '~/types/shop'

const emit = defineEmits<{
  updated: []
  notify: [payload: { message: string; type: 'success' | 'error' }]
}>()

const api = useApi()
const { confirm: confirmAction } = useConfirm()

const openingBalance = ref<AdminOpeningBalanceConfig | null>(null)
const cuts = ref<AdminCashCut[]>([])
const cutPreview = ref<AdminCashCutPreview | null>(null)

const isEditingOpening = ref(false)
const isSavingOpening = ref(false)
const isLoadingPreview = ref(false)
const isSavingCut = ref(false)

const now = new Date()
const selectedYear = ref(now.getFullYear())
const selectedMonth = ref(now.getMonth()) // 0-indexed (0 = enero, 11 = diciembre)

const openingForm = reactive({
  bank_amount_mxn: 0,
  cash_amount_mxn: 0,
  effective_date: todayIso(),
  notes: '',
})

const countedBank = ref<number>(0)
const countedCash = ref<number>(0)
const cutNotes = ref('')

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function capitalize(str: string): string {
  if (!str) return ''
  return str.charAt(0).toUpperCase() + str.slice(1)
}

const monthBounds = computed(() => {
  const y = selectedYear.value
  const m = selectedMonth.value
  const lastDay = new Date(y, m + 1, 0).getDate()
  return {
    key: `${y}-${pad2(m + 1)}`,
    start: `${y}-${pad2(m + 1)}-01`,
    end: `${y}-${pad2(m + 1)}-${pad2(lastDay)}`,
  }
})

const selectedMonthLabel = computed(() => {
  const raw = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })
    .format(new Date(selectedYear.value, selectedMonth.value, 1))
    .replace(' de ', ' ')
  return capitalize(raw)
})

const isAtCurrentMonth = computed(() => {
  const current = new Date()
  return selectedYear.value > current.getFullYear()
    || (selectedYear.value === current.getFullYear() && selectedMonth.value >= current.getMonth())
})

const existingCutForMonth = computed(() =>
  cuts.value.find(
    (c) => (c.period_start === monthBounds.value.start && c.period_end === monthBounds.value.end)
      || (c.cut_type === 'monthly' && c.period_end.startsWith(monthBounds.value.key))
  ) ?? null
)

const monthStatusLabel = computed(() => {
  if (existingCutForMonth.value) return 'Mes cerrado'
  return isAtCurrentMonth.value ? 'Mes en curso' : 'Pendiente de cierre'
})

const monthStatusBadgeClass = computed(() => {
  if (existingCutForMonth.value) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
  if (isAtCurrentMonth.value) return 'bg-primary/15 text-primary border-primary/35'
  return 'bg-amber-500/15 text-amber-300 border-amber-500/35'
})

function shiftMonth(delta: number) {
  if (delta > 0 && isAtCurrentMonth.value) return
  const d = new Date(selectedYear.value, selectedMonth.value + delta, 1)
  selectedYear.value = d.getFullYear()
  selectedMonth.value = d.getMonth()
  cutNotes.value = ''
  void fetchPreview()
}

const totalInflows = computed(() => {
  if (!cutPreview.value) return 0
  return Number(cutPreview.value.online_revenue_mxn)
    + Number(cutPreview.value.direct_sales_revenue_mxn)
    + Number(cutPreview.value.capital_contributions_mxn)
})

const totalOutflows = computed(() => {
  if (!cutPreview.value) return 0
  return Number(cutPreview.value.total_expenses_mxn)
    + Number(cutPreview.value.gateway_fees_mxn || 0)
    + Number(cutPreview.value.withdrawals_mxn)
})

const totalCounted = computed(() =>
  Math.round((Number(countedBank.value || 0) + Number(countedCash.value || 0)) * 100) / 100
)

const cutLiveDiff = computed(() => {
  if (!cutPreview.value) return 0
  return Math.round((totalCounted.value - Number(cutPreview.value.expected_balance_mxn)) * 100) / 100
})

const cutLiveDiffStatus = computed<'balanced' | 'surplus' | 'shortage'>(() => {
  if (cutLiveDiff.value >= 0.01) return 'surplus'
  if (cutLiveDiff.value <= -0.01) return 'shortage'
  return 'balanced'
})

const cutLiveDiffLabel = computed(() => {
  if (cutLiveDiffStatus.value === 'surplus') return 'Sobrante'
  if (cutLiveDiffStatus.value === 'shortage') return 'Faltante'
  return 'Cuadrada'
})

function matchExpectedBalance() {
  if (!cutPreview.value) return
  countedBank.value = Math.max(0, Number(cutPreview.value.expected_balance_mxn || 0))
  countedCash.value = 0
}

function formatCutMonthLabel(cut: AdminCashCut): string {
  if (cut.cut_type === 'monthly' && cut.period_end) {
    const [y, m] = cut.period_end.split('-').map(Number)
    if (y && m) {
      const raw = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })
        .format(new Date(y, m - 1, 1))
        .replace(' de ', ' ')
      return capitalize(raw)
    }
  }
  return cut.cut_type_label
}

function syncOpeningFormFromConfig(config: AdminOpeningBalanceConfig) {
  openingForm.bank_amount_mxn = Number(config.bank_amount_mxn || 0)
  openingForm.cash_amount_mxn = Number(config.cash_amount_mxn || 0)
  openingForm.effective_date = config.effective_date || todayIso()
  openingForm.notes = config.notes || ''
}

function startEditOpening() {
  if (openingBalance.value) syncOpeningFormFromConfig(openingBalance.value)
  isEditingOpening.value = true
}

function cancelEditOpening() {
  if (openingBalance.value) syncOpeningFormFromConfig(openingBalance.value)
  isEditingOpening.value = false
}

async function fetchCashCuts() {
  const res = await api.get<{ opening_balance: AdminOpeningBalanceConfig; cuts: AdminCashCut[] }>('/admin/finance/cash-cuts')
  openingBalance.value = res.opening_balance
  cuts.value = res.cuts
  syncOpeningFormFromConfig(res.opening_balance)
  if (!res.opening_balance.is_configured) {
    isEditingOpening.value = true
  }
}

async function fetchPreview() {
  if (existingCutForMonth.value) {
    cutPreview.value = null
    return
  }

  isLoadingPreview.value = true
  try {
    const res = await api.get<{ preview: AdminCashCutPreview }>('/admin/finance/cash-cuts/preview', {
      query: {
        period_start: monthBounds.value.start,
        period_end: monthBounds.value.end,
      },
    })
    cutPreview.value = res.preview
    countedBank.value = Math.max(0, Number(res.preview.expected_balance_mxn || 0))
    countedCash.value = 0
  } catch (err: any) {
    emit('notify', { message: err?.data?.message || 'Error al calcular el resumen del mes.', type: 'error' })
  } finally {
    isLoadingPreview.value = false
  }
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
        notes: openingForm.notes || null,
      }
    )
    openingBalance.value = res.opening_balance
    syncOpeningFormFromConfig(res.opening_balance)
    isEditingOpening.value = false
    emit('notify', { message: 'Saldo inicial del negocio actualizado.', type: 'success' })
    await fetchPreview()
    emit('updated')
  } catch (err: any) {
    emit('notify', { message: err?.data?.message || 'No se pudo actualizar el saldo inicial.', type: 'error' })
  } finally {
    isSavingOpening.value = false
  }
}

async function saveMonthlyCut() {
  if (!cutPreview.value || existingCutForMonth.value) return
  isSavingCut.value = true
  try {
    const breakdown = `Banco ${formatMxn(Number(countedBank.value || 0))} · Efectivo ${formatMxn(Number(countedCash.value || 0))}`
    const trimmedNotes = cutNotes.value.trim()
    const finalNotes = trimmedNotes ? `${trimmedNotes} (${breakdown})` : breakdown

    await api.post('/admin/finance/cash-cuts', {
      cut_type: 'monthly',
      period_start: monthBounds.value.start,
      period_end: monthBounds.value.end,
      actual_counted_mxn: totalCounted.value,
      notes: finalNotes,
    })

    cutNotes.value = ''
    emit('notify', { message: `Corte de ${selectedMonthLabel.value} cerrado y guardado.`, type: 'success' })
    await fetchCashCuts()
    await fetchPreview()
    emit('updated')
  } catch (err: any) {
    emit('notify', { message: err?.data?.message || 'Error al guardar el corte mensual.', type: 'error' })
  } finally {
    isSavingCut.value = false
  }
}

async function deleteCashCut(cut: AdminCashCut) {
  const confirmed = await confirmAction({
    title: 'Eliminar corte de caja',
    message: `¿Seguro que deseas eliminar el cierre de ${formatCutMonthLabel(cut)}?`,
    highlight: cut.cut_number,
    detail: 'Esta acción eliminará el registro y recalculará el saldo de arranque del siguiente corte.',
    confirmText: 'Eliminar corte',
    variant: 'danger',
  })
  if (!confirmed) return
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

async function refresh() {
  await fetchCashCuts()
  await fetchPreview()
}

defineExpose({ refresh })

onMounted(() => {
  void refresh()
})
</script>
