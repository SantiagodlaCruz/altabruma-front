<template>
  <div class="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-8 space-y-6">
    <!-- Cabecera -->
    <section class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <h1 class="font-jakarta text-2xl sm:text-3xl font-semibold tracking-tight text-on-surface">
            Equipo Interno y Herramientas
          </h1>
          <p class="text-xs sm:text-sm text-silver-muted mt-1">
            Control de selladoras, equipo de grabación, básculas, mobiliario y herramientas de operación.
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            :disabled="isLoading"
            class="theme-btn-secondary px-4 py-2 text-xs"
            @click="fetchAssets"
          >
            <span class="material-symbols-outlined text-base" :class="isLoading ? 'animate-spin' : ''">refresh</span>
            <span>{{ isLoading ? 'Actualizando...' : 'Actualizar' }}</span>
          </button>
          <button
            type="button"
            class="theme-btn-primary px-5 py-2 text-xs"
            @click="openCreateDrawer"
          >
            <span class="material-symbols-outlined text-base">add</span>
            <span>Registrar Equipo</span>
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

      <!-- 4 KPIs -->
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
            Unidades en Uso
          </span>
          <span class="font-numeric text-3xl font-semibold text-on-surface block">
            {{ summary.active_units_count }}
          </span>
          <span class="text-[11px] text-silver-muted">
            Piezas activas del negocio
          </span>
        </div>

        <div class="theme-card p-5 space-y-1.5 border-emerald-500/30">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-emerald-400 block">
            Equipos Activos
          </span>
          <span class="font-numeric text-3xl font-semibold text-emerald-400 block">
            {{ summary.active_records_count }}
          </span>
          <span class="text-[11px] text-silver-muted">
            {{ summary.total_records }} registro(s) en total
          </span>
        </div>

        <div class="theme-card p-5 space-y-1.5">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
            Mantenimiento / Baja
          </span>
          <span class="font-numeric text-3xl font-semibold text-amber-300 block">
            {{ summary.maintenance_count + summary.retired_count }}
          </span>
          <span class="text-[11px] text-silver-muted">
            {{ summary.maintenance_count }} mant. &middot; {{ summary.retired_count }} baja
          </span>
        </div>

        <div class="theme-card p-5 space-y-1.5 border-primary/35">
          <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
            Valor en Equipo Activo
          </span>
          <span class="font-numeric text-2xl font-semibold text-primary block">
            {{ formatMxn(summary.active_value_mxn) }}
          </span>
          <span class="text-[11px] text-silver-muted">
            Excluye dados de baja
          </span>
        </div>
      </div>
    </section>

    <!-- Filtros reactivos -->
    <section class="theme-card p-4 grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
      <div class="md:col-span-6">
        <div class="relative">
          <span
            class="material-symbols-outlined text-base text-outline absolute left-3.5 top-1/2 -translate-y-1/2"
            :class="isLoading ? 'animate-spin text-primary' : ''"
          >
            {{ isLoading ? 'progress_activity' : 'search' }}
          </span>
          <input
            v-model="filters.search"
            type="text"
            placeholder="Buscar por nombre, código, marca, serie o ubicación..."
            class="theme-input pl-10 pr-10 py-2 text-xs"
            @keyup.enter="triggerImmediateSearch"
          />
          <button
            v-if="filters.search"
            type="button"
            class="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
            aria-label="Limpiar búsqueda"
            @click="clearSearch"
          >
            <span class="material-symbols-outlined text-base">close</span>
          </button>
        </div>
      </div>

      <div class="md:col-span-3">
        <BaseSelect
          v-model="filters.category"
          size="sm"
          :options="categoryFilterOptions"
          @change="fetchAssets"
        />
      </div>

      <div class="md:col-span-3">
        <BaseSelect
          v-model="filters.status"
          size="sm"
          :options="statusFilterOptions"
          @change="fetchAssets"
        />
      </div>
    </section>

    <!-- Tabla de Equipo Interno -->
    <section class="theme-card overflow-hidden">
      <div class="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between gap-2">
        <div>
          <h2 class="font-jakarta text-base font-semibold tracking-tight text-on-surface">
            Inventario de Equipo Interno
          </h2>
          <p class="text-xs text-silver-muted">
            Registra lo que ya tienen (sin afectar caja) o marca la casilla de gasto al comprar equipo nuevo.
          </p>
        </div>
        <span class="text-xs text-outline font-numeric shrink-0">
          {{ assets.length }} registro(s)
        </span>
      </div>

      <div v-if="isLoading && assets.length === 0" class="p-12 text-center text-sm text-silver-muted">
        Cargando equipo interno...
      </div>

      <div v-else-if="assets.length === 0" class="p-12 text-center space-y-2">
        <span class="material-symbols-outlined text-4xl text-outline">home_repair_service</span>
        <p class="text-sm text-on-surface">
          {{ hasActiveFilters ? 'No hay equipo que coincida con estos filtros.' : 'Aún no has registrado equipo interno.' }}
        </p>
        <p class="text-xs text-silver-muted">
          {{ hasActiveFilters ? 'Prueba limpiando la búsqueda o cambiando la categoría.' : 'Empieza agregando selladoras, básculas, micrófonos o mobiliario del negocio.' }}
        </p>
      </div>

      <div
        v-else
        class="overflow-x-auto transition-opacity duration-150"
        :class="isLoading ? 'opacity-60 pointer-events-none' : ''"
      >
        <table class="w-full text-xs">
          <thead>
            <tr class="text-left text-[10px] font-label-caps uppercase tracking-wider text-outline bg-surface-container-lowest/70 border-b border-outline-variant/20">
              <th class="py-3 px-4">Equipo</th>
              <th class="py-3 px-3">Categoría</th>
              <th class="py-3 px-3">Ubicación / Resguardo</th>
              <th class="py-3 px-3 text-right">Cant.</th>
              <th class="py-3 px-3 text-right">Costo / Valor</th>
              <th class="py-3 px-3">Estado</th>
              <th class="py-3 px-4 text-right">Acción</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-outline-variant/15">
            <tr
              v-for="asset in assets"
              :key="asset.id"
              class="hover:bg-surface-container-high/35 transition-colors"
            >
              <td class="py-3.5 px-4 align-top min-w-[230px]">
                <div class="flex items-start gap-3">
                  <div v-if="asset.photos?.length" class="relative shrink-0">
                    <img
                      :src="asset.photos[0]!.url"
                      :alt="asset.name"
                      class="w-10 h-10 rounded-lg object-cover border border-outline-variant/25 bg-surface-container-lowest"
                    />
                    <span
                      v-if="asset.photos.length > 1"
                      class="absolute -bottom-1 -right-1 px-1 rounded bg-surface-container-highest border border-outline-variant/35 text-[9px] font-numeric font-semibold text-primary"
                    >
                      +{{ asset.photos.length - 1 }}
                    </span>
                  </div>
                  <div class="min-w-0">
                    <div class="flex items-center gap-2">
                      <span class="font-numeric text-[10.5px] font-semibold text-primary">
                        {{ asset.asset_code }}
                      </span>
                      <span v-if="asset.acquired_at" class="font-numeric text-[10px] text-outline">
                        &middot; {{ asset.acquired_at }}
                      </span>
                    </div>
                    <p class="font-medium text-on-surface text-xs mt-0.5">{{ asset.name }}</p>
                    <p v-if="asset.brand_model || asset.serial_number" class="text-[11px] text-silver-muted mt-0.5">
                      <span v-if="asset.brand_model">{{ asset.brand_model }}</span>
                      <span v-if="asset.brand_model && asset.serial_number"> &middot; </span>
                      <span v-if="asset.serial_number" class="font-numeric">N/S: {{ asset.serial_number }}</span>
                    </p>
                    <p v-if="asset.notes" class="text-[10.5px] text-outline italic mt-0.5 truncate max-w-[260px]">
                      {{ asset.notes }}
                    </p>
                  </div>
                </div>
              </td>

              <td class="py-3.5 px-3 align-top whitespace-nowrap">
                <span class="inline-block px-2 py-0.5 rounded bg-surface-container-highest text-silver text-[10.5px] border border-outline-variant/25">
                  {{ asset.category_label }}
                </span>
              </td>

              <td class="py-3.5 px-3 align-top">
                <p class="text-on-surface">{{ asset.location_or_holder || '—' }}</p>
                <p v-if="asset.responsible_user" class="text-[11px] text-silver-muted mt-0.5">
                  {{ asset.responsible_user.name }}
                </p>
              </td>

              <td class="py-3.5 px-3 align-top text-right font-numeric font-semibold text-on-surface whitespace-nowrap">
                {{ asset.quantity }}
              </td>

              <td class="py-3.5 px-3 align-top text-right whitespace-nowrap">
                <p class="font-numeric text-sm font-semibold text-primary">
                  {{ formatMxn(asset.total_cost_mxn) }}
                </p>
                <p v-if="asset.quantity > 1" class="text-[10px] text-silver-muted font-numeric">
                  {{ formatMxn(asset.unit_cost_mxn) }} c/u
                </p>
                <span
                  v-if="asset.business_expense_id"
                  class="inline-block mt-1 px-1.5 py-0.5 rounded bg-emerald-500/12 text-emerald-300 border border-emerald-500/30 text-[9px] font-label-caps uppercase tracking-wider"
                >
                  Gasto registrado
                </span>
              </td>

              <td class="py-3.5 px-3 align-top whitespace-nowrap">
                <span
                  class="inline-block font-label-caps text-[9.5px] uppercase tracking-wider px-2.5 py-0.5 rounded-full border font-semibold"
                  :class="statusBadgeClasses(asset.status)"
                >
                  {{ asset.status_label }}
                </span>
              </td>

              <td class="py-3.5 px-4 align-top text-right whitespace-nowrap">
                <div class="inline-flex items-center gap-2">
                  <button
                    type="button"
                    class="theme-btn-secondary px-3 py-1.5 text-[10.5px]"
                    @click="openEditDrawer(asset)"
                  >
                    <span class="material-symbols-outlined text-sm text-primary">edit</span>
                    <span>Editar</span>
                  </button>
                  <button
                    type="button"
                    class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-outline hover:text-error hover:bg-error-container/25 transition-colors"
                    title="Eliminar equipo"
                    aria-label="Eliminar equipo"
                    @click="deleteAsset(asset)"
                  >
                    <span class="material-symbols-outlined text-lg">delete</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>

    <!-- Drawer lateral de creación / edición -->
    <Teleport to="body">
      <div v-if="isDrawerOpen" class="fixed inset-0 z-50 flex justify-end">
        <div class="fixed inset-0 bg-black/65 backdrop-blur-xs" @click="closeDrawer" />

        <aside
          class="relative z-10 w-full max-w-lg bg-surface border-l border-outline-variant/25 shadow-2xl flex flex-col h-full"
          role="dialog"
          aria-modal="true"
          :aria-label="editingAsset ? `Editar ${editingAsset.name}` : 'Registrar equipo interno'"
        >
          <!-- Header -->
          <div class="px-6 py-5 border-b border-outline-variant/20 flex items-start justify-between gap-3 shrink-0">
            <div>
              <h2 class="font-jakarta text-lg font-semibold tracking-tight text-on-surface">
                {{ editingAsset ? 'Editar Equipo' : 'Registrar Equipo Interno' }}
              </h2>
              <p class="text-xs text-silver-muted mt-0.5">
                {{ editingAsset ? `${editingAsset.asset_code} · Actualiza datos o estado del equipo.` : 'Agrega herramientas, maquinaria o equipo que usa el negocio.' }}
              </p>
            </div>
            <button
              type="button"
              class="inline-flex items-center justify-center w-8 h-8 rounded-lg text-outline hover:text-on-surface hover:bg-surface-container-high/60 transition-colors"
              aria-label="Cerrar panel"
              @click="closeDrawer"
            >
              <span class="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <!-- Formulario -->
          <form
            id="asset-form"
            class="flex-1 overflow-y-auto px-6 py-5 space-y-4"
            @submit.prevent="saveAsset"
          >
            <BaseField
              v-model="form.name"
              label="Nombre del equipo"
              size="sm"
              placeholder="Ej. Selladora térmica 30cm, Micrófono inalámbrico..."
              required
            />

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseSelect
                v-model="form.category"
                label="Categoría"
                size="sm"
                :options="categoryOptions"
              />
              <BaseSelect
                v-model="form.status"
                label="Estado"
                size="sm"
                :options="statusOptions"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseField
                v-model="form.brand_model"
                label="Marca / Modelo (opcional)"
                size="sm"
                placeholder="Ej. DJI Mic Mini, Torrey..."
              />
              <BaseField
                v-model="form.serial_number"
                label="Número de serie (opcional)"
                size="sm"
                placeholder="Ej. SN-482910"
              />
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseNumberInput
                v-model="form.quantity"
                label="Cantidad"
                size="sm"
                :min="1"
                :step="1"
                required
              />
              <BaseNumberInput
                v-model="form.unit_cost_mxn"
                label="Costo unitario (MXN)"
                size="sm"
                :min="0"
                step="0.01"
                :button-step="50"
                required
              />
            </div>

            <div class="px-4 py-2.5 rounded-lg bg-surface-container-lowest border border-outline-variant/20 flex items-center justify-between text-xs font-numeric">
              <span class="text-silver-muted">Valor total del equipo</span>
              <strong class="text-primary text-sm">{{ formatMxn(liveTotalCost) }}</strong>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <BaseField
                v-model="form.acquired_at"
                label="Fecha de adquisición (opcional)"
                type="date"
                size="sm"
              />
              <BaseSelect
                v-model="form.responsible_user_id"
                label="Responsable (opcional)"
                size="sm"
                :options="responsibleOptions"
              />
            </div>

            <BaseField
              v-model="form.location_or_holder"
              label="Ubicación / Dónde está (opcional)"
              size="sm"
              placeholder="Ej. Taller de empaque, Estudio de video..."
            />

            <div class="space-y-1.5">
              <label class="block font-label-caps text-[10px] uppercase tracking-[0.14em] text-outline">
                Notas (opcional)
              </label>
              <textarea
                v-model="form.notes"
                rows="2"
                placeholder="Detalles de garantía, accesorios incluidos, observaciones..."
                class="theme-input text-xs resize-none"
              />
            </div>

            <!-- Casilla opcional de gasto (solo al crear) -->
            <div
              v-if="!editingAsset"
              class="p-4 rounded-xl bg-surface-container-lowest border border-outline-variant/25 space-y-3"
            >
              <label class="flex items-start gap-3 cursor-pointer">
                <input
                  v-model="form.also_record_expense"
                  type="checkbox"
                  class="mt-0.5 h-4 w-4 rounded border-outline-variant bg-surface text-primary focus:ring-primary/50"
                />
                <div class="space-y-0.5">
                  <span class="text-xs font-semibold text-on-surface block">
                    Registrar también como gasto en Finanzas (categoría Equipo)
                  </span>
                  <span class="text-[11px] text-silver-muted block leading-relaxed">
                    Déjalo desmarcado si es equipo que ya tienen actualmente; márcalo solo si es una compra nueva pagada con fondos del negocio.
                  </span>
                </div>
              </label>

              <div v-if="form.also_record_expense" class="pt-1">
                <BaseSelect
                  v-model="form.payment_method"
                  label="Método de pago"
                  size="sm"
                  :options="paymentMethodOptions"
                />
              </div>
            </div>

            <!-- Fotos del equipo (solo disponible una vez que el equipo ya existe) -->
            <div v-if="editingAsset" class="space-y-2 pt-2 border-t border-outline-variant/20">
              <span class="block font-label-caps text-[10px] uppercase tracking-wider text-outline">
                Fotos del equipo
              </span>
              <AttachmentUploader
                :model-value="editingAsset.photos"
                :endpoint="`/admin/assets/${editingAsset.id}/photos`"
                :delete-endpoint="(photoId) => `/admin/assets/${editingAsset!.id}/photos/${photoId}`"
                response-key="photo"
                label="Agregar foto"
                hint="JPG, PNG, WebP o AVIF · máx. 5 MB (hasta 6 fotos)"
                :max-items="6"
                @update:model-value="syncAssetPhotos"
              />
            </div>
          </form>

          <!-- Footer -->
          <div class="px-6 py-4 border-t border-outline-variant/20 bg-surface-container-lowest/70 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              class="theme-btn-secondary px-4 py-2.5 text-xs"
              :disabled="isSaving"
              @click="closeDrawer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              form="asset-form"
              class="theme-btn-primary px-5 py-2.5 text-xs"
              :disabled="isSaving"
            >
              {{ isSaving ? 'Guardando...' : (editingAsset ? 'Guardar cambios' : 'Registrar equipo') }}
            </button>
          </div>
        </aside>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import AttachmentUploader from '~/components/shared/AttachmentUploader.vue'
