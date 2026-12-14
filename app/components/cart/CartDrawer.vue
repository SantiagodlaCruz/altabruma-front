<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-300 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="cartStore.isDrawerOpen"
        class="fixed inset-0 z-[60] bg-black/75 backdrop-blur-sm"
        aria-hidden="true"
        @click="cartStore.closeDrawer()"
      />
    </Transition>

    <Transition
      enter-active-class="transition duration-300 ease-out transform"
      enter-from-class="translate-x-full"
      enter-to-class="translate-x-0"
      leave-active-class="transition duration-200 ease-in transform"
      leave-from-class="translate-x-0"
      leave-to-class="translate-x-full"
    >
      <aside
        v-if="cartStore.isDrawerOpen"
        class="fixed inset-y-0 right-0 z-[70] w-full max-w-md bg-surface-container-low border-l border-outline-variant/25 shadow-2xl flex flex-col"
        role="dialog"
        aria-modal="true"
        aria-label="Bolsa de compras"
      >
        <!-- Header del Drawer -->
        <div class="px-6 py-5 border-b border-outline-variant/20 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <span class="material-symbols-outlined text-primary text-xl">shopping_bag</span>
            <div>
              <h2 class="font-headline-md text-lg text-on-surface font-normal leading-tight">
                Tu Bolsa
              </h2>
              <div class="flex items-center gap-2 mt-0.5">
                <span class="text-[11px] text-silver-muted">
                  {{ cartStore.itemsCount }} {{ cartStore.itemsCount === 1 ? 'artículo' : 'artículos' }}
                </span>
                <span
                  v-if="!authStore.isAuthenticated"
                  class="font-label-caps text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-surface-container-highest text-primary border border-primary/25"
                >
                  Modo Invitado
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            class="w-9 h-9 rounded-full flex items-center justify-center text-silver-muted hover:text-on-surface hover:bg-surface-container-high transition-colors focus:outline-none"
            aria-label="Cerrar bolsa"
            @click="cartStore.closeDrawer()"
          >
            <span class="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <!-- Barra de Progreso Envío Gratis ($999 MXN) -->
        <div
          v-if="!cartStore.isEmpty"
          class="px-6 py-3.5 bg-surface-container-lowest/70 border-b border-outline-variant/15 space-y-2"
        >
          <p class="text-[11px] text-silver-muted flex items-center justify-between">
            <span v-if="cartStore.totals?.is_free_shipping" class="text-primary font-medium flex items-center gap-1.5">
              <span class="material-symbols-outlined text-sm">local_shipping</span>
              ¡Envío gratis desbloqueado!
            </span>
            <span v-else>
              Te faltan
              <strong class="text-on-surface">{{ formatMxn(cartStore.freeShippingRemaining) }}</strong>
              para envío gratis
            </span>
            <span class="font-label-numeric text-[10px] text-outline">
              {{ cartStore.freeShippingProgress }}%
            </span>
          </p>
          <div class="w-full h-1.5 rounded-full bg-surface-container-highest overflow-hidden">
            <div
              class="h-full bg-gradient-to-r from-brand-gold-dark via-brand-gold to-brand-gold-light rounded-full transition-all duration-300"
              :style="{ width: `${cartStore.freeShippingProgress}%` }"
            />
          </div>
        </div>

        <!-- Contenido / Lista de Productos -->
        <div class="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          <div v-if="actionError" class="rounded p-3 bg-error-container/30 border border-error/40 text-error text-xs flex items-start gap-2">
            <span class="material-symbols-outlined text-base shrink-0">error</span>
            <span class="flex-1">{{ actionError }}</span>
            <button type="button" class="opacity-70 hover:opacity-100" @click="actionError = null">&times;</button>
          </div>

          <!-- Estado Vacío -->
          <div
            v-if="cartStore.isEmpty"
            class="h-full min-h-[260px] flex flex-col items-center justify-center text-center space-y-4 py-10"
          >
            <div class="w-16 h-16 rounded-full bg-surface-container border border-outline-variant/25 flex items-center justify-center text-primary/80">
              <span class="material-symbols-outlined text-3xl">coffee</span>
            </div>
            <div class="space-y-1.5 max-w-xs">
              <h3 class="font-headline-md text-lg text-on-surface font-normal">Tu bolsa está vacía</h3>
              <p class="text-xs text-silver-muted leading-relaxed">
                Explora nuestro café de especialidad y accesorios; puedes agregar y comprar como invitado sin crear cuenta.
              </p>
            </div>
            <NuxtLink
              to="/tienda"
              class="theme-btn-primary px-6 py-3"
              @click="cartStore.closeDrawer()"
            >
              <span>Ir a la Tienda</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>
          </div>

          <!-- Lista de Líneas -->
          <div v-else class="space-y-3.5">
            <article
              v-for="line in cartStore.lines"
              :key="line.cart_item_id"
              class="rounded-xl p-4 bg-surface-container/75 border border-outline-variant/25 space-y-3"
            >
              <div class="flex items-start justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex flex-wrap items-center gap-1.5">
                    <span
                      class="font-label-caps text-[8.5px] uppercase tracking-wider px-2 py-0.5 rounded border"
                      :class="
                        line.tax_rate === 0
                          ? 'bg-primary/10 text-primary border-primary/25'
                          : 'bg-surface-container-highest text-silver-muted border-outline-variant/25'
                      "
                    >
                      {{ line.tax_rate === 0 ? 'IVA 0% Café' : `IVA ${line.tax_rate}%` }}
                    </span>
                    <span
                      v-if="line.is_subscription"
                      class="font-label-caps text-[8.5px] uppercase tracking-wider px-2 py-0.5 rounded bg-primary/15 text-primary border border-primary/30"
                    >
                      Cada {{ line.subscription_interval_days }} días (-10%)
                    </span>
                  </div>

                  <h3 class="font-body-sm text-sm font-medium text-on-surface leading-snug">
                    {{ line.product_name }}
                  </h3>
                  <p class="text-[11px] text-silver-muted">
                    {{ line.variant_label }}
                    <span v-if="line.grind_type"> &bull; {{ line.grind_type }}</span>
                  </p>
                </div>

                <button
                  type="button"
                  :disabled="cartStore.isUpdating"
                  class="text-outline hover:text-error transition-colors p-1 disabled:opacity-40"
                  aria-label="Eliminar producto"
                  @click="handleRemove(line.cart_item_id)"
                >
                  <span class="material-symbols-outlined text-base">delete</span>
                </button>
              </div>

              <div class="flex items-center justify-between pt-2 border-t border-outline-variant/15">
                <!-- Controles de cantidad -->
                <div class="inline-flex items-center rounded border border-outline-variant/35 bg-surface-container-lowest">
                  <button
                    type="button"
                    :disabled="cartStore.isUpdating"
                    class="w-7 h-7 flex items-center justify-center text-silver hover:text-primary disabled:opacity-40"
                    aria-label="Disminuir cantidad"
                    @click="handleUpdateQty(line.cart_item_id, line.quantity - 1)"
                  >
                    &minus;
                  </button>
                  <span class="px-3 text-xs font-label-numeric text-on-surface">
                    {{ line.quantity }}
                  </span>
                  <button
                    type="button"
                    :disabled="cartStore.isUpdating"
                    class="w-7 h-7 flex items-center justify-center text-silver hover:text-primary disabled:opacity-40"
                    aria-label="Aumentar cantidad"
                    @click="handleUpdateQty(line.cart_item_id, line.quantity + 1)"
                  >
                    +
                  </button>
                </div>

                <div class="text-right">
                  <span class="block text-[10px] text-outline">
                    {{ formatMxn(line.unit_price_mxn) }} c/u
                  </span>
                  <span class="font-label-numeric text-sm font-semibold text-on-surface">
                    {{ formatMxn(line.line_total_mxn) }}
                  </span>
                </div>
              </div>
            </article>

            <!-- Cupón -->
            <div class="pt-2">
              <div v-if="cartStore.coupon" class="flex items-center justify-between rounded-lg px-3.5 py-2.5 bg-primary/10 border border-primary/30 text-xs">
                <div class="flex items-center gap-2 text-primary">
                  <span class="material-symbols-outlined text-base">confirmation_number</span>
                  <span>Cupón <strong>{{ cartStore.coupon.code }}</strong> aplicado</span>
                </div>
                <button
                  type="button"
                  :disabled="cartStore.isUpdating"
                  class="text-[11px] underline text-silver-muted hover:text-on-surface"
                  @click="handleRemoveCoupon"
                >
                  Quitar
                </button>
              </div>

              <VeeForm
                v-else
                :validation-schema="couponSchema"
                class="flex items-start gap-2"
                @submit="handleApplyCoupon"
              >
                <div class="flex-1 space-y-1">
                  <VeeField v-slot="{ field, errorMessage }" name="code">
                    <input
                      v-bind="field"
                      type="text"
                      maxlength="50"
                      placeholder="Código de cupón"
                      :disabled="cartStore.isUpdating"
                      class="w-full bg-surface-container-lowest border rounded px-3 py-2 text-xs text-on-surface placeholder:text-outline focus:outline-none focus:ring-1 uppercase transition-colors"
                      :class="
                        errorMessage
                          ? 'border-error focus:border-error focus:ring-error'
                          : 'border-outline-variant/35 focus:border-primary focus:ring-primary'
                      "
                    />
                  </VeeField>
                  <VeeErrorMessage name="code" class="block text-[11px] text-error" />
                </div>
                <button
                  type="submit"
                  :disabled="cartStore.isUpdating"
                  class="theme-btn-secondary px-4 h-[34px] text-[10px] shrink-0 disabled:opacity-40"
                >
                  Aplicar
                </button>
              </VeeForm>
            </div>
          </div>
        </div>

        <!-- Footer Totales + Checkout -->
        <div
          v-if="!cartStore.isEmpty && cartStore.totals"
          class="px-6 py-5 border-t border-outline-variant/25 bg-surface-container-lowest/90 space-y-4"
        >
          <div class="space-y-1.5 text-xs">
            <div class="flex justify-between text-silver-muted">
              <span>Subtotal</span>
              <span class="font-label-numeric text-on-surface">{{ formatMxn(cartStore.totals.subtotal_mxn) }}</span>
            </div>
            <div v-if="cartStore.totals.discount_total_mxn > 0" class="flex justify-between text-primary">
              <span>Descuento</span>
              <span class="font-label-numeric">-{{ formatMxn(cartStore.totals.discount_total_mxn) }}</span>
            </div>
            <div class="flex justify-between text-silver-muted">
              <span>Envío estimado</span>
              <span class="font-label-numeric" :class="cartStore.totals.is_free_shipping ? 'text-primary font-medium' : 'text-on-surface'">
                {{ cartStore.totals.is_free_shipping ? 'Gratis' : formatMxn(cartStore.totals.shipping_total_mxn) }}
              </span>
            </div>
            <div class="flex justify-between text-silver-muted">
              <span>IVA (Productos + Envío)</span>
              <span class="font-label-numeric text-on-surface">
                {{ formatMxn(cartStore.totals.items_tax_total_mxn + cartStore.totals.shipping_tax_mxn) }}
              </span>
            </div>
            <div class="pt-2 border-t border-outline-variant/20 flex justify-between items-baseline">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-silver">Total</span>
              <span class="font-numeric text-2xl font-semibold tracking-tight text-primary">
                {{ formatMxn(cartStore.totals.grand_total_mxn) }}
              </span>
            </div>
          </div>

          <div class="space-y-2.5">
            <NuxtLink
              to="/checkout"
              class="theme-btn-primary w-full py-3.5 px-6"
              @click="cartStore.closeDrawer()"
            >
              <span>Proceder al Pago</span>
              <span class="material-symbols-outlined text-base">arrow_forward</span>
            </NuxtLink>

            <p v-if="!authStore.isAuthenticated" class="text-center text-[11px] text-silver-muted">
              Puedes finalizar como invitado o
              <NuxtLink to="/login?redirect=/checkout" class="text-primary hover:underline" @click="cartStore.closeDrawer()">
                iniciar sesión
              </NuxtLink>
              si ya tienes cuenta.
            </p>
          </div>
        </div>
      </aside>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
