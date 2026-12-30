<template>
  <div class="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-8 space-y-6">
    <!-- Cabecera -->
    <section class="space-y-5">
      <div class="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <h1 class="font-jakarta text-2xl sm:text-3xl font-semibold tracking-tight text-on-surface">
            Inventario por Presentación
          </h1>
          <p class="text-xs sm:text-sm text-silver-muted mt-1">
            Control ágil de bolsas listas para venta, muestras internas y sincronización automática con gastos al registrar compras.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <NuxtLink to="/admin/equipo" class="theme-btn-secondary px-3.5 py-2.5 text-xs">
            <span class="material-symbols-outlined text-base text-primary">home_repair_service</span>
            <span>Equipo Interno</span>
          </NuxtLink>
          <button type="button" class="theme-btn-secondary px-4 py-2.5 text-xs" @click="openAdjustModal()">
            <span class="material-symbols-outlined text-base">tune</span>
            <span>Ajuste / Salida</span>
          </button>
          <button type="button" class="theme-btn-secondary px-4 py-2.5 text-xs border-primary/40 text-primary" @click="openPackModal()">
            <span class="material-symbols-outlined text-base">inventory</span>
            <span>Empacar Bolsas</span>
          </button>
          <button type="button" class="theme-btn-primary px-4 py-2.5 text-xs" @click="openNewLotModal">
            <span class="material-symbols-outlined text-base">add_box</span>
            <span>Nuevo Lote de Café</span>
          </button>
        </div>
      </div>

      <!-- Alertas -->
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
        <button type="button" class="opacity-80 hover:opacity-100" @click="feedbackMsg = null">
          <span class="material-symbols-outlined text-base">close</span>
        </button>
      </div>

      <!-- KPIs -->
      <div v-if="overview" class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">Bolsas en Stock</span>
          <span class="font-numeric text-3xl font-semibold text-on-surface block">{{ overview.summary.total_bags_on_hand }}</span>
        </div>
        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">Estado Óptimo</span>
          <span class="font-numeric text-3xl font-semibold text-emerald-400 block">{{ overview.summary.ok_count }}</span>
        </div>
        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">Por Reordenar</span>
          <span class="font-numeric text-3xl font-semibold text-amber-300 block">{{ overview.summary.reorder_count }}</span>
        </div>
        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">Sin Stock</span>
          <span class="font-numeric text-3xl font-semibold text-error block">{{ overview.summary.out_of_stock_count }}</span>
        </div>
        <div class="theme-card p-5 space-y-1.5 col-span-2 lg:col-span-1 border-primary/35">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">Valor en Inventario</span>
          <span class="font-numeric text-2xl font-semibold text-primary block">{{ formatMxn(overview.summary.total_inventory_value_mxn) }}</span>
        </div>
      </div>
    </section>

    <!-- Lotes de Café Registrados (Verde -> Tostado -> Costo/kg) -->
    <section v-if="overview" class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Lotes de Café (Costo Real por Kilo)</h2>
          <p class="text-[11px] text-silver-muted">
            Registra lo que pagaste y los kg finales recibidos; al empacar bolsas se toma ese costo/kg automáticamente.
          </p>
        </div>
        <button
          type="button"
          class="theme-btn-secondary px-3.5 py-1.5 text-[11px] border-primary/35 text-primary shrink-0"
          @click="openNewLotModal"
        >
          <span class="material-symbols-outlined text-sm">add</span>
          <span>Registrar Lote</span>
        </button>
      </div>

      <div v-if="!overview.production_lots?.length" class="p-8 text-center text-sm text-silver-muted">
        Aún no hay lotes de café registrados. Haz clic en <strong>+ Nuevo Lote de Café</strong> para capturar tu primera compra/tueste.
      </div>
      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 p-5">
        <div
          v-for="lot in overview.production_lots"
          :key="lot.id"
          class="p-4 rounded-xl bg-surface-container-lowest border space-y-3"
          :class="lot.remaining_weight_kg > 0 ? 'border-primary/35' : 'border-outline-variant/20 opacity-80'"
        >
          <div class="flex items-start justify-between gap-2">
            <div>
              <p class="font-numeric font-semibold text-primary">Lote {{ lot.lot_code }}</p>
              <p class="text-xs text-on-surface font-medium">{{ lot.category_label }}</p>
              <p class="text-[10.5px] text-outline font-numeric">{{ lot.received_at }}</p>
            </div>
            <div class="text-right font-numeric">
              <span class="text-[9.5px] font-label-caps uppercase text-outline block">Costo / kg</span>
              <strong class="text-lg text-primary">{{ formatMxn(lot.cost_per_kg_mxn) }}</strong>
            </div>
          </div>

          <div class="text-[11px] text-silver-muted font-numeric space-y-1">
            <p v-if="lot.green_weight_kg !== null">
              {{ lot.green_weight_kg }} kg verde &rarr; <strong class="text-on-surface">{{ lot.roasted_weight_kg }} kg final</strong>
              <span class="text-amber-300 ml-1">(Merma {{ lot.shrinkage_percent }}%)</span>
            </p>
            <p v-else>
              Recibido: <strong class="text-on-surface">{{ lot.roasted_weight_kg }} kg final</strong>
            </p>
            <p>Costo café del lote: <strong class="text-on-surface">{{ formatMxn(lot.total_cost_mxn) }}</strong></p>
            <template v-if="lot.profitability?.packed_bags_count > 0">
              <p>
                Empaque / etiq. / comis.: <strong class="text-on-surface">{{ formatMxn(lot.profitability.packaging_cost_mxn) }}</strong>
              </p>
              <p>
                Costo total empacado ({{ lot.profitability.packed_bags_count }} bolsas):
                <strong class="text-on-surface">{{ formatMxn(lot.profitability.total_packed_cost_mxn) }}</strong>
              </p>
            </template>
          </div>

          <!-- Utilidad estimada (público) y real cobrada -->
          <div
            v-if="lot.profitability?.packed_bags_count > 0"
            class="grid grid-cols-2 gap-2.5 p-3 rounded-lg bg-surface-container-low border border-outline-variant/20 font-numeric"
          >
            <div class="space-y-0.5">
              <span class="text-[9px] font-label-caps uppercase tracking-wider text-outline block">
                Utilidad Est. (Público)
              </span>
              <strong
                class="text-sm block"
                :class="lot.profitability.projected_profit_mxn >= 0 ? 'text-emerald-400' : 'text-error'"
              >
                {{ formatMxn(lot.profitability.projected_profit_mxn) }}
              </strong>
              <span class="text-[10px] text-silver-muted block">
                Margen {{ lot.profitability.projected_margin_percent }}% &middot; Vta. {{ formatMxn(lot.profitability.projected_revenue_mxn) }}
              </span>
            </div>

            <div class="space-y-0.5 border-l border-outline-variant/20 pl-2.5">
              <span class="text-[9px] font-label-caps uppercase tracking-wider text-outline block">
                Utilidad Real Cobrada
              </span>
              <strong
                class="text-sm block"
                :class="lot.profitability.realized_profit_mxn > 0 ? 'text-primary' : lot.profitability.realized_profit_mxn < 0 ? 'text-error' : 'text-silver-muted'"
              >
                {{ formatMxn(lot.profitability.realized_profit_mxn) }}
              </strong>
              <span class="text-[10px] text-silver-muted block">
                {{ lot.profitability.sold_bags_count }} / {{ lot.profitability.packed_bags_count }} bolsas vendidas
              </span>
            </div>
          </div>

          <div class="space-y-1">
            <div class="flex items-center justify-between text-[10.5px] font-numeric">
              <span class="text-outline">Por empacar</span>
              <strong :class="lot.remaining_weight_kg > 0 ? 'text-emerald-400' : 'text-silver-muted'">
                {{ lot.remaining_weight_kg }} kg / {{ lot.roasted_weight_kg }} kg
              </strong>
            </div>
            <div class="h-1.5 rounded-full bg-surface-container-high overflow-hidden">
              <div
                class="h-full rounded-full bg-primary transition-all"
                :style="{ width: `${lot.roasted_weight_kg > 0 ? Math.min(100, (lot.remaining_weight_kg / lot.roasted_weight_kg) * 100) : 0}%` }"
              />
            </div>
          </div>

          <div class="flex items-center justify-between pt-2.5 border-t border-outline-variant/15">
            <button
              v-if="lot.remaining_weight_kg > 0"
              type="button"
              class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/12 border border-primary/35 text-[11px] font-medium text-primary hover:bg-primary/20 hover:border-primary/60 transition-colors"
              @click="openPackModal(lot.id)"
            >
              <span class="material-symbols-outlined text-[15px]">package_2</span>
              <span>Empacar bolsas</span>
            </button>
            <span v-else class="text-[10.5px] text-silver-muted uppercase font-label-caps">Agotado</span>
            <div
              v-if="lot.can_edit ?? (lot.packed_weight_kg === 0 && (lot.profitability?.packed_bags_count ?? 0) === 0)"
              class="flex items-center gap-1.5"
            >
              <button
                type="button"
                class="w-8 h-8 rounded-lg border border-outline-variant/25 bg-surface-container-low/60 inline-flex items-center justify-center text-outline hover:text-primary hover:border-primary/45 hover:bg-primary/10 transition-colors"
                title="Editar lote sin empacar"
                aria-label="Editar lote"
                @click="openEditLotModal(lot)"
              >
                <span class="material-symbols-outlined text-[16px]">edit</span>
              </button>
              <button
                type="button"
                class="w-8 h-8 rounded-lg border border-outline-variant/25 bg-surface-container-low/60 inline-flex items-center justify-center text-outline hover:text-error hover:border-error/45 hover:bg-error-container/25 transition-colors"
                title="Eliminar lote sin empacar"
                aria-label="Eliminar lote"
                @click="deleteLot(lot)"
              >
                <span class="material-symbols-outlined text-[16px]">delete</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Tabla principal de las 10 presentaciones -->
    <section v-if="overview" class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
        <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Presentaciones Oficiales + Muestra Interna</h2>
        <button
          type="button"
          class="theme-btn-secondary px-3.5 py-1.5 text-[11px] shrink-0"
          @click="fetchOverview"
        >
          <span class="material-symbols-outlined text-sm" :class="isLoading ? 'animate-spin' : ''">refresh</span>
          <span>Actualizar</span>
        </button>
      </div>
      <div class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-3 px-4">Presentación</th>
              <th class="py-3 px-3">Estado</th>
              <th class="py-3 px-3 text-right">Stock Actual</th>
              <th class="py-3 px-3 text-right">Reservado</th>
              <th class="py-3 px-3 text-right">Disponible</th>
              <th class="py-3 px-3 text-right">Mínimo (Reorden)</th>
              <th class="py-3 px-3 text-right">Costo Prom.</th>
              <th class="py-3 px-3 text-right">Valor Stock</th>
              <th class="py-3 px-4 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr v-for="item in overview.presentations" :key="item.tariff_id" class="hover:bg-surface-container-high/25">
              <td class="py-3 px-4">
                <p class="font-medium text-on-surface">
                  {{ item.display_name }}
                  <span v-if="item.is_sample" class="ml-1.5 text-[9px] px-1.5 py-0.5 rounded bg-surface-container-highest text-silver-muted uppercase">Interna</span>
                </p>
                <p class="text-[10.5px] text-outline">{{ item.category_label }} &middot; {{ item.weight_grams }} g</p>
                <div v-if="item.active_lots?.length" class="flex flex-wrap gap-1 mt-1.5">
                  <span
                    v-for="lot in item.active_lots"
                    :key="lot.id"
                    class="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-surface-container-highest border border-primary/25 text-[10px] font-numeric text-silver"
                  >
                    <strong class="text-primary">Lote {{ lot.lot_code }}</strong>
                    <span>&middot; {{ lot.remaining_quantity }} pzas</span>
                    <span>&middot; {{ formatMxn(lot.unit_cost_mxn) }} c/u</span>
                  </span>
                </div>
              </td>
              <td class="py-3 px-3">
                <span
                  class="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider"
                  :class="
                    item.status === 'ok'
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : item.status === 'reorder'
                        ? 'bg-amber-500/15 text-amber-300 border border-amber-500/30'
                        : 'bg-error-container/30 text-error border border-error/35'
                  "
                >
                  {{ item.status_label }}
                </span>
              </td>
              <td class="py-3 px-3 text-right font-numeric font-semibold text-on-surface">{{ item.stock_on_hand }}</td>
              <td class="py-3 px-3 text-right font-numeric text-silver-muted">{{ item.stock_reserved }}</td>
              <td class="py-3 px-3 text-right font-numeric font-semibold" :class="item.available_stock <= 0 ? 'text-error' : 'text-primary'">
                {{ item.available_stock }}
              </td>
              <td class="py-3 px-3 text-right">
                <div v-if="item.inventory_item_id" class="w-24 ml-auto">
                  <BaseNumberInput
                    :model-value="item.reorder_threshold"
                    size="xs"
                    :min="0"
                    :step="1"
                    @change="(val) => updateThreshold(item, String(val))"
                  />
                </div>
              </td>
              <td class="py-3 px-3 text-right font-numeric text-silver">{{ formatMxn(item.average_unit_cost_mxn) }}</td>
              <td class="py-3 px-3 text-right font-numeric text-on-surface">{{ formatMxn(item.stock_value_mxn) }}</td>
              <td class="py-3 px-4 text-right whitespace-nowrap">
                <div class="inline-flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-primary/12 border border-primary/35 text-[11px] font-medium text-primary hover:bg-primary/20 hover:border-primary/60 transition-colors"
                    @click="openPackModalForCategory(item.category_label)"
                  >
                    <span class="material-symbols-outlined text-[15px]">package_2</span>
                    <span>Empacar</span>
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-[11px] font-medium text-silver-muted hover:text-on-surface hover:border-outline hover:bg-surface-container-high/50 transition-colors"
                    @click="openAdjustModal(item.inventory_item_id)"
                  >
                    <span class="material-symbols-outlined text-[15px]">tune</span>
                    <span>Ajustar</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Sección secundaria: Granel e Insumos -->
    <section v-if="overview && overview.supplies_and_bulk.length > 0" class="theme-card overflow-hidden">
      <button
        type="button"
        class="w-full px-6 py-4 flex items-center justify-between text-left hover:bg-surface-container-high/30 transition-colors"
        @click="showBulk = !showBulk"
      >
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Café a Granel e Insumos (Almacén)</h2>
          <p class="text-[11px] text-outline">{{ overview.supplies_and_bulk.length }} artículos vinculados al almacén principal</p>
        </div>
        <span class="material-symbols-outlined text-silver transition-transform" :class="showBulk ? 'rotate-180' : ''">expand_more</span>
      </button>

      <div v-if="showBulk" class="overflow-x-auto border-t border-outline-variant/20">
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-2.5 px-4">Artículo</th>
              <th class="py-2.5 px-3">Tipo</th>
              <th class="py-2.5 px-3 text-right">Stock</th>
              <th class="py-2.5 px-3 text-right">Unidad</th>
              <th class="py-2.5 px-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr v-for="sup in overview.supplies_and_bulk" :key="sup.inventory_item_id">
              <td class="py-2.5 px-4 text-on-surface font-medium">{{ sup.name }}</td>
              <td class="py-2.5 px-3 text-silver-muted">{{ sup.item_type_label }}</td>
              <td class="py-2.5 px-3 text-right font-numeric text-on-surface">{{ sup.stock_on_hand }}</td>
              <td class="py-2.5 px-3 text-right text-outline">{{ sup.unit_of_measure === 'grams' ? 'gramos' : 'pzas' }}</td>
              <td class="py-2.5 px-4 text-right whitespace-nowrap">
                <div class="inline-flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-primary/12 border border-primary/35 text-[11px] font-medium text-primary hover:bg-primary/20 hover:border-primary/60 transition-colors"
                    @click="openSupplyModal(sup.inventory_item_id)"
                  >
                    <span class="material-symbols-outlined text-[15px]">add</span>
                    <span>Entrada</span>
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-surface-container-lowest border border-outline-variant/30 text-[11px] font-medium text-silver-muted hover:text-on-surface hover:border-outline hover:bg-surface-container-high/50 transition-colors"
                    @click="openAdjustModal(sup.inventory_item_id)"
                  >
                    <span class="material-symbols-outlined text-[15px]">tune</span>
                    <span>Ajustar</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Historial de movimientos (Kardex) -->
    <section v-if="overview" class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between">
        <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">Últimos Movimientos (Kardex)</h2>
        <span class="text-xs text-outline font-numeric">{{ overview.recent_movements.length }} recientes</span>
      </div>
      <div v-if="overview.recent_movements.length === 0" class="p-10 text-center text-sm text-silver-muted">
        Sin movimientos de inventario registrados aún.
      </div>
      <div v-else class="overflow-x-auto">
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-3 px-4">Fecha</th>
              <th class="py-3 px-3">Artículo</th>
              <th class="py-3 px-3">Tipo</th>
              <th class="py-3 px-3 text-right">Cambio</th>
              <th class="py-3 px-3 text-right">Antes &rarr; Después</th>
              <th class="py-3 px-3">Notas</th>
              <th class="py-3 px-4">Responsable</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr v-for="mov in overview.recent_movements" :key="mov.id">
              <td class="py-2.5 px-4 font-numeric text-silver-muted whitespace-nowrap">
                {{ mov.created_at ? mov.created_at.slice(0, 16).replace('T', ' ') : '—' }}
              </td>
              <td class="py-2.5 px-3 text-on-surface font-medium">{{ mov.item_name }}</td>
              <td class="py-2.5 px-3 text-silver-muted">{{ mov.movement_type_label }}</td>
              <td
                class="py-2.5 px-3 text-right font-numeric font-semibold"
                :class="mov.quantity_delta >= 0 ? 'text-emerald-400' : 'text-error'"
              >
                {{ mov.quantity_delta >= 0 ? '+' : '' }}{{ mov.quantity_delta }}
              </td>
              <td class="py-2.5 px-3 text-right font-numeric text-silver">
                {{ mov.stock_before }} &rarr; {{ mov.stock_after }}
              </td>
              <td class="py-2.5 px-3 text-outline">{{ mov.notes || '—' }}</td>
              <td class="py-2.5 px-4 text-silver">{{ mov.created_by_name }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Modales extraídos como componentes reutilizables -->
    <AdminCoffeeLotModal
      :open="isLotModalOpen"
      :editing-lot="editingLot"
      @close="closeLotModal"
      @created="onLotCreated"
    />

    <AdminInventoryEntryModal
      :open="isEntryModalOpen"
      :overview="overview"
      :initial-lot-id="selectedLotId"
      :initial-mode="entryMode"
      :initial-item-id="selectedItemId"
      @close="isEntryModalOpen = false"
      @created="onModalSuccess"
      @request-new-lot="switchFromPackToNewLot"
    />

    <AdminInventoryAdjustModal
      :open="isAdjustModalOpen"
      :overview="overview"
      :initial-item-id="selectedItemId"
      @close="isAdjustModalOpen = false"
      @created="onModalSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import AdminCoffeeLotModal from '~/components/admin/AdminCoffeeLotModal.vue'
import AdminInventoryAdjustModal from '~/components/admin/AdminInventoryAdjustModal.vue'
import AdminInventoryEntryModal from '~/components/admin/AdminInventoryEntryModal.vue'
import BaseNumberInput from '~/components/ui/BaseNumberInput.vue'
import type {
  AdminProductionCoffeeLot,
  AdminSimpleInventoryOverview,
  AdminSimpleInventoryPresentation,
} from '~/types/shop'

definePageMeta({
  layout: 'admin',
  middleware: ['admin'],
})

useHead({
  title: 'Panel Admin · Inventario · ALTABRUMA',
})

const api = useApi()
const { confirm: confirmAction } = useConfirm()
const isLoading = ref(false)
const showBulk = ref(false)
const overview = ref<AdminSimpleInventoryOverview | null>(null)
const feedbackMsg = ref<string | null>(null)
const feedbackType = ref<'success' | 'error'>('success')

const isLotModalOpen = ref(false)
const editingLot = ref<AdminProductionCoffeeLot | null>(null)
const isEntryModalOpen = ref(false)
const isAdjustModalOpen = ref(false)
const entryMode = ref<'pack' | 'supply'>('pack')
const selectedLotId = ref<number | null>(null)
const selectedItemId = ref<number | null>(null)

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

async function fetchOverview() {
  isLoading.value = true
  try {
    overview.value = await api.get<AdminSimpleInventoryOverview>('/admin/inventory-panel/overview')
  } catch (err: any) {
    notify(err?.data?.message || 'No se pudo cargar el inventario.', 'error')
  } finally {
    isLoading.value = false
  }
}

function openPackModal(lotId?: number | null) {
  entryMode.value = 'pack'
  selectedLotId.value = lotId ?? null
  isEntryModalOpen.value = true
}

function openPackModalForCategory(categoryLabel: string) {
  const match = overview.value?.production_lots.find(
    (l) => l.category_label === categoryLabel && l.remaining_weight_kg > 0
  )
  openPackModal(match?.id ?? null)
}

function openSupplyModal(itemId?: number | null) {
  entryMode.value = 'supply'
  selectedItemId.value = itemId ?? null
  isEntryModalOpen.value = true
}

function openAdjustModal(itemId?: number | null) {
  selectedItemId.value = itemId ?? null
  isAdjustModalOpen.value = true
}

function openNewLotModal() {
  editingLot.value = null
  isLotModalOpen.value = true
}

function openEditLotModal(lot: AdminProductionCoffeeLot) {
  editingLot.value = lot
  isLotModalOpen.value = true
}

function closeLotModal() {
  isLotModalOpen.value = false
  editingLot.value = null
}

function switchFromPackToNewLot() {
  isEntryModalOpen.value = false
  openNewLotModal()
}

async function onLotCreated(payload: { message: string; lot_id: number }) {
  notify(payload.message)
  await fetchOverview()
}

async function deleteLot(lot: AdminProductionCoffeeLot) {
  const confirmed = await confirmAction({
    title: 'Eliminar lote de café',
    message: `¿Seguro que deseas eliminar este lote de ${lot.category_label}?`,
    highlight: `Lote ${lot.lot_code}`,
    detail: 'Solo se pueden eliminar lotes sin bolsas empacadas asociadas.',
    confirmText: 'Eliminar lote',
    variant: 'danger',
  })
  if (!confirmed) return
  try {
    await api.delete(`/admin/inventory-panel/lots/${lot.id}`)
    notify(`Lote ${lot.lot_code} eliminado.`)
    await fetchOverview()
  } catch (err: any) {
    notify(err?.data?.message || 'No se pudo eliminar el lote.', 'error')
  }
}

async function onModalSuccess(message: string) {
  notify(message)
  await fetchOverview()
}

async function updateThreshold(item: AdminSimpleInventoryPresentation, rawValue: string) {
  if (!item.inventory_item_id) return
  const val = Number(rawValue)
  if (Number.isNaN(val) || val < 0) return
  try {
    await api.patch(`/admin/inventory-panel/items/${item.inventory_item_id}/threshold`, { reorder_threshold: val })
    notify(`Mínimo de ${item.display_name} actualizado a ${val}.`)
    await fetchOverview()
  } catch {
    notify('No se pudo actualizar el punto de reorden.', 'error')
  }
}

onMounted(() => {
  fetchOverview()
})
</script>
