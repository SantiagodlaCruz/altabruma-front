<template>
  <div class="max-w-7xl mx-auto px-6 md:px-12 py-10 md:py-14 space-y-8">
    <AdminNavBar />

    <!-- Cabecera principal -->
    <section class="space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-outline-variant/20 pb-5">
        <div class="space-y-2">
          <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/15 border border-primary/35 text-primary font-label-caps text-[10px] uppercase tracking-[0.18em] font-semibold">
            <span class="material-symbols-outlined text-sm">account_balance_wallet</span>
            <span>Operación Interna &middot; Finanzas</span>
          </div>
          <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
            Finanzas y Operación
          </h1>
          <p class="text-sm text-silver-muted">
            Balance consolidado entre tienda en línea y ventas directas, control de gastos, cortes de caja y costos unitarios.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            :disabled="isExporting"
            class="theme-btn-secondary px-4 py-2.5 text-xs"
            @click="exportCsv"
          >
            <span class="material-symbols-outlined text-base">download</span>
            <span>{{ isExporting ? 'Exportando...' : 'Exportar CSV' }}</span>
          </button>
          <button
            type="button"
            :disabled="isLoading"
            class="theme-btn-secondary px-4 py-2.5 text-xs"
            @click="refreshActiveTab"
          >
            <span class="material-symbols-outlined text-base" :class="isLoading ? 'animate-spin' : ''">refresh</span>
            <span>{{ isLoading ? 'Actualizando...' : 'Actualizar' }}</span>
          </button>
        </div>
      </div>

      <!-- Filtros globales de periodo y socio -->
      <div class="theme-card p-4 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <div class="flex flex-wrap items-center gap-1.5">
          <button
            v-for="p in periodOptions"
            :key="p.key"
            type="button"
            class="px-3.5 py-1.5 rounded-lg font-label-caps text-[11px] uppercase tracking-wider transition-colors"
            :class="
              periodKey === p.key
                ? 'bg-primary text-on-primary font-semibold'
                : 'bg-surface-container-lowest border border-outline-variant/25 text-silver-muted hover:text-on-surface'
            "
            @click="selectPeriod(p.key)"
          >
            {{ p.label }}
          </button>

          <div v-if="periodKey === 'custom'" class="flex flex-wrap items-center gap-2 ml-1">
            <input v-model="customFrom" type="date" class="theme-input py-1.5 px-2.5 text-xs font-numeric w-36" />
            <span class="text-xs text-outline">a</span>
            <input v-model="customTo" type="date" class="theme-input py-1.5 px-2.5 text-xs font-numeric w-36" />
            <button type="button" class="theme-btn-primary px-3 py-1.5 text-xs" @click="applyFilters">Aplicar</button>
          </div>
        </div>

        <div class="flex items-center gap-2.5 shrink-0 min-w-[240px]">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline shrink-0">Integrante:</span>
          <BaseSelect
            v-model="selectedUserId"
            size="sm"
            :options="teamFilterOptions"
            @change="applyFilters"
          />
        </div>
      </div>

      <!-- Alertas globales -->
      <div
        v-if="feedbackMsg"
        class="px-4 py-3 rounded-lg border text-xs flex items-center justify-between gap-3"
        :class="
          feedbackType === 'error'
            ? 'bg-error-container/25 border-error/40 text-error'
            : 'bg-primary/15 border-primary/40 text-primary'
        "
      >
        <span>{{ feedbackMsg }}</span>
        <button type="button" class="text-current opacity-80 hover:opacity-100" @click="feedbackMsg = null">
          <span class="material-symbols-outlined text-base">close</span>
        </button>
      </div>

      <!-- Sub-pestañas del módulo -->
      <div class="flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-surface-container-low border border-outline-variant/25">
        <button
          v-for="tab in subTabs"
          :key="tab.key"
          type="button"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label-caps text-[11px] uppercase tracking-[0.12em] transition-all"
          :class="
            activeTab === tab.key
              ? 'bg-surface-container-highest text-primary font-semibold border border-primary/35'
              : 'text-silver-muted hover:text-on-surface hover:bg-surface-container-high/50 border border-transparent'
          "
          @click="switchTab(tab.key)"
        >
          <span class="material-symbols-outlined text-[16px]">{{ tab.icon }}</span>
          <span>{{ tab.label }}</span>
        </button>
      </div>
    </section>

    <!-- =================================================== -->
    <!-- TAB 1: RESUMEN EJECUTIVO                            -->
    <!-- =================================================== -->
    <section v-if="activeTab === 'resumen'" class="space-y-6">
      <div v-if="dashboard" class="space-y-6">
        <!-- 6 KPIs principales -->
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <div class="theme-card p-5 space-y-2 border-primary/40">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
              Ingresos Totales Pagados
            </span>
            <span class="font-numeric text-3xl font-semibold text-primary block">
              {{ formatMxn(dashboard.kpis.total_revenue_paid_mxn) }}
            </span>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-silver-muted font-numeric pt-1 border-t border-outline-variant/20">
              <span>Tienda Online: <strong class="text-on-surface">{{ formatMxn(dashboard.kpis.online_revenue_mxn) }}</strong> ({{ dashboard.kpis.online_orders_count }})</span>
              <span>Venta Directa: <strong class="text-on-surface">{{ formatMxn(dashboard.kpis.direct_sales_revenue_mxn) }}</strong> ({{ dashboard.kpis.direct_sales_paid_count }})</span>
            </div>
          </div>

          <div class="theme-card p-5 space-y-2">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
              Gastos Operativos
            </span>
            <span class="font-numeric text-3xl font-semibold text-on-surface block">
              {{ formatMxn(dashboard.kpis.total_expenses_mxn) }}
            </span>
            <div class="text-[11px] text-silver-muted font-numeric pt-1 border-t border-outline-variant/20">
              Aportes opcionales: <strong class="text-on-surface">{{ formatMxn(dashboard.kpis.capital_contributions_mxn) }}</strong>
              <span v-if="dashboard.kpis.withdrawals_mxn > 0"> &middot; Retiros: {{ formatMxn(dashboard.kpis.withdrawals_mxn) }}</span>
            </div>
          </div>

          <div class="theme-card p-5 space-y-2">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
              Utilidad Neta &amp; Margen
            </span>
            <div class="flex items-baseline gap-2.5">
              <span
                class="font-numeric text-3xl font-semibold"
                :class="dashboard.kpis.net_profit_mxn >= 0 ? 'text-emerald-400' : 'text-error'"
              >
                {{ formatMxn(dashboard.kpis.net_profit_mxn) }}
              </span>
              <span class="font-numeric text-xs px-2 py-0.5 rounded bg-surface-container-highest text-silver">
                {{ dashboard.kpis.profit_margin_percent }}%
              </span>
            </div>
            <div class="text-[11px] text-silver-muted pt-1 border-t border-outline-variant/20">
              Ingresos cobrados menos gastos operativos
            </div>
          </div>

          <div class="theme-card p-5 space-y-2">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
              Por Cobrar (Directas Pendientes)
            </span>
            <span class="font-numeric text-2xl font-semibold text-amber-300 block">
              {{ formatMxn(dashboard.kpis.pending_payments_mxn) }}
            </span>
            <div class="text-[11px] text-silver-muted font-numeric pt-1 border-t border-outline-variant/20">
              {{ dashboard.kpis.pending_payments_count }} sin pagar &middot; {{ dashboard.kpis.pending_deliveries_count }} por entregar
            </div>
          </div>

          <div class="theme-card p-5 space-y-2">
            <div class="flex items-center justify-between gap-2">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary">
                Fondo Disponible del Negocio
              </span>
              <button
                type="button"
                class="text-[10px] font-label-caps uppercase tracking-wider text-primary hover:underline"
                @click="switchTab('cortes')"
              >
                Cierres &rarr;
              </button>
            </div>
            <span class="font-numeric text-2xl font-semibold text-primary block">
              {{ formatMxn(dashboard.cash_box.expected_cash_mxn) }}
            </span>
            <div class="grid grid-cols-2 gap-2 pt-1.5 text-[10.5px] font-numeric">
              <div class="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20">
                <span class="text-outline block text-[9px] font-label-caps uppercase">Banco / Digital</span>
                <strong class="text-on-surface">{{ formatMxn(dashboard.cash_box.bank_balance_mxn) }}</strong>
              </div>
              <div class="px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20">
                <span class="text-outline block text-[9px] font-label-caps uppercase">Efectivo</span>
                <strong class="text-on-surface">{{ formatMxn(dashboard.cash_box.cash_on_hand_mxn) }}</strong>
              </div>
            </div>
            <div class="text-[10.5px] text-silver-muted font-numeric pt-1.5 border-t border-outline-variant/20 space-y-0.5">
              <p v-if="dashboard.cash_box.opening_balance.is_configured" class="flex items-center gap-1 text-emerald-400">
                <span class="material-symbols-outlined text-[13px]">verified</span>
                <span>
                  Saldo inicial: <strong class="text-on-surface">{{ formatMxn(dashboard.cash_box.opening_balance.amount_mxn) }}</strong>
                  <span v-if="dashboard.cash_box.opening_balance.updated_by_name" class="text-silver-muted">
                    ({{ dashboard.cash_box.opening_balance.updated_by_name }})
                  </span>
                </span>
              </p>
              <p v-else class="flex items-center gap-1 text-amber-300">
                <span class="material-symbols-outlined text-[13px]">pending</span>
                <span>Saldo inicial sin configurar</span>
              </p>
              <p v-if="dashboard.cash_box.latest_cut">
                Últ. cierre: {{ dashboard.cash_box.latest_cut.period_end }} ({{ dashboard.cash_box.latest_cut.status_label }})
              </p>
            </div>
          </div>

          <div class="theme-card p-5 space-y-2">
            <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
              Volumen Vendido &amp; Stock
            </span>
            <div class="flex items-baseline gap-2.5">
              <span class="font-numeric text-2xl font-semibold text-on-surface">
                {{ dashboard.kpis.units_sold }} bolsas
              </span>
              <span class="font-numeric text-sm text-primary">
                ({{ dashboard.kpis.kg_sold }} kg)
              </span>
            </div>
            <div class="text-[11px] text-silver-muted font-numeric pt-1 border-t border-outline-variant/20">
              Muestras: {{ dashboard.kpis.samples_delivered }} &middot; Stock actual: <strong class="text-on-surface">{{ dashboard.kpis.stock_available_units }}</strong> bolsas
            </div>
          </div>
        </div>

        <!-- Gastos por Categoría + Equipo -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="theme-card p-6 space-y-4">
            <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h2 class="font-headline-md text-lg text-on-surface">Gastos por Categoría</h2>
              <span class="font-numeric text-xs text-silver-muted">{{ formatMxn(dashboard.kpis.total_expenses_mxn) }}</span>
            </div>
            <div class="space-y-3">
              <div v-for="cat in dashboard.expenses_by_category" :key="cat.category" class="space-y-1.5">
                <div class="flex items-center justify-between text-xs">
                  <span class="text-on-surface font-medium">
                    {{ cat.label }}
                    <span class="text-[10px] text-outline font-numeric ml-1">({{ cat.count }})</span>
                  </span>
                  <span class="font-numeric text-silver">
                    {{ formatMxn(cat.amount_mxn) }}
                    <span class="text-outline ml-1">({{ cat.percent }}%)</span>
                  </span>
                </div>
                <div class="h-2 rounded-full bg-surface-container-lowest overflow-hidden">
                  <div
                    class="h-full rounded-full bg-gradient-to-r from-brand-gold-dark to-primary transition-all duration-500"
                    :style="{ width: `${Math.min(100, cat.percent)}%` }"
                  />
                </div>
              </div>
            </div>
          </div>

          <div class="theme-card p-6 space-y-4">
            <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h2 class="font-headline-md text-lg text-on-surface">Operación por Integrante</h2>
              <span class="text-[11px] text-outline">Ventas directas + gastos</span>
            </div>
            <div v-if="dashboard.team_breakdown.length === 0" class="text-xs text-silver-muted py-6 text-center">
              Sin movimientos registrados todavía.
            </div>
            <div v-else class="overflow-x-auto">
              <table class="w-full text-xs">
                <thead>
                  <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline border-b border-outline-variant/20">
                    <th class="pb-2.5 pr-3">Integrante</th>
                    <th class="pb-2.5 px-2 text-right">Cobrado</th>
                    <th class="pb-2.5 px-2 text-right">Pend.</th>
                    <th class="pb-2.5 px-2 text-right">Gastos</th>
                    <th class="pb-2.5 pl-2 text-right">Neto</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-outline-variant/15">
                  <tr v-for="member in dashboard.team_breakdown" :key="member.user_id">
                    <td class="py-3 pr-3">
                      <p class="font-medium text-on-surface">{{ member.name }}</p>
                      <p class="text-[10.5px] text-outline font-numeric">{{ member.sales_count }} venta(s)</p>
                    </td>
                    <td class="py-3 px-2 text-right font-numeric text-emerald-400">{{ formatMxn(member.sales_paid_mxn) }}</td>
                    <td class="py-3 px-2 text-right font-numeric text-amber-300">{{ formatMxn(member.sales_pending_mxn) }}</td>
                    <td class="py-3 px-2 text-right font-numeric text-silver">{{ formatMxn(member.expenses_mxn) }}</td>
                    <td class="py-3 pl-2 text-right font-numeric font-semibold text-primary">{{ formatMxn(member.net_contribution_mxn) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Evolución Mensual -->
        <div class="theme-card p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
            <h2 class="font-headline-md text-lg text-on-surface">Evolución Mensual</h2>
            <span class="text-[11px] text-outline">Diferenciada por canal</span>
          </div>
          <div v-if="dashboard.monthly_evolution.length === 0" class="text-xs text-silver-muted py-6 text-center">
            Aún no hay ventas ni gastos en este periodo. Conforme registres movimientos, aquí verás el comparativo mes a mes.
          </div>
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
                <tr v-for="m in dashboard.monthly_evolution" :key="m.month">
                  <td class="py-3 pr-4 font-numeric font-semibold text-on-surface">{{ m.month }}</td>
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

        <!-- Rendimiento por Presentación -->
        <div class="theme-card p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
            <h2 class="font-headline-md text-lg text-on-surface">Rendimiento por Presentación</h2>
            <span class="text-[11px] text-outline">Incluye ventas online, directas y muestras internas</span>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs">
              <thead>
                <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline border-b border-outline-variant/20">
                  <th class="pb-2.5 pr-3">Presentación</th>
                  <th class="pb-2.5 px-2 text-right">Directa</th>
                  <th class="pb-2.5 px-2 text-right">Online</th>
                  <th class="pb-2.5 px-2 text-right">Kg</th>
                  <th class="pb-2.5 px-2 text-right">Ingresos</th>
                  <th class="pb-2.5 px-2 text-right">Costo Est.</th>
                  <th class="pb-2.5 px-2 text-right">Utilidad</th>
                  <th class="pb-2.5 pl-2 text-right">Stock</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-outline-variant/15">
                <tr v-for="row in dashboard.sales_by_presentation" :key="row.tariff_id">
                  <td class="py-2.5 pr-3">
                    <span class="font-medium text-on-surface">{{ row.display_name }}</span>
                    <span
                      v-if="row.is_sample"
                      class="ml-2 text-[9px] px-1.5 py-0.5 rounded bg-surface-container-highest text-silver-muted uppercase"
                    >
                      Interna
                    </span>
                  </td>
                  <td class="py-2.5 px-2 text-right font-numeric text-silver">{{ row.direct_units }}</td>
                  <td class="py-2.5 px-2 text-right font-numeric text-silver">{{ row.online_units }}</td>
                  <td class="py-2.5 px-2 text-right font-numeric text-outline">{{ row.weight_kg }}</td>
                  <td class="py-2.5 px-2 text-right font-numeric text-on-surface">{{ formatMxn(row.revenue_mxn) }}</td>
                  <td class="py-2.5 px-2 text-right font-numeric text-silver-muted">{{ formatMxn(row.cost_mxn) }}</td>
                  <td class="py-2.5 px-2 text-right font-numeric font-semibold" :class="row.profit_mxn >= 0 ? 'text-primary' : 'text-error'">
                    {{ formatMxn(row.profit_mxn) }}
                  </td>
                  <td class="py-2.5 pl-2 text-right font-numeric" :class="row.stock_available <= 0 ? 'text-error' : row.stock_available <= 5 ? 'text-amber-300' : 'text-emerald-400'">
                    {{ row.stock_available }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
      <div v-else class="theme-card p-12 text-center text-sm text-silver-muted">
        Cargando resumen financiero...
      </div>
    </section>

    <!-- =================================================== -->
    <!-- TAB 1B: VENTAS EN LÍNEA                             -->
    <!-- =================================================== -->
    <AdminOnlineSalesTab
      v-if="activeTab === 'online'"
      ref="onlineSalesTabRef"
      :period-query="buildPeriodQuery()"
    />

    <!-- =================================================== -->
    <!-- TAB 2: VENTAS DIRECTAS                              -->
    <!-- =================================================== -->
    <section v-if="activeTab === 'ventas'" class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3 flex-1">
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Ventas</span>
            <span class="font-numeric text-xl font-semibold text-on-surface">{{ directSalesSummary.sales_count }}</span>
          </div>
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Cobrado</span>
            <span class="font-numeric text-xl font-semibold text-emerald-400">{{ formatMxn(directSalesSummary.paid_total_mxn) }}</span>
          </div>
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Por Cobrar</span>
            <span class="font-numeric text-xl font-semibold text-amber-300">{{ formatMxn(directSalesSummary.pending_total_mxn) }}</span>
          </div>
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Por Entregar</span>
            <span class="font-numeric text-xl font-semibold text-primary">{{ directSalesSummary.pending_deliveries_count }}</span>
          </div>
        </div>

        <button type="button" class="theme-btn-primary px-5 py-3 text-xs shrink-0" @click="openNewSaleModal">
          <span class="material-symbols-outlined text-base">add</span>
          <span>Nueva Venta Directa</span>
        </button>
      </div>

      <!-- Filtros ventas -->
      <div class="theme-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div class="md:col-span-4">
          <BaseField
            v-model="salesFilters.search"
            size="sm"
            placeholder="Buscar cliente, folio o nota..."
            @keyup.enter="fetchDirectSales"
          />
        </div>
        <div class="md:col-span-2">
          <BaseSelect
            v-model="salesFilters.payment_status"
            size="sm"
            :options="paymentFilterOptions"
            @change="fetchDirectSales"
          />
        </div>
        <div class="md:col-span-2">
          <BaseSelect
            v-model="salesFilters.delivery_status"
            size="sm"
            :options="deliveryFilterOptions"
            @change="fetchDirectSales"
          />
        </div>
        <div class="md:col-span-3">
          <BaseSelect
            v-model="salesFilters.pricing_tier"
            size="sm"
            :options="pricingFilterOptions"
            @change="fetchDirectSales"
          />
        </div>
        <div class="md:col-span-1 flex justify-end">
          <button type="button" class="theme-btn-secondary w-full md:w-auto px-4 py-2 text-xs" @click="fetchDirectSales">
            Filtrar
          </button>
        </div>
      </div>

      <!-- Tabla ventas directas -->
      <div class="theme-card overflow-hidden">
        <div v-if="directSales.length === 0" class="p-10 text-center text-sm text-silver-muted">
          No hay ventas directas registradas todavía. Haz clic en <strong>+ Nueva Venta Directa</strong> para capturar la primera.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
                <th class="py-3 px-4">Folio / Fecha</th>
                <th class="py-3 px-3">Cliente &amp; Productos</th>
                <th class="py-3 px-3">Tarifa</th>
                <th class="py-3 px-3">Estado Pago</th>
                <th class="py-3 px-3">Estado Entrega</th>
                <th class="py-3 px-3 text-right">Total / Utilidad</th>
                <th class="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/15">
              <tr v-for="sale in directSales" :key="sale.id" class="hover:bg-surface-container-high/30 transition-colors">
                <td class="py-3.5 px-4 align-top">
                  <p class="font-numeric font-semibold text-primary">{{ sale.sale_number }}</p>
                  <p class="font-numeric text-[11px] text-silver-muted">{{ sale.sold_at }}</p>
                  <p class="text-[10.5px] text-outline">{{ sale.registered_by?.name || 'Admin' }}</p>
                </td>
                <td class="py-3.5 px-3 align-top space-y-1">
                  <p class="font-medium text-on-surface">{{ sale.customer_name }}</p>
                  <ul class="space-y-0.5 text-[11px] text-silver-muted">
                    <li v-for="item in sale.items" :key="item.id" class="font-numeric">
                      {{ item.quantity }}× {{ item.product_name }} ({{ formatMxn(item.unit_price_mxn) }})
                      <span
                        v-if="item.lot_code"
                        class="ml-1.5 text-[9.5px] px-1.5 py-0.5 rounded bg-surface-container-highest text-primary border border-primary/25"
                      >
                        Lote {{ item.lot_code }}
                      </span>
                    </li>
                  </ul>
                  <p v-if="sale.notes" class="text-[10.5px] text-outline italic">{{ sale.notes }}</p>
                </td>
                <td class="py-3.5 px-3 align-top">
                  <span class="inline-block px-2 py-0.5 rounded bg-surface-container-highest text-silver text-[10.5px]">
                    {{ sale.pricing_tier_label }}
                  </span>
                  <p v-if="sale.wholesale_tier_label" class="text-[10px] text-primary mt-1 font-numeric">
                    {{ sale.wholesale_tier_label }} ({{ sale.total_weight_kg }} kg)
                  </p>
                </td>
                <td class="py-3.5 px-3 align-top space-y-1.5">
                  <span
                    class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
                    :class="
                      sale.payment_status === 'paid'
                        ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                        : sale.payment_status === 'pending'
                          ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                          : 'bg-surface-container-highest text-silver-muted border border-outline-variant/30'
                    "
                  >
                    {{ sale.payment_status_label }}
                  </span>
                  <p class="text-[10.5px] text-outline">{{ sale.payment_method_label }}</p>
                  <button
                    v-if="sale.payment_status === 'pending'"
                    type="button"
                    class="block text-[10px] font-label-caps uppercase text-emerald-400 hover:underline"
                    @click="markSalePaid(sale)"
                  >
                    Marcar Pagado
                  </button>
                </td>
                <td class="py-3.5 px-3 align-top space-y-1.5">
                  <span
                    class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
                    :class="
                      sale.delivery_status === 'delivered'
                        ? 'bg-primary/15 text-primary border border-primary/35'
                        : 'bg-surface-container-highest text-silver-muted border border-outline-variant/30'
                    "
                  >
                    {{ sale.delivery_status_label }}
                  </span>
                  <button
                    v-if="sale.delivery_status === 'pending'"
                    type="button"
                    class="block text-[10px] font-label-caps uppercase text-primary hover:underline"
                    @click="markSaleDelivered(sale)"
                  >
                    Marcar Entregado
                  </button>
                </td>
                <td class="py-3.5 px-3 align-top text-right font-numeric">
                  <p class="text-sm font-semibold text-on-surface">{{ formatMxn(sale.subtotal_mxn) }}</p>
                  <p class="text-[10.5px]" :class="sale.gross_profit_mxn >= 0 ? 'text-emerald-400' : 'text-error'">
                    Util: {{ formatMxn(sale.gross_profit_mxn) }}
                  </p>
                </td>
                <td class="py-3.5 px-4 align-top text-right">
                  <button
                    type="button"
                    class="text-outline hover:text-error transition-colors"
                    title="Eliminar venta y reintegrar inventario"
                    @click="deleteSale(sale)"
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

    <!-- =================================================== -->
    <!-- TAB 3: GASTOS Y MOVIMIENTOS                         -->
    <!-- =================================================== -->
    <section v-if="activeTab === 'gastos'" class="space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div class="grid grid-cols-3 gap-3 flex-1">
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Gastos Operativos</span>
            <span class="font-numeric text-xl font-semibold text-error">{{ formatMxn(expensesSummary.expenses_total_mxn) }}</span>
          </div>
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Aportes (Opcional)</span>
            <span class="font-numeric text-xl font-semibold text-emerald-400">{{ formatMxn(expensesSummary.capital_contributions_total_mxn) }}</span>
          </div>
          <div class="theme-card px-4 py-3">
            <span class="text-[10px] font-label-caps uppercase text-outline block">Retiros</span>
            <span class="font-numeric text-xl font-semibold text-amber-300">{{ formatMxn(expensesSummary.withdrawals_total_mxn) }}</span>
          </div>
        </div>

        <button type="button" class="theme-btn-primary px-5 py-3 text-xs shrink-0" @click="openNewExpenseModal">
          <span class="material-symbols-outlined text-base">add</span>
          <span>Registrar Gasto / Movimiento</span>
        </button>
      </div>

      <!-- Filtros gastos -->
      <div class="theme-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        <div class="md:col-span-5">
          <BaseField
            v-model="expenseFilters.search"
            size="sm"
            placeholder="Buscar descripción o responsable..."
            @keyup.enter="fetchExpenses"
          />
        </div>
        <div class="md:col-span-3">
          <BaseSelect
            v-model="expenseFilters.entry_type"
            size="sm"
            :options="entryTypeFilterOptions"
            @change="fetchExpenses"
          />
        </div>
        <div class="md:col-span-3">
          <BaseSelect
            v-model="expenseFilters.category"
            size="sm"
            :options="categoryFilterOptions"
            @change="fetchExpenses"
          />
        </div>
        <div class="md:col-span-1 flex justify-end">
          <button type="button" class="theme-btn-secondary w-full md:w-auto px-4 py-2 text-xs" @click="fetchExpenses">
            Filtrar
          </button>
        </div>
      </div>

      <div class="theme-card overflow-hidden">
        <div v-if="expenses.length === 0" class="p-10 text-center text-sm text-silver-muted">
          Sin gastos ni movimientos registrados en este filtro.
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full text-xs">
            <thead>
              <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
                <th class="py-3 px-4">Fecha</th>
                <th class="py-3 px-3">Tipo</th>
                <th class="py-3 px-3">Categoría</th>
                <th class="py-3 px-3">Descripción</th>
                <th class="py-3 px-3">Responsable</th>
                <th class="py-3 px-3">Método</th>
                <th class="py-3 px-3 text-right">Monto</th>
                <th class="py-3 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/15">
              <tr v-for="exp in expenses" :key="exp.id" class="hover:bg-surface-container-high/30">
                <td class="py-3 px-4 font-numeric text-silver">{{ exp.spent_at }}</td>
                <td class="py-3 px-3">
                  <span
                    class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase"
                    :class="
                      exp.entry_type === 'capital_contribution'
                        ? 'bg-emerald-500/15 text-emerald-400'
                        : exp.entry_type === 'withdrawal'
                          ? 'bg-amber-500/15 text-amber-300'
                          : 'bg-error-container/30 text-error'
                    "
                  >
                    {{ exp.entry_type_label }}
                  </span>
                </td>
                <td class="py-3 px-3 text-silver">{{ exp.category_label }}</td>
                <td class="py-3 px-3 text-on-surface">
                  {{ exp.description }}
                  <span v-if="exp.inventory_movement_id" class="ml-1.5 text-[10px] text-primary">(Sync inventario)</span>
                  <p v-if="exp.notes" class="text-[10.5px] text-outline italic">{{ exp.notes }}</p>
                </td>
                <td class="py-3 px-3 text-silver">{{ exp.responsible_label }}</td>
                <td class="py-3 px-3 text-silver-muted">{{ exp.payment_method_label }}</td>
                <td
                  class="py-3 px-3 text-right font-numeric font-semibold"
                  :class="exp.entry_type === 'capital_contribution' ? 'text-emerald-400' : 'text-on-surface'"
                >
                  {{ exp.entry_type === 'capital_contribution' ? '+' : '-' }}{{ formatMxn(exp.amount_mxn) }}
                </td>
                <td class="py-3 px-4 text-right">
                  <button type="button" class="text-outline hover:text-error" title="Eliminar" @click="deleteExpense(exp)">
                    <span class="material-symbols-outlined text-lg">delete</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- =================================================== -->
    <!-- TAB 4: CORTES DE CAJA                               -->
    <!-- =================================================== -->
    <AdminCashCutsTab
      v-if="activeTab === 'cortes'"
      ref="cashCutsTabRef"
      @updated="fetchDashboard"
      @notify="(p) => notify(p.message, p.type)"
    />

    <!-- =================================================== -->
    <!-- TAB 5: COSTOS Y TARIFAS                             -->
    <!-- =================================================== -->
    <section v-if="activeTab === 'tarifas'" class="space-y-4">
      <!-- Ajuste rápido de costo por kg de café por línea -->
      <form class="theme-card p-5 flex flex-col md:flex-row md:items-end gap-3 border-primary/30" @submit.prevent="applyBulkCoffeeCost">
        <div class="flex-1 min-w-[200px]">
          <BaseSelect
            v-model="bulkCoffeeForm.category_label"
            label="Línea de Café"
            size="sm"
            :options="bulkCoffeeCategoryOptions"
          />
        </div>
        <div class="w-full md:w-56">
          <BaseField
            v-model="bulkCoffeeForm.coffee_cost_per_kg_mxn"
            label="Nuevo costo por kg (MXN)"
            type="number"
            step="0.01"
            min="0"
            size="sm"
            required
          />
        </div>
        <button type="submit" :disabled="isApplyingBulkCoffee" class="theme-btn-primary px-5 py-2.5 text-xs shrink-0">
          {{ isApplyingBulkCoffee ? 'Aplicando...' : 'Aplicar a 250g / 500g / 1kg' }}
        </button>
      </form>

      <div class="theme-card overflow-hidden">
        <div class="px-6 py-4 border-b border-outline-variant/20">
          <h2 class="font-headline-md text-lg text-on-surface">Matriz de Costos Unitarios y Tarifas</h2>
          <p class="text-xs text-silver-muted">
            Edita costos o precios para recalcular automáticamente el costo final y los márgenes de ganancia.
          </p>
        </div>
        <div class="overflow-x-auto">
          <table class="w-full text-[11px]">
            <thead>
              <tr class="text-left text-[9.5px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
                <th class="py-3 px-3 min-w-[180px]">Presentación</th>
                <th class="py-3 px-2 text-right">Café</th>
                <th class="py-3 px-2 text-right">Bolsa</th>
                <th class="py-3 px-2 text-right">Etiq.</th>
                <th class="py-3 px-2 text-right">Comis.</th>
                <th class="py-3 px-2 text-right">Costo Final</th>
                <th class="py-3 px-2 text-right">Público</th>
                <th class="py-3 px-2 text-right">&gt;5 kg</th>
                <th class="py-3 px-2 text-right">&gt;10 kg</th>
                <th class="py-3 px-2 text-right">&gt;20 kg</th>
                <th class="py-3 px-2 text-right">Revend.</th>
                <th class="py-3 px-3 text-right">Guardar</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/15">
              <tr v-for="t in editableTariffs" :key="t.id">
                <td class="py-2.5 px-3">
                  <p class="font-medium text-on-surface text-xs">{{ t.display_name }}</p>
                  <p v-if="!t.is_sample" class="text-[10px] text-silver-muted font-numeric">
                    Margen púb: {{ t.public_margin_percent }}% &middot; Rev: {{ t.reseller_margin_percent }}%
                  </p>
                </td>
                <td class="py-2 px-1"><div class="w-[100px] ml-auto"><BaseNumberInput v-model="t.coffee_cost_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[92px] ml-auto"><BaseNumberInput v-model="t.bag_cost_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[92px] ml-auto"><BaseNumberInput v-model="t.label_cost_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[92px] ml-auto"><BaseNumberInput v-model="t.commission_cost_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-2 text-right font-numeric font-semibold text-primary">
                  {{ formatMxn(computeTariffCost(t)) }}
                </td>
                <td class="py-2 px-1"><div class="w-[100px] ml-auto"><BaseNumberInput v-model="t.public_price_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[100px] ml-auto"><BaseNumberInput v-model="t.wholesale_5kg_price_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[100px] ml-auto"><BaseNumberInput v-model="t.wholesale_10kg_price_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[100px] ml-auto"><BaseNumberInput v-model="t.wholesale_20kg_price_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-1"><div class="w-[100px] ml-auto"><BaseNumberInput v-model="t.reseller_price_mxn" size="xs" :min="0" step="0.01" /></div></td>
                <td class="py-2 px-3 text-right">
                  <button
                    type="button"
                    :disabled="savingTariffId === t.id"
                    class="theme-btn-primary px-3 py-1.5 text-[10px]"
                    @click="saveTariff(t)"
                  >
                    {{ savingTariffId === t.id ? '...' : 'Guardar' }}
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <!-- Modales extraídos como componentes reutilizables -->
    <AdminDirectSaleModal
      :open="isSaleModalOpen"
      :tariffs="tariffs"
      @close="isSaleModalOpen = false"
      @created="onDirectSaleCreated"
    />

    <AdminExpenseModal
      :open="isExpenseModalOpen"
      :default-responsible="authStore.user?.name || 'Admin'"
      @close="isExpenseModalOpen = false"
      @created="onExpenseCreated"
    />
  </div>
</template>

<script setup lang="ts">
import AdminCashCutsTab from '~/components/admin/AdminCashCutsTab.vue'
import AdminDirectSaleModal from '~/components/admin/AdminDirectSaleModal.vue'
import AdminExpenseModal from '~/components/admin/AdminExpenseModal.vue'
import AdminNavBar from '~/components/admin/AdminNavBar.vue'
import AdminOnlineSalesTab from '~/components/admin/AdminOnlineSalesTab.vue'
import BaseField from '~/components/ui/BaseField.vue'
import BaseNumberInput from '~/components/ui/BaseNumberInput.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import { useAuthStore } from '~/stores/auth'
import type {
  AdminBusinessExpense,
  AdminDirectSale,
  AdminDirectSalesResponse,
  AdminExpensesResponse,
  AdminFinanceDashboardResponse,
  AdminProductTariff,
} from '~/types/shop'

definePageMeta({
  middleware: ['admin'],
})

useHead({
  title: 'Panel Admin · Finanzas y Operación · ALTABRUMA',
})

const api = useApi()
const config = useRuntimeConfig()
const authStore = useAuthStore()
const tokenCookie = useCookie<string | null>('auth_token')

type TabKey = 'resumen' | 'online' | 'ventas' | 'gastos' | 'cortes' | 'tarifas'

const activeTab = ref<TabKey>('resumen')
const isLoading = ref(false)
const isExporting = ref(false)
const feedbackMsg = ref<string | null>(null)
const feedbackType = ref<'success' | 'error'>('success')

const subTabs: Array<{ key: TabKey; label: string; icon: string }> = [
  { key: 'resumen', label: 'Resumen Ejecutivo', icon: 'dashboard' },
  { key: 'online', label: 'Ventas en Línea', icon: 'storefront' },
  { key: 'ventas', label: 'Ventas Directas', icon: 'point_of_sale' },
  { key: 'gastos', label: 'Gastos y Movimientos', icon: 'payments' },
  { key: 'cortes', label: 'Cierres y Conciliación', icon: 'receipt' },
  { key: 'tarifas', label: 'Costos y Tarifas', icon: 'price_change' },
]

const periodOptions = [
  { key: 'all', label: 'Todo' },
  { key: 'this_week', label: 'Esta Semana' },
  { key: 'this_month', label: 'Este Mes' },
  { key: 'last_month', label: 'Mes Pasado' },
  { key: 'custom', label: 'Personalizado' },
]

const expenseCategories = [
  { key: 'cafe', label: 'Café' },
  { key: 'insumos', label: 'Insumos' },
  { key: 'pasajes', label: 'Pasajes' },
  { key: 'equipo', label: 'Equipo' },
  { key: 'envios', label: 'Envíos' },
  { key: 'digital', label: 'Digital' },
  { key: 'otros', label: 'Otros' },
]

const paymentFilterOptions = [
  { value: 'all', label: 'Pago: Todos' },
  { value: 'paid', label: 'Pagado' },
  { value: 'pending', label: 'Pendiente de cobro' },
  { value: 'sample_gift', label: 'Muestra / Regalo' },
]

const deliveryFilterOptions = [
  { value: 'all', label: 'Entrega: Todas' },
  { value: 'delivered', label: 'Entregado' },
  { value: 'pending', label: 'Pendiente de entrega' },
]

const pricingFilterOptions = [
  { value: 'all', label: 'Tarifa: Todas' },
  { value: 'public', label: 'Público General' },
  { value: 'wholesale', label: 'Mayoreo' },
  { value: 'reseller', label: 'Revendedor' },
  { value: 'special', label: 'Especial' },
  { value: 'sample_gift', label: 'Muestra / Regalo' },
]

const entryTypeFilterOptions = [
  { value: 'all', label: 'Tipo: Todos' },
  { value: 'expense', label: 'Gasto Operativo' },
  { value: 'capital_contribution', label: 'Aporte de Capital' },
  { value: 'withdrawal', label: 'Retiro' },
]

const categoryFilterOptions = [
  { value: 'all', label: 'Categoría: Todas' },
  ...expenseCategories.map((c) => ({ value: c.key, label: c.label })),
]

const periodKey = ref('all')
const customFrom = ref('')
const customTo = ref('')
const selectedUserId = ref('')

const dashboard = ref<AdminFinanceDashboardResponse | null>(null)
const teamUsers = ref<Array<{ id: number; name: string; email: string }>>([])
const teamFilterOptions = computed(() => [
  { value: '', label: 'Todo el equipo' },
  ...teamUsers.value.map((u) => ({ value: String(u.id), label: u.name })),
])
const tariffs = ref<AdminProductTariff[]>([])
const editableTariffs = ref<AdminProductTariff[]>([])
const savingTariffId = ref<number | null>(null)
const isApplyingBulkCoffee = ref(false)
const bulkCoffeeCategoryOptions = [
  { value: 'Premium', label: 'Café Molido Premium (250g, 500g, 1kg)' },
  { value: 'Premium en Grano', label: 'Café Premium en Grano (250g, 500g, 1kg)' },
  { value: 'Tradicional', label: 'Café Tradicional (250g, 500g, 1kg)' },
]
const bulkCoffeeForm = reactive({
  category_label: 'Premium',
  coffee_cost_per_kg_mxn: 174.90,
})

const directSales = ref<AdminDirectSale[]>([])
const directSalesSummary = ref({ sales_count: 0, paid_total_mxn: 0, pending_total_mxn: 0, pending_deliveries_count: 0 })
const salesFilters = reactive({ search: '', payment_status: 'all', delivery_status: 'all', pricing_tier: 'all' })

const expenses = ref<AdminBusinessExpense[]>([])
const expensesSummary = ref({ expenses_total_mxn: 0, capital_contributions_total_mxn: 0, withdrawals_total_mxn: 0, count: 0 })
const expenseFilters = reactive({ search: '', entry_type: 'all', category: 'all' })

const cashCutsTabRef = ref<InstanceType<typeof AdminCashCutsTab> | null>(null)
const onlineSalesTabRef = ref<InstanceType<typeof AdminOnlineSalesTab> | null>(null)

// Modales
const isSaleModalOpen = ref(false)
const isExpenseModalOpen = ref(false)

function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function notify(msg: string, type: 'success' | 'error' = 'success') {
  feedbackMsg.value = msg
  feedbackType.value = type
}

function buildPeriodQuery() {
  const q: Record<string, string> = { period: periodKey.value }
  if (periodKey.value === 'custom') {
    if (customFrom.value) q.from = customFrom.value
    if (customTo.value) q.to = customTo.value
  }
  if (selectedUserId.value) q.user_id = selectedUserId.value
  return q
}

async function fetchDashboard() {
  const res = await api.get<AdminFinanceDashboardResponse>('/admin/finance/dashboard', { query: buildPeriodQuery() })
  dashboard.value = res
  teamUsers.value = res.team_users
}

async function fetchTariffs() {
  const res = await api.get<{ tariffs: AdminProductTariff[] }>('/admin/finance/tariffs')
  tariffs.value = res.tariffs
  editableTariffs.value = res.tariffs.map((t) => ({ ...t }))
}

async function fetchDirectSales() {
  const q: Record<string, string> = { per_page: '50' }
  if (salesFilters.search) q.search = salesFilters.search
  if (salesFilters.payment_status !== 'all') q.payment_status = salesFilters.payment_status
  if (salesFilters.delivery_status !== 'all') q.delivery_status = salesFilters.delivery_status
  if (salesFilters.pricing_tier !== 'all') q.pricing_tier = salesFilters.pricing_tier
  if (selectedUserId.value) q.user_id = selectedUserId.value
  if (dashboard.value?.period.from) q.from = dashboard.value.period.from
  if (dashboard.value?.period.to) q.to = dashboard.value.period.to

  const res = await api.get<AdminDirectSalesResponse>('/admin/finance/direct-sales', { query: q })
  directSales.value = res.sales
  directSalesSummary.value = res.summary
}

async function fetchExpenses() {
  const q: Record<string, string> = { per_page: '60' }
  if (expenseFilters.search) q.search = expenseFilters.search
  if (expenseFilters.entry_type !== 'all') q.entry_type = expenseFilters.entry_type
  if (expenseFilters.category !== 'all') q.category = expenseFilters.category
  if (selectedUserId.value) q.user_id = selectedUserId.value
  if (dashboard.value?.period.from) q.from = dashboard.value.period.from
  if (dashboard.value?.period.to) q.to = dashboard.value.period.to

  const res = await api.get<AdminExpensesResponse>('/admin/finance/expenses', { query: q })
  expenses.value = res.expenses
  expensesSummary.value = res.summary
}

async function refreshActiveTab() {
  isLoading.value = true
  try {
    await Promise.all([fetchDashboard(), fetchTariffs()])
    if (activeTab.value === 'online') await onlineSalesTabRef.value?.refresh()
    if (activeTab.value === 'ventas') await fetchDirectSales()
    if (activeTab.value === 'gastos') await fetchExpenses()
    if (activeTab.value === 'cortes') await cashCutsTabRef.value?.refresh()
  } catch (err: any) {
    notify(err?.data?.message || 'No pudimos cargar la información financiera.', 'error')
  } finally {
    isLoading.value = false
  }
}

async function switchTab(key: TabKey) {
  activeTab.value = key
  await refreshActiveTab()
}

function selectPeriod(key: string) {
  periodKey.value = key
  if (key !== 'custom') applyFilters()
}

function applyFilters() {
  refreshActiveTab()
}

async function exportCsv() {
  isExporting.value = true
  try {
    const params = new URLSearchParams(buildPeriodQuery()).toString()
    const res = await fetch(`${config.public.apiBase}/admin/finance/export-csv?${params}`, {
      headers: {
        Authorization: tokenCookie.value ? `Bearer ${tokenCookie.value}` : '',
        Accept: 'text/csv',
      },
    })
    if (!res.ok) throw new Error('Error al exportar CSV')
    const blob = await res.blob()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `altabruma-finanzas-${todayIso()}.csv`
    document.body.appendChild(a)
    a.click()
    a.remove()
    URL.revokeObjectURL(url)
  } catch {
    notify('No se pudo descargar el reporte CSV.', 'error')
  } finally {
    isExporting.value = false
  }
}

// --- Ventas Directas ---
function openNewSaleModal() {
  isSaleModalOpen.value = true
}

async function onDirectSaleCreated(payload: { message: string; stock_warnings: string[] }) {
  const warn = payload.stock_warnings?.length ? ` Aviso: ${payload.stock_warnings.join(' ')}` : ''
  notify(`${payload.message}${warn}`)
  await refreshActiveTab()
}

async function markSalePaid(sale: AdminDirectSale) {
  try {
    await api.patch(`/admin/finance/direct-sales/${sale.id}/status`, {
      payment_status: 'paid',
      payment_method: sale.payment_method === 'none' ? 'transfer' : sale.payment_method,
    })
    notify(`Venta ${sale.sale_number} marcada como pagada.`)
    await refreshActiveTab()
  } catch {
    notify('No se pudo actualizar el pago.', 'error')
  }
}

async function markSaleDelivered(sale: AdminDirectSale) {
  try {
    await api.patch(`/admin/finance/direct-sales/${sale.id}/status`, {
      delivery_status: 'delivered',
    })
    notify(`Venta ${sale.sale_number} marcada como entregada.`)
    await refreshActiveTab()
  } catch {
    notify('No se pudo actualizar la entrega.', 'error')
  }
}

async function deleteSale(sale: AdminDirectSale) {
  if (!confirm(`¿Eliminar la venta ${sale.sale_number}? Si descontó inventario, se reintegrará el stock.`)) return
  try {
    await api.delete(`/admin/finance/direct-sales/${sale.id}`)
    notify(`Venta ${sale.sale_number} eliminada.`)
    await refreshActiveTab()
  } catch {
    notify('No se pudo eliminar la venta.', 'error')
  }
}

// --- Gastos ---
function openNewExpenseModal() {
  isExpenseModalOpen.value = true
}

async function onExpenseCreated(message: string) {
  notify(message)
  await refreshActiveTab()
}

async function deleteExpense(exp: AdminBusinessExpense) {
  if (!confirm(`¿Eliminar "${exp.description}"?`)) return
  try {
    await api.delete(`/admin/finance/expenses/${exp.id}`)
    notify('Movimiento eliminado.')
    await refreshActiveTab()
  } catch {
    notify('No se pudo eliminar el movimiento.', 'error')
  }
}

// --- Costos y Tarifas ---
function computeTariffCost(t: AdminProductTariff): number {
  return (
    Number(t.coffee_cost_mxn || 0) +
    Number(t.bag_cost_mxn || 0) +
    Number(t.label_cost_mxn || 0) +
    Number(t.commission_cost_mxn || 0)
  )
}

async function applyBulkCoffeeCost() {
  isApplyingBulkCoffee.value = true
  try {
    const res = await api.post<{ message: string }>('/admin/finance/tariffs/bulk-coffee-cost', {
      category_label: bulkCoffeeForm.category_label,
      coffee_cost_per_kg_mxn: Number(bulkCoffeeForm.coffee_cost_per_kg_mxn || 0),
    })
    notify(res.message)
    await fetchTariffs()
  } catch (err: any) {
    notify(err?.data?.message || 'Error al actualizar costo por kg.', 'error')
  } finally {
    isApplyingBulkCoffee.value = false
  }
}

async function saveTariff(t: AdminProductTariff) {
  savingTariffId.value = t.id
  try {
    const res = await api.patch<{ tariff: AdminProductTariff }>(`/admin/finance/tariffs/${t.id}`, {
      coffee_cost_mxn: t.coffee_cost_mxn,
      bag_cost_mxn: t.bag_cost_mxn,
      label_cost_mxn: t.label_cost_mxn,
      commission_cost_mxn: t.commission_cost_mxn,
      public_price_mxn: t.public_price_mxn,
      wholesale_5kg_price_mxn: t.wholesale_5kg_price_mxn,
      wholesale_10kg_price_mxn: t.wholesale_10kg_price_mxn,
      wholesale_20kg_price_mxn: t.wholesale_20kg_price_mxn,
      reseller_price_mxn: t.reseller_price_mxn,
    })
    Object.assign(t, res.tariff)
    notify(`Tarifa ${t.display_name} actualizada.`)
  } catch (err: any) {
    notify(err?.data?.message || 'Error al guardar tarifa.', 'error')
  } finally {
    savingTariffId.value = null
  }
}

onMounted(() => {
  refreshActiveTab()
})
</script>
