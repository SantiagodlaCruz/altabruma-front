<template>
  <div class="theme-card p-6 space-y-5">
    <!-- Cabecera -->
    <div class="flex flex-wrap items-center justify-between gap-3 border-b border-outline-variant/20 pb-3.5">
      <div class="flex flex-wrap items-center gap-x-5 gap-y-2">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
            Evolución Mensual
          </h2>
          <p class="text-[11px] text-silver-muted mt-0.5">
            Comparativo de ingresos cobrados vs gastos operativos por mes.
          </p>
        </div>

        <div v-if="viewMode === 'chart' && chartMonths.length > 0" class="flex items-center gap-4 text-[11px] text-silver-muted">
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-sm bg-gradient-to-b from-brand-gold-light to-brand-gold-dark" />
            <span>Ingresos</span>
          </span>
          <span class="inline-flex items-center gap-1.5">
            <span class="w-2.5 h-2.5 rounded-sm bg-error/80" />
            <span>Gastos</span>
          </span>
        </div>
      </div>

      <!-- Toggle Gráfica / Tabla -->
      <div class="inline-flex items-center gap-1 p-1 rounded-lg bg-surface-container-lowest border border-outline-variant/25">
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-label-caps text-[10px] uppercase tracking-wider transition-colors"
          :class="
            viewMode === 'chart'
              ? 'bg-primary text-on-primary font-semibold'
              : 'text-silver-muted hover:text-on-surface'
          "
          @click="viewMode = 'chart'"
        >
          <span class="material-symbols-outlined text-[14px]">bar_chart</span>
          <span>Gráfica</span>
        </button>
        <button
          type="button"
          class="inline-flex items-center gap-1.5 px-3 py-1 rounded-md font-label-caps text-[10px] uppercase tracking-wider transition-colors"
          :class="
            viewMode === 'table'
              ? 'bg-primary text-on-primary font-semibold'
              : 'text-silver-muted hover:text-on-surface'
          "
          @click="viewMode = 'table'"
        >
          <span class="material-symbols-outlined text-[14px]">table_rows</span>
          <span>Tabla</span>
        </button>
      </div>
    </div>

    <!-- Estado vacío -->
    <div v-if="months.length === 0" class="py-10 text-center space-y-1.5">
      <span class="material-symbols-outlined text-3xl text-outline">monitoring</span>
      <p class="text-sm text-on-surface">Aún no hay movimientos en este periodo.</p>
      <p class="text-xs text-silver-muted">Conforme registres ventas y gastos, aquí verás la evolución mes a mes.</p>
    </div>

    <!-- VISTA GRÁFICA -->
    <div v-else-if="viewMode === 'chart'" class="space-y-4">
      <div class="w-full overflow-x-auto">
        <svg
          :viewBox="`0 0 ${svgW} ${svgH}`"
          class="w-full min-w-[520px] h-auto select-none"
          role="img"
          aria-label="Gráfica de evolución mensual de ingresos y gastos"
        >
          <defs>
            <linearGradient :id="revGradId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E6C979" />
              <stop offset="100%" stop-color="#A8842E" />
            </linearGradient>
            <linearGradient :id="expGradId" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#F87171" stop-opacity="0.92" />
              <stop offset="100%" stop-color="#DC2626" stop-opacity="0.65" />
            </linearGradient>
          </defs>

          <!-- Líneas horizontales de guía y etiquetas eje Y -->
          <g v-for="tick in yTicks" :key="tick.value">
            <line
              :x1="padLeft"
              :x2="svgW - padRight"
              :y1="tick.y"
              :y2="tick.y"
              stroke="rgba(155, 143, 128, 0.14)"
              :stroke-dasharray="tick.value === 0 ? undefined : '4 4'"
              stroke-width="1"
            />
            <text
              :x="padLeft - 10"
              :y="tick.y + 4"
              text-anchor="end"
              fill="#8D847B"
              font-size="10.5"
              font-family="Plus Jakarta Sans, sans-serif"
            >
              {{ formatAxisAmount(tick.value) }}
            </text>
          </g>

          <!-- Columnas mensuales agrupadas -->
          <g v-for="(slot, idx) in chartSlots" :key="slot.month">
            <!-- Resaltado sutil de columna activa -->
            <rect
              v-if="activeMonthKey === slot.month"
              :x="slot.x + 4"
              :y="padTop - 8"
              :width="slot.slotW - 8"
              :height="plotH + 34"
              rx="8"
              fill="rgba(208, 172, 84, 0.08)"
              stroke="rgba(208, 172, 84, 0.22)"
              stroke-width="1"
            />

            <!-- Barra Ingresos -->
            <rect
              v-if="slot.revH > 0"
              :x="slot.revX"
              :y="slot.revY"
              :width="slot.barW"
              :height="slot.revH"
              rx="4"
              :fill="`url(#${revGradId})`"
              class="transition-all duration-300"
            />

            <!-- Barra Gastos -->
            <rect
              v-if="slot.expH > 0"
              :x="slot.expX"
              :y="slot.expY"
              :width="slot.barW"
              :height="slot.expH"
              rx="4"
              :fill="`url(#${expGradId})`"
              class="transition-all duration-300"
            />

            <!-- Etiqueta del mes (eje X) -->
            <text
              :x="slot.centerX"
              :y="padTop + plotH + 20"
              text-anchor="middle"
              :fill="activeMonthKey === slot.month ? '#D0AC54' : '#9B938A'"
              :font-weight="activeMonthKey === slot.month ? '600' : '400'"
              font-size="11"
              font-family="Plus Jakarta Sans, sans-serif"
            >
              {{ formatShortMonth(slot.month, idx === chartSlots.length - 1 || idx === 0 || slot.month.endsWith('-01')) }}
            </text>

            <!-- Zona interactiva hover / tap -->
            <rect
              :x="slot.x"
              :y="padTop - 8"
              :width="slot.slotW"
              :height="plotH + 36"
              fill="transparent"
              class="cursor-pointer"
              @mouseenter="activeMonthKey = slot.month"
              @click="activeMonthKey = slot.month"
            />
          </g>
        </svg>
      </div>

      <!-- Banda inferior con el detalle del mes seleccionado -->
      <div
        v-if="activeMonth"
        class="rounded-xl bg-surface-container-lowest border border-outline-variant/20 px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2"
      >
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-base text-primary">calendar_month</span>
          <span class="text-xs font-semibold text-on-surface">{{ formatFullMonth(activeMonth.month) }}</span>
        </div>

        <div class="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs font-numeric">
          <div>
            <span class="text-outline mr-1.5">Online:</span>
            <strong class="text-silver">{{ formatMxn(activeMonth.online_revenue_mxn) }}</strong>
          </div>
          <div>
            <span class="text-outline mr-1.5">Directa:</span>
            <strong class="text-silver">{{ formatMxn(activeMonth.direct_sales_revenue_mxn) }}</strong>
          </div>
          <div>
            <span class="text-outline mr-1.5">Ingresos:</span>
            <strong class="text-primary">{{ formatMxn(activeMonth.total_revenue_mxn) }}</strong>
          </div>
          <div>
            <span class="text-outline mr-1.5">Gastos:</span>
            <strong class="text-error">{{ formatMxn(activeMonth.expenses_mxn) }}</strong>
          </div>
          <div class="pl-3 border-l border-outline-variant/25">
            <span class="text-outline mr-1.5">Utilidad:</span>
            <strong :class="activeMonth.net_profit_mxn >= 0 ? 'text-emerald-400' : 'text-error'">
              {{ formatMxn(activeMonth.net_profit_mxn) }}
            </strong>
          </div>
        </div>
      </div>
    </div>

    <!-- VISTA TABLA -->
    <div v-else class="overflow-x-auto">
      <table class="w-full text-xs">
        <thead>
          <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline border-b border-outline-variant/20">
            <th class="pb-2.5 pr-4">Mes</th>
            <th class="pb-2.5 px-3 text-right">Tienda Online</th>
            <th class="pb-2.5 px-3 text-right">Venta Directa</th>
            <th class="pb-2.5 px-3 text-right">Total Ingresos</th>
            <th class="pb-2.5 px-3 text-right">Gastos</th>
            <th class="pb-2.5 pl-3 text-right">Utilidad Neta</th>
          </tr>
        </thead>
        <tbody class="divide-y divide-outline-variant/15">
          <tr v-for="m in months" :key="m.month" class="hover:bg-surface-container-high/25 transition-colors">
            <td class="py-3 pr-4">
              <span class="font-medium text-on-surface">{{ formatFullMonth(m.month) }}</span>
              <span class="ml-2 text-[10.5px] font-numeric text-outline">{{ m.month }}</span>
            </td>
            <td class="py-3 px-3 text-right font-numeric text-silver">{{ formatMxn(m.online_revenue_mxn) }}</td>
            <td class="py-3 px-3 text-right font-numeric text-silver">{{ formatMxn(m.direct_sales_revenue_mxn) }}</td>
            <td class="py-3 px-3 text-right font-numeric text-primary font-semibold">{{ formatMxn(m.total_revenue_mxn) }}</td>
            <td class="py-3 px-3 text-right font-numeric text-error">{{ formatMxn(m.expenses_mxn) }}</td>
            <td class="py-3 pl-3 text-right font-numeric font-semibold" :class="m.net_profit_mxn >= 0 ? 'text-emerald-400' : 'text-error'">
              {{ formatMxn(m.net_profit_mxn) }}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { AdminFinanceDashboardResponse } from '~/types/shop'