import BaseField from '~/components/ui/BaseField.vue'
import BaseNumberInput from '~/components/ui/BaseNumberInput.vue'
import BaseSelect from '~/components/ui/BaseSelect.vue'
import type { AdminBusinessAsset, AdminBusinessAssetsResponse, AssetPhoto } from '~/types/shop'

definePageMeta({
  layout: 'admin',
  middleware: ['admin'],
})

useHead({
  title: 'Panel Admin · Equipo Interno · ALTABRUMA',
})

const api = useApi()
const { confirm: confirmAction } = useConfirm()

const isLoading = ref(false)
const isSaving = ref(false)
const feedbackMsg = ref<string | null>(null)
const feedbackType = ref<'success' | 'error'>('success')

const assets = ref<AdminBusinessAsset[]>([])
const teamUsers = ref<Array<{ id: number; name: string }>>([])
const summary = ref({
  total_records: 0,
  active_units_count: 0,
  active_records_count: 0,
  maintenance_count: 0,
  retired_count: 0,
  active_value_mxn: 0,
})

const filters = reactive({
  search: '',
  category: 'all',
  status: 'all',
})

const categoryOptions = [
  { value: 'empaque_produccion', label: 'Empaque y Producción' },
  { value: 'contenido_foto_video', label: 'Contenido (Foto / Audio / Video)' },
  { value: 'eventos_stand', label: 'Eventos y Stand' },
  { value: 'computo_oficina', label: 'Cómputo y Oficina' },
  { value: 'otros', label: 'Otros' },
]