import {
  ErrorMessage as VeeErrorMessage,
  Field as VeeField,
  Form as VeeForm,
} from 'vee-validate'
import { couponSchema } from '~/schemas/checkout'
import { useAuthStore } from '~/stores/auth'
import { useCartStore } from '~/stores/cart'
import { applyLaravelErrors } from '~/utils/formErrors'

const authStore = useAuthStore()
const cartStore = useCartStore()

const actionError = ref<string | null>(null)

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

async function handleUpdateQty(cartItemId: number, nextQty: number) {
  actionError.value = null
  try {
    await cartStore.updateQuantity(cartItemId, nextQty)
  } catch (err: any) {
    actionError.value = cartStore.error || 'No se pudo actualizar la cantidad.'
  }
}

async function handleRemove(cartItemId: number) {
  actionError.value = null
  try {
    await cartStore.removeItem(cartItemId)
  } catch (err: any) {
    actionError.value = cartStore.error || 'No se pudo eliminar el artículo.'
  }
}

async function handleApplyCoupon(values: any, { setErrors, resetForm }: any) {
  const code = String(values.code || '').trim()
  if (!code) return
  actionError.value = null
  try {
    await cartStore.applyCoupon(code)
    resetForm()
  } catch (err: any) {
    const msg = applyLaravelErrors(err, setErrors)
    if (msg) {
      actionError.value = msg
    }
  }
}

async function handleRemoveCoupon() {
  actionError.value = null
  try {
    await cartStore.removeCoupon()
  } catch (err: any) {
    actionError.value = cartStore.error || 'No se pudo quitar el cupón.'
  }
}
</script>
