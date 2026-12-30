<template>
  <section class="space-y-8">
    <!-- Configuración de Tienda en Línea: Envío e Incentivo SPEI -->
    <form
      class="theme-card p-5 sm:p-6 space-y-4 border-primary/30"
      @submit.prevent="saveStorefrontSettings"
    >
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-outline-variant/20 pb-3">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
            Tienda en Línea: Envío e Incentivo SPEI
          </h2>
          <p class="text-xs text-silver-muted mt-0.5">
            Ajusta el envío estándar, el monto para envío gratis y el descuento opcional al pagar con transferencia SPEI.
          </p>
        </div>
        <button
          type="submit"
          :disabled="isSavingSettings"
          class="theme-btn-primary px-4 py-2 text-[11px] shrink-0"
        >
          {{ isSavingSettings ? 'Guardando...' : 'Guardar reglas' }}
        </button>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BaseNumberInput
          v-model="settingsForm.base_shipping_cost_mxn"
          label="Envío estándar IVA incluido (MXN)"
          size="sm"
          :min="0"
          step="1"
          :button-step="10"
          required
        />
        <BaseNumberInput
          v-model="settingsForm.free_shipping_threshold_mxn"
          label="Envío gratis desde (MXN)"
          size="sm"
          :min="0"
          step="1"
          :button-step="50"
          required
        />
        <BaseNumberInput
          v-model="settingsForm.spei_discount_percent"
          label="Descuento pagando con SPEI (%)"
          size="sm"
          :min="0"
          :max="50"
          step="0.5"
          :button-step="0.5"
          required
        />
      </div>

      <p class="text-[11px] text-silver-muted">
        <span v-if="Number(settingsForm.spei_discount_percent) > 0" class="text-emerald-400 font-medium">
          Activo: los clientes que elijan Transferencia SPEI ahorrarán {{ settingsForm.spei_discount_percent }}% en café (no aplica en suscripciones).
        </span>
        <span v-else>
          En <strong class="text-on-surface">0%</strong> el incentivo SPEI está desactivado. Sugerencia: 3% para reducir comisiones de tarjeta en Stripe.
        </span>
      </p>
    </form>

    <!-- Grupos por línea de café -->
    <div v-if="coffeeGroups.length === 0 && sampleTariffs.length === 0" class="theme-card p-10 text-center space-y-2">
      <span class="material-symbols-outlined text-3xl text-outline">price_change</span>
      <p class="text-sm text-on-surface">No hay tarifas configuradas todavía.</p>
    </div>

    <div
      v-for="group in coffeeGroups"
      :key="group.category"
      class="space-y-3.5"
    >
      <!-- Cabecera de línea + acceso rápido de costo/kg -->
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
            {{ group.title }}
          </h2>
          <p class="text-xs text-silver-muted font-numeric mt-0.5">
            Costo café de referencia:
            <strong class="text-on-surface">{{ formatMxn(group.costPerKg) }}</strong> / kg
          </p>
        </div>

        <button
          v-if="group.canBulkUpdate && activeBulkCategory !== group.category"
          type="button"
          class="theme-btn-secondary px-3.5 py-1.5 text-[10.5px]"
          @click="openBulkEditor(group.category, group.costPerKg)"
        >
          <span class="material-symbols-outlined text-sm text-primary">tune</span>
          <span>Actualizar costo/kg</span>
        </button>
      </div>

      <!-- Barra inline para actualizar costo por kg de la línea -->
      <form
        v-if="activeBulkCategory === group.category"
        class="theme-card p-4 border-primary/35 flex flex-col sm:flex-row sm:items-end justify-between gap-3"
        @submit.prevent="applyBulkCost(group.category)"
      >
        <div class="flex flex-col sm:flex-row sm:items-end gap-3 flex-1">
          <div class="w-full sm:w-56">
            <BaseNumberInput
              v-model="bulkCostPerKg"
              label="Nuevo costo por kg (MXN)"
              size="sm"
              :min="0"
              step="0.01"
              :button-step="1"
              required
            />
          </div>
          <p class="text-[11px] text-silver-muted pb-2">
            Recalcula proporcionalmente las presentaciones de <strong class="text-on-surface">250g</strong>, <strong class="text-on-surface">500g</strong> y <strong class="text-on-surface">1 kg</strong> de esta línea.
          </p>
        </div>
        <div class="flex items-center gap-2 shrink-0">
          <button
            type="button"
            class="theme-btn-secondary px-3.5 py-2 text-[11px]"
            :disabled="isApplyingBulk"
            @click="activeBulkCategory = null"
          >
            Cancelar
          </button>
          <button
            type="submit"
            :disabled="isApplyingBulk"
            class="theme-btn-primary px-4 py-2 text-[11px]"
          >
            {{ isApplyingBulk ? 'Aplicando...' : 'Aplicar a 250g / 500g / 1kg' }}
          </button>
        </div>
      </form>

      <!-- Tarjetas por presentación (250g / 500g / 1 kg) -->
      <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <article
          v-for="tariff in group.items"
          :key="tariff.id"
          class="theme-card p-5 flex flex-col justify-between gap-4 hover:border-primary/35 transition-colors"
        >
          <!-- Fila superior: Peso + Margen + Editar -->
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2">
              <span class="font-numeric text-xs font-semibold px-2.5 py-0.5 rounded-md bg-surface-container-highest text-on-surface border border-outline-variant/25">
                {{ weightLabel(tariff.weight_grams) }}
              </span>
              <span
                class="font-numeric text-[10.5px] font-semibold px-2 py-0.5 rounded-full border"
                :class="marginBadgeClasses(tariff.public_margin_percent)"
              >
                {{ formatPercent(tariff.public_margin_percent) }} margen
              </span>
            </div>

            <button
              type="button"
              class="theme-btn-secondary px-3 py-1.5 text-[10.5px]"
              @click="openEditDrawer(tariff)"
            >
              <span class="material-symbols-outlined text-sm text-primary">edit</span>
              <span>Editar</span>
            </button>
          </div>

          <!-- Bloque principal: Precio público + Costo y Utilidad -->
          <div class="flex items-end justify-between gap-3">
            <div>
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                Precio público
              </span>
              <span class="font-numeric text-2xl font-semibold text-primary tracking-tight">
                {{ formatMxn(tariff.public_price_mxn) }}
              </span>
            </div>

            <div class="text-right font-numeric">
              <span class="block text-[11px] text-silver-muted">
                Costo <strong class="text-on-surface">{{ formatMxn(tariff.unit_cost_mxn) }}</strong>
              </span>
              <span
                class="block text-xs font-semibold mt-0.5"
                :class="(tariff.public_price_mxn - tariff.unit_cost_mxn) >= 0 ? 'text-emerald-400' : 'text-error'"
              >
                {{ formatProfit(tariff.public_price_mxn - tariff.unit_cost_mxn) }}
              </span>
            </div>
          </div>

          <!-- Desglose compacto de costos -->
          <div class="rounded-lg bg-surface-container-lowest/80 border border-outline-variant/15 px-3 py-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-numeric text-silver-muted">
            <span>Café <strong class="text-on-surface">{{ formatMxn(tariff.coffee_cost_mxn) }}</strong></span>
            <span>Bolsa <strong class="text-on-surface">{{ formatMxn(tariff.bag_cost_mxn) }}</strong></span>
            <span>Etiq. <strong class="text-on-surface">{{ formatMxn(tariff.label_cost_mxn) }}</strong></span>
            <span :class="Number(tariff.commission_cost_mxn) === 0 ? 'opacity-55' : ''">
              Comis. <strong class="text-on-surface">{{ formatMxn(tariff.commission_cost_mxn) }}</strong>
            </span>
          </div>

          <!-- Escalera de precios por volumen / revendedor -->
          <div class="grid grid-cols-4 gap-2 pt-3 border-t border-outline-variant/15">
            <div
              v-for="tier in priceLadder(tariff)"
              :key="tier.label"
              class="min-w-0"
            >
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                {{ tier.label }}
              </span>
              <span class="font-numeric text-xs font-semibold text-on-surface block mt-0.5">
                {{ formatCompactMxn(tier.price) }}
              </span>
              <span
                class="font-numeric text-[10px] block"
                :class="marginTextClass(tier.margin)"
              >
                {{ formatPercent(tier.margin) }}
              </span>
            </div>
          </div>
        </article>
      </div>
    </div>

    <!-- Sección de Muestras y Cortesías -->
    <div v-if="sampleTariffs.length > 0" class="space-y-3.5 pt-2">
      <div>
        <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
          Muestras y Cortesías
        </h2>
        <p class="text-xs text-silver-muted mt-0.5">
          Presentaciones de uso interno sin precio de venta al público.
        </p>
      </div>

      <div class="space-y-3">
        <article
          v-for="sample in sampleTariffs"
          :key="sample.id"
          class="theme-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-primary/35 transition-colors"
        >
          <div class="space-y-1.5">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-semibold text-on-surface">{{ sample.display_name }}</span>
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-surface-container-highest text-silver border border-outline-variant/30">
                Uso interno
              </span>
            </div>
            <div class="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-numeric text-silver-muted">
              <span>Café <strong class="text-on-surface">{{ formatMxn(sample.coffee_cost_mxn) }}</strong></span>
              <span>Bolsa <strong class="text-on-surface">{{ formatMxn(sample.bag_cost_mxn) }}</strong></span>
              <span>Etiq. <strong class="text-on-surface">{{ formatMxn(sample.label_cost_mxn) }}</strong></span>
              <span v-if="Number(sample.commission_cost_mxn) > 0">
                Comis. <strong class="text-on-surface">{{ formatMxn(sample.commission_cost_mxn) }}</strong>
              </span>
            </div>
          </div>

          <div class="flex items-center justify-between md:justify-end gap-5 shrink-0">
            <div class="md:text-right">
              <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                Costo final
              </span>
              <span class="font-numeric text-lg font-semibold text-primary">
                {{ formatMxn(sample.unit_cost_mxn) }}
              </span>
            </div>

            <button
              type="button"
              class="theme-btn-secondary px-3.5 py-2 text-[10.5px]"
              @click="openEditDrawer(sample)"
            >
              <span class="material-symbols-outlined text-sm text-primary">edit</span>
              <span>Editar</span>
            </button>
          </div>
        </article>
      </div>
    </div>

    <!-- Drawer lateral de edición -->
    <Teleport to="body">
      <div
        v-if="editingTariff"
        class="fixed inset-0 z-50 flex justify-end"
      >
        <div
          class="fixed inset-0 bg-black/65 backdrop-blur-xs"
          @click="closeEditDrawer"
        />

        <aside
          class="relative z-10 w-full max-w-lg bg-surface border-l border-outline-variant/25 shadow-2xl flex flex-col h-full"
          role="dialog"
          aria-modal="true"
          :aria-label="`Editar ${editingTariff.display_name}`"
        >
          <!-- Header drawer -->
          <div class="px-6 py-5 border-b border-outline-variant/20 flex items-start justify-between gap-3 shrink-0">
            <div>
              <h2 class="font-jakarta text-lg font-semibold tracking-tight text-on-surface">
                {{ editingTariff.display_name }}
              </h2>
              <p class="text-xs text-silver-muted mt-0.5">
                {{ editingTariff.category_label }} &middot; {{ weightLabel(editingTariff.weight_grams) }}
              </p>
            </div>
            <button
              type="button"
              class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-high/60 transition-colors"
              aria-label="Cerrar panel"
              @click="closeEditDrawer"
            >
              <span class="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <!-- Métricas en vivo -->
          <div class="px-6 py-4 bg-surface-container-lowest/70 border-b border-outline-variant/15 shrink-0">
            <div v-if="!editingTariff.is_sample" class="grid grid-cols-3 gap-3">
              <div class="rounded-lg bg-surface-container-low border border-outline-variant/20 p-3">
                <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                  Costo final
                </span>
                <span class="font-numeric text-base font-semibold text-on-surface block mt-0.5">
                  {{ formatMxn(liveUnitCost) }}
                </span>
              </div>
              <div class="rounded-lg bg-surface-container-low border border-outline-variant/20 p-3">
                <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                  Utilidad púb.
                </span>
                <span
                  class="font-numeric text-base font-semibold block mt-0.5"
                  :class="livePublicProfit >= 0 ? 'text-emerald-400' : 'text-error'"
                >
                  {{ formatProfit(livePublicProfit) }}
                </span>
              </div>
              <div class="rounded-lg bg-surface-container-low border border-outline-variant/20 p-3">
                <span class="font-label-caps text-[9.5px] uppercase tracking-wider text-outline block">
                  Margen púb.
                </span>
                <span
                  class="font-numeric text-base font-semibold block mt-0.5"
                  :class="marginTextClass(livePublicMargin)"
                >
                  {{ formatPercent(livePublicMargin) }}
                </span>
              </div>
            </div>
            <div v-else class="rounded-lg bg-surface-container-low border border-outline-variant/20 p-3 flex items-center justify-between">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline">
                Costo final por muestra
              </span>
              <span class="font-numeric text-lg font-semibold text-primary">
                {{ formatMxn(liveUnitCost) }}
              </span>
            </div>
          </div>

          <!-- Formulario -->
          <form
            id="tariff-edit-form"
            class="flex-1 overflow-y-auto px-6 py-5 space-y-6"
            @submit.prevent="saveTariff"
          >
            <!-- Costos unitarios -->
            <div class="space-y-3.5">
              <div>
                <h3 class="font-jakarta text-sm font-semibold text-on-surface">
                  Estructura de Costos (MXN)
                </h3>
                <p class="text-[11px] text-silver-muted mt-0.5">
                  El costo final de la presentación se suma automáticamente.
                </p>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <BaseNumberInput
                  v-model="editForm.coffee_cost_mxn"
                  label="Café"
                  size="sm"
                  :min="0"
                  step="0.01"
                  :button-step="1"
                  required
                />
                <BaseNumberInput
                  v-model="editForm.bag_cost_mxn"
                  label="Bolsa / Empaque"
                  size="sm"
                  :min="0"
                  step="0.01"
                  :button-step="1"
                  required
                />
                <BaseNumberInput
                  v-model="editForm.label_cost_mxn"
                  label="Etiqueta"
                  size="sm"
                  :min="0"
                  step="0.01"
                  :button-step="1"
                  required
                />
                <BaseNumberInput
                  v-model="editForm.commission_cost_mxn"
                  label="Comisión / Extra"
                  size="sm"
                  :min="0"
                  step="0.01"
                  :button-step="1"
                  required
                />
              </div>
            </div>

            <!-- Precios de venta -->
            <div v-if="!editingTariff.is_sample" class="space-y-3.5 pt-2 border-t border-outline-variant/15">
              <div>
                <h3 class="font-jakarta text-sm font-semibold text-on-surface">
                  Precios de Venta y Márgenes (MXN)
                </h3>
                <p class="text-[11px] text-silver-muted mt-0.5">
                  Ajusta los precios por canal y revisa tu utilidad real antes de guardar.
                </p>
              </div>

              <div class="space-y-4">
                <div>
                  <BaseNumberInput
                    v-model="editForm.public_price_mxn"
                    label="Precio Público"
                    size="sm"
                    :min="0"
                    step="0.01"
                    :button-step="5"
                    required
                  />
                  <p class="text-[11px] font-numeric mt-1" :class="marginTextClass(calcMargin(editForm.public_price_mxn))">
                    {{ formatTierSummary(editForm.public_price_mxn) }}
                  </p>
                </div>

                <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <BaseNumberInput
                      v-model="editForm.wholesale_5kg_price_mxn"
                      label="Mayoreo >5 kg"
                      size="sm"
                      :min="0"
                      step="0.01"
                      :button-step="5"
                      required
                    />
                    <p class="text-[11px] font-numeric mt-1" :class="marginTextClass(calcMargin(editForm.wholesale_5kg_price_mxn))">
                      {{ formatTierSummary(editForm.wholesale_5kg_price_mxn) }}
                    </p>
                  </div>

                  <div>
                    <BaseNumberInput
                      v-model="editForm.wholesale_10kg_price_mxn"
                      label="Mayoreo >10 kg"
                      size="sm"
                      :min="0"
                      step="0.01"
                      :button-step="5"
                      required
                    />
                    <p class="text-[11px] font-numeric mt-1" :class="marginTextClass(calcMargin(editForm.wholesale_10kg_price_mxn))">
                      {{ formatTierSummary(editForm.wholesale_10kg_price_mxn) }}
                    </p>
                  </div>

                  <div>
                    <BaseNumberInput
                      v-model="editForm.wholesale_20kg_price_mxn"
                      label="Mayoreo >20 kg"
                      size="sm"
                      :min="0"
                      step="0.01"
                      :button-step="5"
                      required
                    />
                    <p class="text-[11px] font-numeric mt-1" :class="marginTextClass(calcMargin(editForm.wholesale_20kg_price_mxn))">
                      {{ formatTierSummary(editForm.wholesale_20kg_price_mxn) }}
                    </p>
                  </div>

                  <div>
                    <BaseNumberInput
                      v-model="editForm.reseller_price_mxn"
                      label="Revendedor"
                      size="sm"
                      :min="0"
                      step="0.01"
                      :button-step="5"
                      required
                    />
                    <p class="text-[11px] font-numeric mt-1" :class="marginTextClass(calcMargin(editForm.reseller_price_mxn))">
                      {{ formatTierSummary(editForm.reseller_price_mxn) }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </form>

          <!-- Footer drawer -->
          <div class="px-6 py-4 border-t border-outline-variant/20 bg-surface-container-lowest/70 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              class="theme-btn-secondary px-4 py-2.5 text-xs"
              :disabled="isSaving"
              @click="closeEditDrawer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="tariff-edit-form"
              class="theme-btn-primary px-5 py-2.5 text-xs"
              :disabled="isSaving"
            >
              {{ isSaving ? 'Guardando...' : 'Guardar cambios' }}
            </button>
          </div>
        </aside>
      </div>
    </Teleport>
  </section>
</template>

<script setup lang="ts">
import BaseNumberInput from '~/components/ui/BaseNumberInput.vue'
import type { AdminProductTariff, AdminStorefrontSettings } from '~/types/shop'

const props = defineProps<{
  tariffs: AdminProductTariff[]
  storefrontSettings: AdminStorefrontSettings
}>()

const emit = defineEmits<{
  updated: []
  notify: [message: string, type?: 'success' | 'error']
}>()

const api = useApi()

const isSavingSettings = ref(false)
const settingsForm = reactive<AdminStorefrontSettings>({
  base_shipping_cost_mxn: props.storefrontSettings.base_shipping_cost_mxn ?? 150,
  free_shipping_threshold_mxn: props.storefrontSettings.free_shipping_threshold_mxn ?? 999,
  spei_discount_percent: props.storefrontSettings.spei_discount_percent ?? 0,
})

watch(
  () => props.storefrontSettings,
  (next) => {
    if (!next) return
    settingsForm.base_shipping_cost_mxn = Number(next.base_shipping_cost_mxn ?? 150)
    settingsForm.free_shipping_threshold_mxn = Number(next.free_shipping_threshold_mxn ?? 999)
    settingsForm.spei_discount_percent = Number(next.spei_discount_percent ?? 0)
  },
  { deep: true }
)

async function saveStorefrontSettings() {
  isSavingSettings.value = true
  try {
    const res = await api.put<{ message: string; storefront_settings: AdminStorefrontSettings }>(
      '/admin/finance/tariffs/storefront-settings',
      {
        base_shipping_cost_mxn: Number(settingsForm.base_shipping_cost_mxn || 0),
        free_shipping_threshold_mxn: Number(settingsForm.free_shipping_threshold_mxn || 0),
        spei_discount_percent: Number(settingsForm.spei_discount_percent || 0),
      }
    )
    emit('notify', res.message, 'success')
    emit('updated')
  } catch (err: any) {
    emit('notify', err?.data?.message || 'Error al guardar reglas de tienda online.', 'error')
  } finally {
    isSavingSettings.value = false
  }
}

const lineOrder = ['Premium', 'Premium en Grano', 'Tradicional']
const lineTitles: Record<string, string> = {
  Premium: 'Café Molido Premium',
  'Premium en Grano': 'Café Premium en Grano',
  Tradicional: 'Café Tradicional',
}

const coffeeGroups = computed(() => {
  const map = new Map<string, AdminProductTariff[]>()
  for (const t of props.tariffs) {
    if (t.is_sample) continue
    const list = map.get(t.category_label) ?? []
    list.push(t)
    map.set(t.category_label, list)
  }

  const orderedCategories = [
    ...lineOrder.filter((c) => map.has(c)),
    ...Array.from(map.keys()).filter((c) => !lineOrder.includes(c)),
  ]

  return orderedCategories.map((category) => {
    const items = (map.get(category) ?? []).slice().sort((a, b) => a.weight_grams - b.weight_grams)
    const ref1kg = items.find((i) => i.weight_grams === 1000) ?? items[0]
    return {
      category,
      title: lineTitles[category] ?? category,
      costPerKg: Number(ref1kg?.coffee_cost_per_kg_mxn ?? 0),
      canBulkUpdate: lineOrder.includes(category),
      items,
    }
  })
})

const sampleTariffs = computed(() =>
  props.tariffs.filter((t) => t.is_sample)
)

// --- Actualización rápida de costo por kg por línea ---
const activeBulkCategory = ref<string | null>(null)
const bulkCostPerKg = ref<number>(0)
const isApplyingBulk = ref(false)

function openBulkEditor(category: string, currentCostPerKg: number) {
  activeBulkCategory.value = category
  bulkCostPerKg.value = Number(currentCostPerKg || 0)
}

async function applyBulkCost(category: string) {
  isApplyingBulk.value = true
  try {
    const res = await api.post<{ message: string }>('/admin/finance/tariffs/bulk-coffee-cost', {
      category_label: category,
      coffee_cost_per_kg_mxn: Number(bulkCostPerKg.value || 0),
    })
    activeBulkCategory.value = null
    emit('notify', res.message, 'success')
    emit('updated')
  } catch (err: any) {
    emit('notify', err?.data?.message || 'Error al actualizar el costo por kg.', 'error')
  } finally {
    isApplyingBulk.value = false
  }
}

// --- Drawer lateral de edición ---
const editingTariff = ref<AdminProductTariff | null>(null)
const isSaving = ref(false)

const editForm = reactive({
  coffee_cost_mxn: 0,
  bag_cost_mxn: 0,
  label_cost_mxn: 0,
  commission_cost_mxn: 0,
  public_price_mxn: 0,
  wholesale_5kg_price_mxn: 0,
  wholesale_10kg_price_mxn: 0,
  wholesale_20kg_price_mxn: 0,
  reseller_price_mxn: 0,
})

function openEditDrawer(tariff: AdminProductTariff) {
  editingTariff.value = tariff
  editForm.coffee_cost_mxn = Number(tariff.coffee_cost_mxn || 0)
  editForm.bag_cost_mxn = Number(tariff.bag_cost_mxn || 0)
  editForm.label_cost_mxn = Number(tariff.label_cost_mxn || 0)
  editForm.commission_cost_mxn = Number(tariff.commission_cost_mxn || 0)
  editForm.public_price_mxn = Number(tariff.public_price_mxn || 0)
  editForm.wholesale_5kg_price_mxn = Number(tariff.wholesale_5kg_price_mxn || 0)
  editForm.wholesale_10kg_price_mxn = Number(tariff.wholesale_10kg_price_mxn || 0)
  editForm.wholesale_20kg_price_mxn = Number(tariff.wholesale_20kg_price_mxn || 0)
  editForm.reseller_price_mxn = Number(tariff.reseller_price_mxn || 0)
}

function closeEditDrawer() {
  if (isSaving.value) return
  editingTariff.value = null
}

const liveUnitCost = computed(() =>
  Math.round(
    (Number(editForm.coffee_cost_mxn || 0)
      + Number(editForm.bag_cost_mxn || 0)
      + Number(editForm.label_cost_mxn || 0)
      + Number(editForm.commission_cost_mxn || 0)) * 100
  ) / 100
)

const livePublicProfit = computed(() =>
  Math.round((Number(editForm.public_price_mxn || 0) - liveUnitCost.value) * 100) / 100
)

const livePublicMargin = computed(() => calcMargin(editForm.public_price_mxn))

function calcMargin(price: number | string): number {
  const num = Number(price || 0)
  if (num <= 0) return 0
  return Math.round(((num - liveUnitCost.value) / num) * 1000) / 10
}

function formatTierSummary(price: number | string): string {
  const profit = Number(price || 0) - liveUnitCost.value
  return `${formatProfit(profit)} · ${formatPercent(calcMargin(price))} margen`
}

async function saveTariff() {
  if (!editingTariff.value) return
  const target = editingTariff.value
  isSaving.value = true
  try {
    await api.patch<{ tariff: AdminProductTariff }>(`/admin/finance/tariffs/${target.id}`, {
      coffee_cost_mxn: Number(editForm.coffee_cost_mxn || 0),
      bag_cost_mxn: Number(editForm.bag_cost_mxn || 0),
      label_cost_mxn: Number(editForm.label_cost_mxn || 0),
      commission_cost_mxn: Number(editForm.commission_cost_mxn || 0),
      public_price_mxn: Number(editForm.public_price_mxn || 0),
      wholesale_5kg_price_mxn: Number(editForm.wholesale_5kg_price_mxn || 0),
      wholesale_10kg_price_mxn: Number(editForm.wholesale_10kg_price_mxn || 0),
      wholesale_20kg_price_mxn: Number(editForm.wholesale_20kg_price_mxn || 0),
      reseller_price_mxn: Number(editForm.reseller_price_mxn || 0),
    })
    editingTariff.value = null
    emit('notify', `Tarifa ${target.display_name} actualizada.`, 'success')
    emit('updated')
  } catch (err: any) {
    emit('notify', err?.data?.message || 'Error al guardar la tarifa.', 'error')
  } finally {
    isSaving.value = false
  }
}

// --- Helpers visuales ---
function weightLabel(grams: number): string {
  if (grams >= 1000 && grams % 1000 === 0) return `${grams / 1000} kg`
  return `${grams}g`
}

function priceLadder(t: AdminProductTariff) {
  return [
    { label: '>5 kg', price: t.wholesale_5kg_price_mxn, margin: t.wholesale_5kg_margin_percent },
    { label: '>10 kg', price: t.wholesale_10kg_price_mxn, margin: t.wholesale_10kg_margin_percent },
    { label: '>20 kg', price: t.wholesale_20kg_price_mxn, margin: t.wholesale_20kg_margin_percent },
    { label: 'Revend.', price: t.reseller_price_mxn, margin: t.reseller_margin_percent },
  ]
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function formatCompactMxn(val: number): string {
  const num = Number(val || 0)
  const hasDecimals = Math.abs(num % 1) > 0.001
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(num)
}

function formatProfit(val: number): string {
  const num = Number(val || 0)
  return `${num >= 0 ? '+' : ''}${formatMxn(num)}`
}

function formatPercent(val: number): string {
  return `${Number(val || 0).toFixed(1)}%`
}

function marginBadgeClasses(margin: number): string {
  if (margin >= 35) return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/35'
  if (margin >= 20) return 'bg-amber-500/15 text-amber-300 border-amber-500/35'
  return 'bg-error-container/35 text-error border-error/40'
}

function marginTextClass(margin: number): string {
  if (margin >= 35) return 'text-emerald-400'
  if (margin >= 20) return 'text-amber-300'
  return 'text-error'
}
</script>