const categoryFilterOptions = [
  { value: 'all', label: 'Categoría: Todas' },
  ...categoryOptions,
]

const statusOptions = [
  { value: 'active', label: 'En uso' },
  { value: 'maintenance', label: 'En mantenimiento' },
  { value: 'retired', label: 'Dado de baja' },
]

const statusFilterOptions = [
  { value: 'all', label: 'Estado: Todos' },
  ...statusOptions,
]

const paymentMethodOptions = [
  { value: 'transfer', label: 'Transferencia' },
  { value: 'card', label: 'Tarjeta' },
  { value: 'cash', label: 'Efectivo' },
]

const responsibleOptions = computed(() => [
  { value: '', label: 'Sin asignar' },
  ...teamUsers.value.map((u) => ({ value: String(u.id), label: u.name })),
])

const hasActiveFilters = computed(() =>
  Boolean(filters.search.trim() || filters.category !== 'all' || filters.status !== 'all')
)

const isDrawerOpen = ref(false)
const editingAsset = ref<AdminBusinessAsset | null>(null)

const form = reactive({
  name: '',
  category: 'empaque_produccion' as AdminBusinessAsset['category'],
  status: 'active' as AdminBusinessAsset['status'],
  brand_model: '',
  serial_number: '',
  quantity: 1,
  unit_cost_mxn: 0,
  acquired_at: '',
  responsible_user_id: '',
  location_or_holder: '',
  notes: '',
  also_record_expense: false,
  payment_method: 'transfer' as 'cash' | 'transfer' | 'card',
})