type MonthRow = AdminFinanceDashboardResponse['monthly_evolution'][number]

const props = defineProps<{
  months: MonthRow[]
}>()

const viewMode = ref<'chart' | 'table'>('chart')

const revGradId = `rev-grad-${useId()}`
const expGradId = `exp-grad-${useId()}`

const svgW = 760
const svgH = 236
const padTop = 18
const padRight = 16
const padBottom = 36
const padLeft = 58
const plotW = svgW - padLeft - padRight
const plotH = svgH - padTop - padBottom

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

// Normaliza y rellena hasta 6 meses consecutivos para que la línea temporal siempre se vea equilibrada
const chartMonths = computed<MonthRow[]>(() => {
  if (props.months.length === 0) return []

  const sorted = [...props.months].sort((a, b) => a.month.localeCompare(b.month))
  const byKey = new Map<string, MonthRow>(sorted.map((m) => [m.month, m]))

  if (sorted.length >= 6) {
    return sorted.slice(-12)
  }

  const latestKey = sorted[sorted.length - 1]!.month
  const [endY, endM] = latestKey.split('-').map(Number)
  if (!endY || !endM) return sorted

  const padded: MonthRow[] = []
  for (let i = 5; i >= 0; i--) {
    const d = new Date(endY, endM - 1 - i, 1)
    const key = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}`
    padded.push(
      byKey.get(key) ?? {
        month: key,
        online_revenue_mxn: 0,
        direct_sales_revenue_mxn: 0,
        total_revenue_mxn: 0,
        expenses_mxn: 0,
        net_profit_mxn: 0,
      }
    )
  }
  return padded
})

const activeMonthKey = ref<string>('')

watch(
  chartMonths,
  (list) => {
    if (list.length === 0) {
      activeMonthKey.value = ''
      return
    }
    const stillExists = list.some((m) => m.month === activeMonthKey.value)
    if (!stillExists) {
      const latestWithData = [...list].reverse().find(
        (m) => m.total_revenue_mxn > 0 || m.expenses_mxn > 0
      )
      activeMonthKey.value = latestWithData?.month ?? list[list.length - 1]!.month
    }
  },
  { immediate: true }
)

const activeMonth = computed(() =>
  chartMonths.value.find((m) => m.month === activeMonthKey.value) ?? chartMonths.value[chartMonths.value.length - 1] ?? null
)

function computeNiceCeil(rawMax: number): number {
  const safe = Math.max(100, rawMax)
  const magnitude = Math.pow(10, Math.floor(Math.log10(safe)))
  const normalized = safe / magnitude
  let step = 1
  if (normalized <= 1.2) step = 1.2
  else if (normalized <= 1.5) step = 1.5
  else if (normalized <= 2) step = 2
  else if (normalized <= 2.5) step = 2.5
  else if (normalized <= 3) step = 3
  else if (normalized <= 4) step = 4
  else if (normalized <= 5) step = 5
  else if (normalized <= 6) step = 6
  else if (normalized <= 8) step = 8
  else step = 10
  return Math.ceil(step * magnitude)
}

const yMax = computed(() => {
  const rawMax = chartMonths.value.reduce(
    (max, m) => Math.max(max, Number(m.total_revenue_mxn || 0), Number(m.expenses_mxn || 0)),
    0
  )
  return computeNiceCeil(rawMax)
})

const yTicks = computed(() => {
  const max = yMax.value
  const steps = 4
  const ticks: Array<{ value: number; y: number }> = []
  for (let i = 0; i <= steps; i++) {
    const value = (max / steps) * i
    const y = padTop + plotH - (value / max) * plotH
    ticks.push({ value, y })
  }
  return ticks
})

const chartSlots = computed(() => {
  const list = chartMonths.value
  if (list.length === 0) return []
  const slotW = plotW / list.length
  const barW = Math.min(28, Math.max(12, Math.floor((slotW - 24) / 2)))
  const gap = 5
  const pairW = barW * 2 + gap
  const max = yMax.value

  return list.map((m, idx) => {
    const x = padLeft + idx * slotW
    const centerX = x + slotW / 2
    const pairStartX = centerX - pairW / 2

    const revVal = Math.max(0, Number(m.total_revenue_mxn || 0))
    const expVal = Math.max(0, Number(m.expenses_mxn || 0))

    const revH = revVal > 0 ? Math.max(3, (revVal / max) * plotH) : 0
    const expH = expVal > 0 ? Math.max(3, (expVal / max) * plotH) : 0

    return {
      ...m,
      x,
      slotW,
      centerX,
      barW,
      revX: pairStartX,
      revY: padTop + plotH - revH,
      revH,
      expX: pairStartX + barW + gap,
      expY: padTop + plotH - expH,
      expH,
    }
  })
})

function formatAxisAmount(val: number): string {
  if (val === 0) return '$0'
  if (val >= 1000) {
    const k = val / 1000
    return `$${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`
  }
  return `$${Math.round(val)}`
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function formatShortMonth(key: string, includeYear = false): string {
  const [y, m] = key.split('-').map(Number)
  if (!y || !m) return key
  const raw = new Intl.DateTimeFormat('es-MX', { month: 'short' })
    .format(new Date(y, m - 1, 1))
    .replace('.', '')
  const label = raw.charAt(0).toUpperCase() + raw.slice(1)
  return includeYear ? `${label} '${String(y).slice(-2)}` : label
}

function formatFullMonth(key: string): string {
  const [y, m] = key.split('-').map(Number)
  if (!y || !m) return key
  const raw = new Intl.DateTimeFormat('es-MX', { month: 'long', year: 'numeric' })
    .format(new Date(y, m - 1, 1))
    .replace(' de ', ' ')
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}
</script>
