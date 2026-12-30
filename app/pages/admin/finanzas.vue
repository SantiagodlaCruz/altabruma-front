<template>
  <div class="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-8 space-y-6">
    <!-- Cabecera dinámica por sección -->
    <section class="space-y-4">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <h1 class="font-jakarta text-2xl sm:text-3xl font-semibold tracking-tight text-on-surface">
            {{ currentTabMeta.title }}
          </h1>
          <p class="text-xs sm:text-sm text-silver-muted mt-1">
            {{ currentTabMeta.subtitle }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            v-if="activeTab !== 'tarifas' && activeTab !== 'cortes'"
            type="button"
            :disabled="isExporting"
            class="theme-btn-secondary px-4 py-2 text-xs"
            @click="exportCsv"
          >
            <span class="material-symbols-outlined text-base">download</span>
            <span>{{ isExporting ? 'Exportando...' : 'Exportar CSV' }}</span>
          </button>
          <button
            type="button"
            :disabled="isLoading"
            class="theme-btn-secondary px-4 py-2 text-xs"
            @click="refreshActiveTab"
          >
            <span class="material-symbols-outlined text-base" :class="isLoading ? 'animate-spin' : ''">refresh</span>
            <span>{{ isLoading ? 'Actualizando...' : 'Actualizar' }}</span>
          </button>
        </div>
      </div>

      <!-- Barra compacta de filtros globales -->
      <div
        v-if="activeTab !== 'tarifas' && activeTab !== 'cortes'"
        class="flex flex-wrap items-center gap-3"
      >
        <div class="w-full sm:w-56">
          <BaseSelect
            v-model="periodKey"
            size="sm"
            :options="periodSelectOptions"
            @change="onPeriodChange"
          />
        </div>

        <div v-if="periodKey === 'custom'" class="flex flex-wrap items-center gap-2">
          <input v-model="customFrom" type="date" class="theme-input py-2 px-2.5 text-xs font-numeric w-36" />
          <span class="text-xs text-outline">a</span>
          <input v-model="customTo" type="date" class="theme-input py-2 px-2.5 text-xs font-numeric w-36" />
          <button type="button" class="theme-btn-primary px-3.5 py-2 text-xs" @click="applyFilters">Aplicar</button>
        </div>

        <div v-if="activeTab !== 'online'" class="w-full sm:w-56">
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
              Ingresos menos gastos operativos y comisiones Stripe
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

        <!-- Desglose Tienda en Línea: Café, Envíos, Comisiones Stripe y Guías -->
        <div class="theme-card p-5 sm:p-6 space-y-4">
          <div class="flex flex-wrap items-center justify-between gap-2 border-b border-outline-variant/20 pb-3">
            <div>
              <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
                Desglose Tienda en Línea
              </h2>
              <p class="text-xs text-silver-muted">
                Separa las ventas de café de los envíos cobrados, comisiones de Stripe y costo real de guías.
              </p>
            </div>
            <button
              type="button"
              class="text-[11px] text-primary hover:underline font-medium"
              @click="switchTab('online')"
            >
              Ver ventas en línea &rarr;
            </button>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 font-numeric">
            <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                Ventas de Café
              </span>
              <p class="text-lg font-semibold text-on-surface">
                {{ formatMxn(dashboard.kpis.online_products_revenue_mxn ?? dashboard.kpis.online_revenue_mxn) }}
              </p>
              <p class="text-[10.5px] text-silver-muted font-jakarta">
                Solo productos
              </p>
            </div>

            <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                Envíos Cobrados
              </span>
              <p class="text-lg font-semibold text-on-surface">
                {{ formatMxn(dashboard.kpis.online_shipping_revenue_mxn ?? 0) }}
              </p>
              <p class="text-[10.5px] text-silver-muted">
                Sin IVA {{ formatMxn(dashboard.kpis.online_shipping_base_mxn ?? 0) }} · IVA incl. {{ formatMxn(dashboard.kpis.online_shipping_tax_mxn ?? 0) }}
              </p>
            </div>

            <div class="p-4 rounded-xl bg-surface-container-lowest border border-error/30 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-error block">
                Comisiones Stripe
              </span>
              <p class="text-lg font-semibold text-error">
                &minus;{{ formatMxn(dashboard.kpis.online_gateway_fees_mxn ?? 0) }}
              </p>
              <p class="text-[10.5px] text-silver-muted">
                Com. {{ formatMxn(dashboard.kpis.online_gateway_fee_base_mxn ?? 0) }} + IVA {{ formatMxn(dashboard.kpis.online_gateway_fee_vat_mxn ?? 0) }}
              </p>
            </div>

            <div class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/20 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                Costo de Guías
              </span>
              <p class="text-lg font-semibold text-on-surface">
                &minus;{{ formatMxn(dashboard.kpis.effective_shipping_cost_mxn ?? 0) }}
              </p>
              <p
                class="text-[10.5px] font-medium"
                :class="(dashboard.kpis.shipping_net_balance_mxn ?? 0) >= 0 ? 'text-emerald-400' : 'text-amber-300'"
              >
                Envíos: {{ (dashboard.kpis.shipping_net_balance_mxn ?? 0) >= 0 ? '+' : '' }}{{ formatMxn(dashboard.kpis.shipping_net_balance_mxn ?? 0) }}
              </p>
            </div>

            <div class="p-4 rounded-xl bg-emerald-500/8 border border-emerald-500/35 space-y-1">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-emerald-400 block">
                Neto Libre Online
              </span>
              <p class="text-lg font-semibold text-emerald-400">
                {{
                  formatMxn(
                    Number(dashboard.kpis.online_revenue_mxn || 0)
                      - Number(dashboard.kpis.online_gateway_fees_mxn || 0)
                      - Number(dashboard.kpis.effective_shipping_cost_mxn || 0)
                  )
                }}
              </p>
              <p class="text-[10.5px] text-silver-muted font-jakarta">
                Después de Stripe y guías
              </p>
            </div>
          </div>
        </div>

        <!-- Gráfica / Tabla de Evolución Mensual -->
        <AdminMonthlyChart :months="dashboard.monthly_evolution" />

        <!-- Gastos por Categoría + Equipo -->
        <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div class="theme-card p-6 space-y-4">
            <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
              <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Gastos por Categoría</h2>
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
              <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Operación por Integrante</h2>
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

        <!-- Rendimiento por Presentación -->
        <div class="theme-card p-6 space-y-4">
          <div class="flex items-center justify-between border-b border-outline-variant/20 pb-3">
            <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Rendimiento por Presentación</h2>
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
        <div class="md:col-span-5">
          <BaseField
            v-model="salesFilters.search"
            size="sm"
            placeholder="Buscar cliente, folio o nota..."
            @keyup.enter="triggerImmediateDirectSalesSearch"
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
                <th class="py-3 px-3">Método</th>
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
                <td class="py-3.5 px-3 align-top whitespace-nowrap">
                  <span class="text-on-surface text-xs font-medium">{{ sale.payment_method_label || '—' }}</span>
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
        <div class="md:col-span-6">
          <BaseField
            v-model="expenseFilters.search"
            size="sm"
            placeholder="Buscar descripción o responsable..."
            @keyup.enter="triggerImmediateExpensesSearch"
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
    <AdminTariffsTab
      v-if="activeTab === 'tarifas'"
      :tariffs="tariffs"
      :storefront-settings="storefrontSettings"
      @updated="fetchTariffs"
      @notify="notify"
    />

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
import AdminMonthlyChart from '~/components/admin/AdminMonthlyChart.vue'
import AdminOnlineSalesTab from '~/components/admin/AdminOnlineSalesTab.vue'
import AdminTariffsTab from '~/components/admin/AdminTariffsTab.vue'
import BaseField from '~/components/ui/BaseField.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import { useAuthStore } from '~/stores/auth'
import type {
  AdminBusinessExpense,
  AdminDirectSale,
  AdminDirectSalesResponse,
  AdminExpensesResponse,
  AdminFinanceDashboardResponse,
  AdminProductTariff,
  AdminStorefrontSettings,
} from '~/types/shop'

definePageMeta({
  layout: 'admin',
  middleware: ['admin'],
})

const route = useRoute()
const router = useRouter()
const api = useApi()
const { confirm: confirmAction } = useConfirm()
const config = useRuntimeConfig()
const authStore = useAuthStore()
const tokenCookie = useCookie<string | null>('auth_token')

type TabKey = 'resumen' | 'online' | 'ventas' | 'gastos' | 'cortes' | 'tarifas'

const tabMeta: Record<TabKey, { title: string; subtitle: string }> = {
  resumen: {
    title: 'Resumen Financiero',
    subtitle: 'Balance consolidado entre tienda en línea, ventas directas, gastos y caja.',
  },
  online: {
    title: 'Ventas en Línea',
    subtitle: 'Pedidos generados desde la tienda web y pagos confirmados.',
  },
  ventas: {
    title: 'Ventas Directas',
    subtitle: 'Registro y control de ventas directas, mayoreo, revendedores y muestras.',
  },
  gastos: {
    title: 'Gastos y Movimientos',
    subtitle: 'Egresos operativos, compras de insumos, aportes y retiros.',
  },
  cortes: {
    title: 'Cierres de Caja',
    subtitle: 'Saldo inicial, conciliación entre banco y efectivo, y cortes históricos.',
  },
  tarifas: {
    title: 'Costos y Tarifas',
    subtitle: 'Costos unitarios por presentación, márgenes y precios escalonados.',
  },
}

const validTabs: TabKey[] = ['resumen', 'online', 'ventas', 'gastos', 'cortes', 'tarifas']

function parseTab(raw: unknown): TabKey {
  if (typeof raw === 'string' && validTabs.includes(raw as TabKey)) {
    return raw as TabKey
  }
  return 'resumen'
}

const activeTab = ref<TabKey>(parseTab(route.query.tab))
const currentTabMeta = computed(() => tabMeta[activeTab.value])

useHead(() => ({
  title: `Panel Admin · ${currentTabMeta.value.title} · ALTABRUMA`,
}))

const isLoading = ref(false)
const isExporting = ref(false)
const feedbackMsg = ref<string | null>(null)
const feedbackType = ref<'success' | 'error'>('success')

const periodSelectOptions = [
  { value: 'all', label: 'Periodo: Todo' },
  { value: 'this_week', label: 'Periodo: Esta semana' },
  { value: 'this_month', label: 'Periodo: Este mes' },
  { value: 'last_month', label: 'Periodo: Mes pasado' },
  { value: 'custom', label: 'Periodo: Personalizado' },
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
const storefrontSettings = ref<AdminStorefrontSettings>({
  base_shipping_cost_mxn: 150,
  free_shipping_threshold_mxn: 999,
  spei_discount_percent: 0,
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
  const res = await api.get<{ tariffs: AdminProductTariff[]; storefront_settings?: AdminStorefrontSettings }>('/admin/finance/tariffs')
  tariffs.value = res.tariffs
  if (res.storefront_settings) {
    storefrontSettings.value = res.storefront_settings
  }
}

let directSalesSeq = 0
let expensesSeq = 0
let directSalesDebounceTimer: ReturnType<typeof setTimeout> | null = null
let expensesDebounceTimer: ReturnType<typeof setTimeout> | null = null

async function fetchDirectSales() {
  const reqId = ++directSalesSeq
  const q: Record<string, string> = { per_page: '50' }
  if (salesFilters.search.trim()) q.search = salesFilters.search.trim()
  if (salesFilters.payment_status !== 'all') q.payment_status = salesFilters.payment_status
  if (salesFilters.delivery_status !== 'all') q.delivery_status = salesFilters.delivery_status
  if (salesFilters.pricing_tier !== 'all') q.pricing_tier = salesFilters.pricing_tier
  if (selectedUserId.value) q.user_id = selectedUserId.value
  if (dashboard.value?.period.from) q.from = dashboard.value.period.from
  if (dashboard.value?.period.to) q.to = dashboard.value.period.to

  const res = await api.get<AdminDirectSalesResponse>('/admin/finance/direct-sales', { query: q })
  if (reqId !== directSalesSeq) return
  directSales.value = res.sales
  directSalesSummary.value = res.summary
}

async function fetchExpenses() {
  const reqId = ++expensesSeq
  const q: Record<string, string> = { per_page: '60' }
  if (expenseFilters.search.trim()) q.search = expenseFilters.search.trim()
  if (expenseFilters.entry_type !== 'all') q.entry_type = expenseFilters.entry_type
  if (expenseFilters.category !== 'all') q.category = expenseFilters.category
  if (selectedUserId.value) q.user_id = selectedUserId.value
  if (dashboard.value?.period.from) q.from = dashboard.value.period.from
  if (dashboard.value?.period.to) q.to = dashboard.value.period.to

  const res = await api.get<AdminExpensesResponse>('/admin/finance/expenses', { query: q })
  if (reqId !== expensesSeq) return
  expenses.value = res.expenses
  expensesSummary.value = res.summary
}

function triggerImmediateDirectSalesSearch() {
  if (directSalesDebounceTimer) clearTimeout(directSalesDebounceTimer)
  void fetchDirectSales()
}

function triggerImmediateExpensesSearch() {
  if (expensesDebounceTimer) clearTimeout(expensesDebounceTimer)
  void fetchExpenses()
}

watch(
  () => salesFilters.search,
  () => {
    if (directSalesDebounceTimer) clearTimeout(directSalesDebounceTimer)
    directSalesDebounceTimer = setTimeout(() => {
      void fetchDirectSales()
    }, 280)
  }
)

watch(
  () => expenseFilters.search,
  () => {
    if (expensesDebounceTimer) clearTimeout(expensesDebounceTimer)
    expensesDebounceTimer = setTimeout(() => {
      void fetchExpenses()
    }, 280)
  }
)

onBeforeUnmount(() => {
  if (directSalesDebounceTimer) clearTimeout(directSalesDebounceTimer)
  if (expensesDebounceTimer) clearTimeout(expensesDebounceTimer)
})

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
  if (activeTab.value === key) return
  activeTab.value = key
  await router.replace({ query: key === 'resumen' ? {} : { tab: key } })
  await refreshActiveTab()
}

watch(
  () => route.query.tab,
  (rawTab) => {
    const nextTab = parseTab(rawTab)
    if (nextTab !== activeTab.value) {
      activeTab.value = nextTab
      void refreshActiveTab()
    }
  }
)

function onPeriodChange() {
  if (periodKey.value !== 'custom') applyFilters()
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
  const confirmed = await confirmAction({
    title: 'Eliminar venta directa',
    message: '¿Seguro que deseas eliminar esta venta del registro?',
    highlight: sale.sale_number,
    detail: 'Si esta venta descontó inventario, el stock se reintegrará automáticamente.',
    confirmText: 'Eliminar venta',
    variant: 'danger',
  })
  if (!confirmed) return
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
  const confirmed = await confirmAction({
    title: 'Eliminar movimiento',
    message: `¿Seguro que deseas eliminar "${exp.description}"?`,
    detail: 'El monto dejará de contarse en los totales del periodo y en el saldo de caja.',
    confirmText: 'Eliminar movimiento',
    variant: 'danger',
  })
  if (!confirmed) return
  try {
    await api.delete(`/admin/finance/expenses/${exp.id}`)
    notify('Movimiento eliminado.')
    await refreshActiveTab()
  } catch {
    notify('No se pudo eliminar el movimiento.', 'error')
  }
}

onMounted(() => {
  refreshActiveTab()
})
</script>