const liveTotalCost = computed(() =>
  Math.round(Number(form.quantity || 0) * Number(form.unit_cost_mxn || 0) * 100) / 100
)

function notify(msg: string, type: 'success' | 'error' = 'success') {
  feedbackMsg.value = msg
  feedbackType.value = type
}

function formatMxn(val: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(val || 0))
}

function statusBadgeClasses(status: AdminBusinessAsset['status']): string {
  if (status === 'active') return 'bg-emerald-500/15 text-emerald-300 border-emerald-500/40'
  if (status === 'maintenance') return 'bg-amber-500/15 text-amber-300 border-amber-500/40'
  return 'bg-surface-container-highest text-silver-muted border-outline-variant/35'
}

let fetchSeq = 0
let searchDebounceTimer: ReturnType<typeof setTimeout> | null = null
let skipNextSearchWatch = false

async function fetchAssets() {
  const reqId = ++fetchSeq
  isLoading.value = true
  try {
    const query: Record<string, string> = {}
    if (filters.search.trim()) query.search = filters.search.trim()
    if (filters.category !== 'all') query.category = filters.category
    if (filters.status !== 'all') query.status = filters.status

    const res = await api.get<AdminBusinessAssetsResponse>('/admin/assets', { query })
    if (reqId !== fetchSeq) return
    assets.value = res.assets
    summary.value = res.summary
    teamUsers.value = res.team_users
  } catch (err: any) {
    if (reqId !== fetchSeq) return
    notify(err?.data?.message || 'No pudimos cargar el equipo interno.', 'error')
  } finally {
    if (reqId === fetchSeq) {
      isLoading.value = false
    }
  }
}

function triggerImmediateSearch() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  void fetchAssets()
}

function clearSearch() {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
  skipNextSearchWatch = true
  filters.search = ''
  void fetchAssets()
}

watch(
  () => filters.search,
  () => {
    if (skipNextSearchWatch) {
      skipNextSearchWatch = false
      return
    }
    if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
    searchDebounceTimer = setTimeout(() => {
      void fetchAssets()
    }, 280)
  }
)

onBeforeUnmount(() => {
  if (searchDebounceTimer) clearTimeout(searchDebounceTimer)
})

function resetForm() {
  form.name = ''
  form.category = 'empaque_produccion'
  form.status = 'active'
  form.brand_model = ''
  form.serial_number = ''
  form.quantity = 1
  form.unit_cost_mxn = 0
  form.acquired_at = ''
  form.responsible_user_id = ''
  form.location_or_holder = ''
  form.notes = ''
  form.also_record_expense = false
  form.payment_method = 'transfer'
}

function openCreateDrawer() {
  editingAsset.value = null
  resetForm()
  isDrawerOpen.value = true
}

function openEditDrawer(asset: AdminBusinessAsset) {
  editingAsset.value = asset
  form.name = asset.name
  form.category = asset.category
  form.status = asset.status
  form.brand_model = asset.brand_model || ''
  form.serial_number = asset.serial_number || ''
  form.quantity = asset.quantity
  form.unit_cost_mxn = Number(asset.unit_cost_mxn || 0)
  form.acquired_at = asset.acquired_at || ''
  form.responsible_user_id = asset.responsible_user_id ? String(asset.responsible_user_id) : ''
  form.location_or_holder = asset.location_or_holder || ''
  form.notes = asset.notes || ''
  form.also_record_expense = false
  form.payment_method = 'transfer'
  isDrawerOpen.value = true
}

function closeDrawer() {
  if (isSaving.value) return
  isDrawerOpen.value = false
  editingAsset.value = null
}

function syncAssetPhotos(photos: unknown) {
  if (!editingAsset.value) return
  const nextPhotos = photos as AssetPhoto[]
  editingAsset.value.photos = nextPhotos
  const idx = assets.value.findIndex((a) => a.id === editingAsset.value?.id)
  if (idx !== -1 && assets.value[idx]) {
    assets.value[idx]!.photos = nextPhotos
  }
}

async function saveAsset() {
  isSaving.value = true
  try {
    const payload: Record<string, any> = {
      name: form.name.trim(),
      category: form.category,
      status: form.status,
      brand_model: form.brand_model.trim() || null,
      serial_number: form.serial_number.trim() || null,
      quantity: Number(form.quantity || 1),
      unit_cost_mxn: Number(form.unit_cost_mxn || 0),
      acquired_at: form.acquired_at || null,
      responsible_user_id: form.responsible_user_id ? Number(form.responsible_user_id) : null,
      location_or_holder: form.location_or_holder.trim() || null,
      notes: form.notes.trim() || null,
    }

    if (editingAsset.value) {
      const res = await api.patch<{ message: string }>(`/admin/assets/${editingAsset.value.id}`, payload)
      isDrawerOpen.value = false
      editingAsset.value = null
      notify(res.message)
    } else {
      payload.also_record_expense = Boolean(form.also_record_expense)
      payload.payment_method = form.payment_method
      const res = await api.post<{ message: string }>('/admin/assets', payload)
      isDrawerOpen.value = false
      notify(res.message)
    }

    await fetchAssets()
  } catch (err: any) {
    notify(err?.data?.message || 'Error al guardar el equipo.', 'error')
  } finally {
    isSaving.value = false
  }
}

async function deleteAsset(asset: AdminBusinessAsset) {
  const confirmed = await confirmAction({
    title: 'Eliminar equipo',
    message: `¿Seguro que deseas eliminar "${asset.name}" del inventario?`,
    highlight: asset.asset_code,
    detail: 'Si este equipo generó un gasto en Finanzas, ese gasto no se elimina automáticamente.',
    confirmText: 'Eliminar equipo',
    variant: 'danger',
  })
  if (!confirmed) return

  try {
    const res = await api.delete<{ message: string }>(`/admin/assets/${asset.id}`)
    notify(res.message)
    await fetchAssets()
  } catch (err: any) {
    notify(err?.data?.message || 'No se pudo eliminar el equipo.', 'error')
  }
}

onMounted(() => {
  void fetchAssets()
})
</script>
