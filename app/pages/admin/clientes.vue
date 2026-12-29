<template>
  <div class="max-w-[1400px] mx-auto px-5 sm:px-8 lg:px-10 py-6 lg:py-8 space-y-6">
    <!-- 1. Cabecera y KPIs -->
    <section class="space-y-5">
      <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-outline-variant/20 pb-4">
        <div>
          <h1 class="font-jakarta text-2xl sm:text-3xl font-semibold tracking-tight text-on-surface">
            Gestión de Clientes
          </h1>
          <p class="text-xs sm:text-sm text-silver-muted mt-1">
            Consulta clientes registrados, compradores invitados, historial de gasto, suscripciones activas y accesos de cuenta.
          </p>
        </div>

        <button
          type="button"
          :disabled="isLoadingActiveView"
          class="theme-btn-secondary px-5 py-2.5 text-xs shrink-0"
          @click="refreshActiveView"
        >
          <span class="material-symbols-outlined text-base" :class="isLoadingActiveView ? 'animate-spin' : ''">
            refresh
          </span>
          <span>{{ isLoadingActiveView ? 'Actualizando...' : 'Actualizar' }}</span>
        </button>
      </div>

      <!-- 5 Tarjetas KPI -->
      <div v-if="summary" class="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Clientes Registrados
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.total_customers }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Suscriptores Activos
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-primary block">
            {{ summary.active_subscribers }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Nuevos del Mes
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.new_this_month }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline block">
            Compradores Invitados
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-on-surface block">
            {{ summary.guest_buyers_count }}
          </span>
        </div>

        <div class="theme-card p-5 space-y-2 col-span-2 lg:col-span-1 border-primary/35">
          <span class="font-label-caps text-[11px] uppercase tracking-wider text-primary block">
            Gasto Clientes (MXN)
          </span>
          <span class="font-numeric text-3xl font-semibold tracking-tight text-primary block">
            {{ formatMxn(summary.total_paid_revenue_mxn) }}
          </span>
        </div>
      </div>
    </section>

    <!-- Conmutador Registrados vs Invitados -->
    <div class="flex flex-wrap items-center justify-between gap-4">
      <div
        class="inline-flex p-1 rounded-xl bg-surface-container-low border border-outline-variant/30"
        role="tablist"
        aria-label="Cambiar entre clientes registrados e invitados"
      >
        <button
          type="button"
          role="tab"
          :aria-selected="activeMode === 'registered'"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label-caps text-[10.5px] uppercase tracking-[0.14em] transition-all"
          :class="
            activeMode === 'registered'
              ? 'bg-primary text-on-primary font-semibold shadow-sm'
              : 'text-silver-muted hover:text-on-surface'
          "
          @click="switchMode('registered')"
        >
          <span class="material-symbols-outlined text-[16px]">badge</span>
          <span>Clientes Registrados</span>
        </button>

        <button
          type="button"
          role="tab"
          :aria-selected="activeMode === 'guests'"
          class="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label-caps text-[10.5px] uppercase tracking-[0.14em] transition-all"
          :class="
            activeMode === 'guests'
              ? 'bg-primary text-on-primary font-semibold shadow-sm'
              : 'text-silver-muted hover:text-on-surface'
          "
          @click="switchMode('guests')"
        >
          <span class="material-symbols-outlined text-[16px]">person_off</span>
          <span>Compradores Invitados</span>
        </button>
      </div>
    </div>

    <!-- MODO 1: CLIENTES REGISTRADOS -->
    <template v-if="activeMode === 'registered'">
      <!-- Filtros y Búsqueda -->
      <section class="theme-card p-5 sm:p-6 space-y-4">
        <div class="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <form class="flex-1" @submit.prevent="applyCustomerFilters">
            <div class="relative">
              <span
                class="material-symbols-outlined text-base text-outline absolute left-3.5 top-1/2 -translate-y-1/2"
                :class="isLoadingCustomers ? 'animate-spin text-primary' : ''"
              >
                {{ isLoadingCustomers ? 'progress_activity' : 'search' }}
              </span>
              <input
                v-model="customerSearch"
                type="text"
                placeholder="Buscar por nombre, correo o teléfono..."
                class="theme-input pl-10 pr-10 text-sm"
              />
              <button
                v-if="customerSearch"
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
                aria-label="Limpiar búsqueda"
                @click="clearCustomerSearch"
              >
                <span class="material-symbols-outlined text-base">close</span>
              </button>
            </div>
          </form>

          <div class="flex items-center gap-2 shrink-0">
            <span class="font-label-caps text-[11px] uppercase tracking-wider text-outline">
              Rol:
            </span>
            <select
              v-model="selectedRoleFilter"
              class="theme-input text-sm py-2.5 min-w-[175px]"
              @change="applyCustomerFilters"
            >
              <option value="">Todos los roles</option>
              <option value="customer">Cliente</option>
              <option value="coffee_shop_owner">Mayorista B2B</option>
              <option value="admin">Administrador</option>
              <option value="super_admin">Super Admin</option>
            </select>
          </div>
        </div>

        <!-- Pills de Segmento / Estado -->
        <div class="flex flex-wrap gap-2 pt-1">
          <button
            v-for="tab in segmentTabs"
            :key="tab.value"
            type="button"
            class="px-3.5 py-1.5 rounded-full border font-label-caps text-[11px] uppercase tracking-wider transition-colors"
            :class="
              selectedSegment === tab.value
                ? 'bg-primary text-on-primary border-primary font-semibold'
                : 'bg-surface-container-lowest text-silver-muted border-outline-variant/30 hover:border-outline hover:text-on-surface'
            "
            @click="selectSegment(tab.value)"
          >
            {{ tab.label }}
          </button>
        </div>
      </section>

      <div
        v-if="listError"
        class="rounded-lg p-4 bg-error-container/30 border border-error/40 text-error text-xs flex items-center gap-2.5"
      >
        <span class="material-symbols-outlined text-base">error</span>
        <span>{{ listError }}</span>
      </div>

      <!-- Tabla Clientes Registrados -->
      <section class="theme-card overflow-hidden">
        <div v-if="isLoadingCustomers && customers.length === 0" class="p-12 text-center text-sm text-silver-muted">
          Cargando clientes...
        </div>

        <div v-else-if="customers.length === 0" class="p-12 text-center space-y-2">
          <span class="material-symbols-outlined text-4xl text-outline">person_search</span>
          <p class="text-sm text-on-surface">No hay clientes que coincidan con los filtros actuales.</p>
        </div>

        <div
          v-else
          class="overflow-x-auto transition-opacity duration-150"
          :class="isLoadingCustomers ? 'opacity-60 pointer-events-none' : ''"
        >
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-outline-variant/25 bg-surface-container-lowest/70 font-label-caps text-[11px] uppercase tracking-wider text-outline">
                <th class="py-3.5 px-5">Cliente</th>
                <th class="py-3.5 px-5">Rol</th>
                <th class="py-3.5 px-5">Pedidos y Gasto</th>
                <th class="py-3.5 px-5">Suscripciones</th>
                <th class="py-3.5 px-5">Estado</th>
                <th class="py-3.5 px-5 text-right">Acción</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/15 text-sm">
              <tr
                v-for="cust in customers"
                :key="cust.id"
                class="hover:bg-surface-container-high/35 transition-colors"
              >
                <td class="py-4 px-5 align-top">
                  <div class="font-medium text-on-surface">{{ cust.name }}</div>
                  <div class="text-[11px] text-silver-muted">{{ cust.email }}</div>
                  <div v-if="cust.phone" class="text-[10.5px] text-outline mt-0.5">
                    Tel: {{ cust.phone }}
                  </div>
                </td>

                <td class="py-4 px-5 align-top">
                  <span
                    class="inline-flex px-2.5 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                    :class="roleBadgeClasses(cust.roles)"
                  >
                    {{ formatPrimaryRole(cust.roles) }}
                  </span>
                </td>

                <td class="py-4 px-5 align-top">
                  <div class="font-label-numeric font-semibold text-primary">
                    {{ formatMxn(cust.total_spent_mxn) }}
                  </div>
                  <div class="text-[11px] text-silver-muted mt-0.5">
                    {{ cust.orders_count }} {{ cust.orders_count === 1 ? 'pedido' : 'pedidos' }}
                  </div>
                </td>

                <td class="py-4 px-5 align-top space-y-1">
                  <div class="text-on-surface font-medium">
                    {{
                      cust.active_subscriptions_count > 0
                        ? `${cust.active_subscriptions_count} activa(s)`
                        : 'Sin suscripción activa'
                    }}
                  </div>
                  <span
                    v-if="!cust.has_first_cycle_discount"
                    class="inline-block px-2 py-0.5 rounded bg-primary/15 text-primary border border-primary/35 font-label-caps text-[9px] uppercase tracking-wider"
                  >
                    -10% desde 2.ª entrega
                  </span>
                </td>

                <td class="py-4 px-5 align-top">
                  <span
                    class="inline-flex px-2.5 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                    :class="
                      cust.is_active
                        ? 'bg-primary/15 text-primary border-primary/35'
                        : 'bg-error-container/35 text-error border-error/40'
                    "
                  >
                    {{ cust.is_active ? 'Activa' : 'Desactivada' }}
                  </span>
                </td>

                <td class="py-4 px-5 align-top text-right">
                  <button
                    type="button"
                    class="theme-btn-secondary px-4 py-2 text-[11px]"
                    @click="openCustomerDetail(cust.id)"
                  >
                    <span class="material-symbols-outlined text-sm text-primary">visibility</span>
                    <span>Ver detalle</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <!-- Paginación Registrados -->
        <div
          v-if="customersMeta && customersMeta.last_page > 1"
          class="px-5 py-4 border-t border-outline-variant/20 bg-surface-container-lowest/60 flex items-center justify-between text-xs"
        >
          <span class="text-silver-muted">
            Página <strong class="text-on-surface">{{ customersMeta.current_page }}</strong> de
            <strong class="text-on-surface">{{ customersMeta.last_page }}</strong> ({{ customersMeta.total }} clientes)
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="customersMeta.current_page <= 1 || isLoadingCustomers"
              class="theme-btn-secondary px-3.5 py-1.5 text-[11px] disabled:opacity-40"
              @click="fetchCustomers(customersMeta.current_page - 1)"
            >
              Anterior
            </button>
            <button
              type="button"
              :disabled="customersMeta.current_page >= customersMeta.last_page || isLoadingCustomers"
              class="theme-btn-secondary px-3.5 py-1.5 text-[11px] disabled:opacity-40"
              @click="fetchCustomers(customersMeta.current_page + 1)"
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>
    </template>

    <!-- MODO 2: COMPRADORES INVITADOS -->
    <template v-else>
      <section class="theme-card p-5 sm:p-6">
        <form @submit.prevent="applyGuestFilters">
          <div class="relative">
            <span
              class="material-symbols-outlined text-base text-outline absolute left-3.5 top-1/2 -translate-y-1/2"
              :class="isLoadingGuests ? 'animate-spin text-primary' : ''"
            >
              {{ isLoadingGuests ? 'progress_activity' : 'search' }}
            </span>
            <input
              v-model="guestSearch"
              type="text"
              placeholder="Buscar comprador invitado por nombre o correo..."
              class="theme-input pl-10 pr-10 text-xs"
            />
            <button
              v-if="guestSearch"
              type="button"
              class="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface"
              aria-label="Limpiar búsqueda"
              @click="clearGuestSearch"
            >
              <span class="material-symbols-outlined text-base">close</span>
            </button>
          </div>
        </form>
      </section>

      <section class="theme-card overflow-hidden">
        <div v-if="isLoadingGuests && guests.length === 0" class="p-12 text-center text-sm text-silver-muted">
          Cargando compradores invitados...
        </div>

        <div v-else-if="guests.length === 0" class="p-12 text-center space-y-2">
          <span class="material-symbols-outlined text-4xl text-outline">inbox</span>
          <p class="text-sm text-on-surface">No hay compras de invitados registradas todavía.</p>
        </div>

        <div
          v-else
          class="overflow-x-auto transition-opacity duration-150"
          :class="isLoadingGuests ? 'opacity-60 pointer-events-none' : ''"
        >
          <table class="w-full text-left border-collapse">
            <thead>
              <tr class="border-b border-outline-variant/25 bg-surface-container-lowest/70 font-label-caps text-[11px] uppercase tracking-wider text-outline">
                <th class="py-3.5 px-5">Comprador Invitado</th>
                <th class="py-3.5 px-5">Pedidos</th>
                <th class="py-3.5 px-5">Gasto Pagado</th>
                <th class="py-3.5 px-5">Último Pedido</th>
                <th class="py-3.5 px-5 text-right">Seguimiento</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-outline-variant/15 text-sm">
              <tr
                v-for="guest in guests"
                :key="guest.guest_email"
                class="hover:bg-surface-container-high/35 transition-colors"
              >
                <td class="py-4 px-5 align-top">
                  <div class="font-medium text-on-surface">{{ guest.guest_name }}</div>
                  <div class="text-[11px] text-silver-muted">{{ guest.guest_email }}</div>
                  <div v-if="guest.guest_phone" class="text-[10.5px] text-outline mt-0.5">
                    Tel: {{ guest.guest_phone }}
                  </div>
                </td>

                <td class="py-4 px-5 align-top">
                  <div class="text-on-surface font-medium">{{ guest.orders_count }} total(es)</div>
                  <div class="text-[11px] text-silver-muted">{{ guest.paid_orders_count }} pagado(s)</div>
                </td>

                <td class="py-4 px-5 align-top">
                  <span class="font-label-numeric font-semibold text-primary">
                    {{ formatMxn(guest.total_spent_mxn) }}
                  </span>
                </td>

                <td class="py-4 px-5 align-top">
                  <div class="font-label-numeric font-medium text-on-surface">
                    {{ guest.latest_order_number || '—' }}
                  </div>
                  <div class="text-[11px] text-silver-muted">
                    {{ guest.last_order_at ? formatDateTime(guest.last_order_at) : '—' }}
                  </div>
                </td>

                <td class="py-4 px-5 align-top text-right">
                  <NuxtLink
                    v-if="guest.latest_tracking_token"
                    :to="`/pedido/${guest.latest_tracking_token}`"
                    class="theme-btn-secondary px-4 py-2 text-[11px]"
                  >
                    <span>Ver último pedido</span>
                    <span class="material-symbols-outlined text-sm text-primary">arrow_forward</span>
                  </NuxtLink>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div
          v-if="guestsMeta && guestsMeta.last_page > 1"
          class="px-5 py-4 border-t border-outline-variant/20 bg-surface-container-lowest/60 flex items-center justify-between text-xs"
        >
          <span class="text-silver-muted">
            Página <strong class="text-on-surface">{{ guestsMeta.current_page }}</strong> de
            <strong class="text-on-surface">{{ guestsMeta.last_page }}</strong> ({{ guestsMeta.total }} invitados)
          </span>
          <div class="flex items-center gap-2">
            <button
              type="button"
              :disabled="guestsMeta.current_page <= 1 || isLoadingGuests"
              class="theme-btn-secondary px-3.5 py-1.5 text-[11px] disabled:opacity-40"
              @click="fetchGuests(guestsMeta.current_page - 1)"
            >
              Anterior
            </button>
            <button
              type="button"
              :disabled="guestsMeta.current_page >= guestsMeta.last_page || isLoadingGuests"
              class="theme-btn-secondary px-3.5 py-1.5 text-[11px] disabled:opacity-40"
              @click="fetchGuests(guestsMeta.current_page + 1)"
            >
              Siguiente
            </button>
          </div>
        </div>
      </section>
    </template>

    <!-- Drawer Lateral de Detalle del Cliente -->
    <Teleport to="body">
      <div
        v-if="isDrawerOpen"
        class="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm"
        aria-hidden="true"
        @click="closeDrawer"
      />

      <aside
        v-if="isDrawerOpen"
        role="dialog"
        aria-modal="true"
        aria-label="Detalle de cliente"
        class="fixed inset-y-0 right-0 z-[80] w-full max-w-2xl bg-surface-container-low border-l border-outline-variant/30 shadow-2xl flex flex-col"
      >
        <div class="p-6 border-b border-outline-variant/20 bg-surface-container-lowest/80 flex items-start justify-between gap-4">
          <div class="space-y-1.5 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary">
                Ficha de Cliente
              </span>
              <span
                v-if="selectedCustomer"
                class="px-2.5 py-0.5 rounded-full border font-label-caps text-[9.5px] uppercase tracking-wider font-semibold"
                :class="
                  selectedCustomer.is_active
                    ? 'bg-primary/15 text-primary border-primary/35'
                    : 'bg-error-container/35 text-error border-error/40'
                "
              >
                {{ selectedCustomer.is_active ? 'Cuenta Activa' : 'Desactivada' }}
              </span>
            </div>
            <h2 class="font-headline-md text-2xl text-on-surface font-normal truncate">
              {{ selectedCustomer ? selectedCustomer.name : 'Cargando cliente...' }}
            </h2>
            <p v-if="selectedCustomer" class="text-xs text-silver-muted">
              {{ selectedCustomer.email }}
              <span v-if="selectedCustomer.phone"> &bull; {{ selectedCustomer.phone }}</span>
            </p>
          </div>

          <button
            type="button"
            class="w-9 h-9 rounded-lg border border-outline-variant/30 flex items-center justify-center text-silver hover:text-on-surface hover:border-outline shrink-0"
            aria-label="Cerrar panel"
            @click="closeDrawer"
          >
            <span class="material-symbols-outlined text-lg">close</span>
          </button>
        </div>

        <div class="flex-1 overflow-y-auto p-6 space-y-6 text-sm">
          <div v-if="isLoadingDetail" class="py-12 text-center text-silver-muted">
            Cargando perfil y actividad del cliente...
          </div>

          <template v-else-if="selectedCustomer">
            <div
              v-if="drawerSuccess"
              class="rounded-lg p-3.5 bg-primary/15 border border-primary/40 text-primary flex items-center gap-2 text-xs"
            >
              <span class="material-symbols-outlined text-base shrink-0">check_circle</span>
              <span>{{ drawerSuccess }}</span>
            </div>

            <div
              v-if="drawerError"
              class="rounded-lg p-3.5 bg-error-container/30 border border-error/45 text-error flex items-center gap-2 text-xs"
            >
              <span class="material-symbols-outlined text-base shrink-0">error</span>
              <span>{{ drawerError }}</span>
            </div>

            <!-- Resumen rápido -->
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div class="theme-card p-3.5">
                <span class="text-[11px] text-outline uppercase font-label-caps block">Pedidos</span>
                <strong class="text-xl font-numeric font-semibold tracking-tight text-on-surface">{{ selectedCustomer.orders_count }}</strong>
              </div>
              <div class="theme-card p-3.5">
                <span class="text-[11px] text-outline uppercase font-label-caps block">Gasto Pagado</span>
                <strong class="text-xl font-numeric font-semibold tracking-tight text-primary">{{ formatMxn(selectedCustomer.total_spent_mxn) }}</strong>
              </div>
              <div class="theme-card p-3.5">
                <span class="text-[11px] text-outline uppercase font-label-caps block">Suscripciones</span>
                <strong class="text-xl font-numeric font-semibold tracking-tight text-on-surface">{{ selectedCustomer.active_subscriptions_count }}</strong>
              </div>
              <div class="theme-card p-3.5">
                <span class="text-[11px] text-outline uppercase font-label-caps block">Tarjetas</span>
                <strong class="text-xl font-numeric font-semibold tracking-tight text-on-surface">{{ selectedCustomer.payment_methods_count }}</strong>
              </div>
            </div>

            <!-- Elegibilidad Anti-Abuso -->
            <div
              class="theme-card p-4 flex items-start gap-2.5"
              :class="selectedCustomer.has_first_cycle_discount ? 'border-outline-variant/25' : 'border-primary/45 bg-primary/10'"
            >
              <span class="material-symbols-outlined text-base text-primary shrink-0 mt-0.5">
                {{ selectedCustomer.has_first_cycle_discount ? 'verified' : 'info' }}
              </span>
              <div class="space-y-0.5">
                <p class="font-semibold text-on-surface">
                  {{
                    selectedCustomer.has_first_cycle_discount
                      ? 'Elegible para -10% desde la 1.ª entrega'
                      : 'Re-suscripción con descuento diferido a la 2.ª entrega'
                  }}
                </p>
                <p v-if="selectedCustomer.subscription_eligibility.restriction_reason" class="text-silver-muted">
                  {{ selectedCustomer.subscription_eligibility.restriction_reason }}
                </p>
              </div>
            </div>

            <!-- Acciones de Administración -->
            <section class="theme-card p-5 space-y-4 border-primary/30">
              <div class="border-b border-outline-variant/20 pb-2.5">
                <span class="font-label-caps text-[10px] uppercase tracking-wider text-primary block">
                  Administración de Cuenta
                </span>
                <h3 class="font-headline-md text-lg text-on-surface font-normal">
                  Estado y Rol del Usuario
                </h3>
              </div>

              <div
                v-if="isProtectedAccount(selectedCustomer)"
                class="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/25 text-silver-muted"
              >
                {{
                  selectedCustomer.id === authStore.user?.id
                    ? 'Por seguridad, no puedes desactivar ni cambiar el rol de tu propia sesión activa.'
                    : 'Las cuentas Super Admin están protegidas contra cambios de rol desde esta vista.'
                }}
              </div>

              <div v-else class="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <form class="space-y-2" @submit.prevent="submitRoleChange">
                  <label class="block font-label-caps text-[9.5px] uppercase tracking-wider text-outline">
                    Cambiar Rol
                  </label>
                  <div class="flex gap-2">
                    <select v-model="selectedRoleInput" class="theme-input text-xs flex-1">
                      <option value="customer">Cliente</option>
                      <option value="coffee_shop_owner">Mayorista B2B</option>
                      <option value="admin">Administrador</option>
                    </select>
                    <button
                      type="submit"
                      :disabled="isUpdatingAccount"
                      class="theme-btn-primary px-4 py-2 text-xs shrink-0"
                    >
                      Guardar
                    </button>
                  </div>
                </form>

                <div class="flex sm:justify-end">
                  <button
                    type="button"
                    :disabled="isUpdatingAccount"
                    class="px-4 py-2.5 rounded-lg border font-label-caps text-[10.5px] uppercase tracking-wider font-semibold transition-colors"
                    :class="
                      selectedCustomer.is_active
                        ? 'bg-error-container/30 border-error/45 text-error hover:bg-error-container/50'
                        : 'bg-primary/15 border-primary/45 text-primary hover:bg-primary/25'
                    "
                    @click="toggleCustomerStatus"
                  >
                    {{ selectedCustomer.is_active ? 'Desactivar Cuenta' : 'Reactivar Cuenta' }}
                  </button>
                </div>
              </div>
            </section>

            <!-- Suscripciones -->
            <section class="theme-card p-5 space-y-3">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
                Suscripciones ({{ selectedCustomer.subscriptions.length }})
              </span>
              <p v-if="selectedCustomer.subscriptions.length === 0" class="text-silver-muted">
                Este usuario aún no tiene suscripciones registradas.
              </p>
              <div v-else class="space-y-2.5">
                <div
                  v-for="sub in selectedCustomer.subscriptions"
                  :key="sub.id"
                  class="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/20 space-y-1.5"
                >
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-semibold text-primary">
                      {{ sub.status_label }} &bull; Cada {{ sub.interval_days }} días
                    </span>
                    <span class="text-[11px] text-silver-muted">
                      Ciclos pagados: {{ sub.completed_cycles_count }}
                    </span>
                  </div>
                  <div class="text-[11px] text-on-surface">
                    {{ sub.items.map((i) => `${i.quantity}x ${i.product_name} (${i.variant_label})`).join(' · ') }}
                  </div>
                </div>
              </div>
            </section>

            <!-- Direcciones Guardadas -->
            <section class="theme-card p-5 space-y-3">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
                Direcciones Guardadas ({{ selectedCustomer.addresses.length }})
              </span>
              <p v-if="selectedCustomer.addresses.length === 0" class="text-silver-muted">
                Sin direcciones guardadas.
              </p>
              <div v-else class="space-y-2">
                <div
                  v-for="addr in selectedCustomer.addresses"
                  :key="addr.id"
                  class="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/20"
                >
                  <p class="font-semibold text-on-surface">
                    {{ addr.label || 'Dirección' }}
                    <span v-if="addr.is_default_shipping" class="text-[10px] text-primary ml-1">(Principal)</span>
                  </p>
                  <p class="text-silver-muted">
                    {{ addr.street }} {{ addr.ext_number }}, Col. {{ addr.neighborhood }}, CP {{ addr.postal_code }}, {{ addr.city }}, {{ addr.state_name }}
                  </p>
                </div>
              </div>
            </section>

            <!-- Últimos Pedidos -->
            <section class="theme-card p-5 space-y-3">
              <span class="font-label-caps text-[10px] uppercase tracking-wider text-outline block">
                Últimos Pedidos ({{ selectedCustomer.recent_orders.length }})
              </span>
              <p v-if="selectedCustomer.recent_orders.length === 0" class="text-silver-muted">
                Sin pedidos registrados todavía.
              </p>
              <div v-else class="space-y-2">
                <div
                  v-for="ord in selectedCustomer.recent_orders"
                  :key="ord.id"
                  class="p-3 rounded-lg bg-surface-container-lowest border border-outline-variant/20 flex items-center justify-between gap-3"
                >
                  <div>
                    <p class="font-label-numeric font-semibold text-on-surface">{{ ord.order_number }}</p>
                    <p class="text-[11px] text-silver-muted">
                      {{ ord.status_label }} &bull;
                      {{ ord.created_at ? formatDateTime(ord.created_at) : '—' }}
                    </p>
                  </div>
                  <div class="text-right">
                    <span class="font-label-numeric font-semibold text-primary block">
                      {{ formatMxn(ord.grand_total_mxn) }}
                    </span>
                    <NuxtLink
                      :to="`/pedido/${ord.public_tracking_token}`"
                      class="text-[10.5px] text-silver hover:text-primary underline"
                    >
                      Ver seguimiento
                    </NuxtLink>
                  </div>
                </div>
              </div>
            </section>
          </template>
        </div>
      </aside>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { useAuthStore } from '~/stores/auth'
import type {
  AdminCustomerDetail,
  AdminCustomerListItem,
  AdminCustomerSummary,
  AdminCustomersResponse,
  AdminGuestBuyer,
  AdminGuestBuyersResponse,
  PaginationMeta,
} from '~/types/shop'

definePageMeta({
  layout: 'admin',
  middleware: ['admin'],
})

useHead({
  title: 'Panel Admin · Gestión de Clientes · ALTABRUMA',
})

const api = useApi()
const authStore = useAuthStore()

const activeMode = ref<'registered' | 'guests'>('registered')
const listError = ref<string | null>(null)
const drawerSuccess = ref<string | null>(null)
const drawerError = ref<string | null>(null)

const isLoadingCustomers = ref(true)
const customers = ref<AdminCustomerListItem[]>([])
const summary = ref<AdminCustomerSummary | null>(null)
const customersMeta = ref<PaginationMeta | null>(null)
const currentCustomersPage = ref(1)

const customerSearch = ref('')
const selectedRoleFilter = ref('')
const selectedSegment = ref('')

const isLoadingGuests = ref(false)
const guests = ref<AdminGuestBuyer[]>([])
const guestsMeta = ref<PaginationMeta | null>(null)
const guestSearch = ref('')

const isDrawerOpen = ref(false)
const isLoadingDetail = ref(false)
const isUpdatingAccount = ref(false)
const selectedCustomer = ref<AdminCustomerDetail | null>(null)
const selectedRoleInput = ref('customer')

const isLoadingActiveView = computed(() =>
  activeMode.value === 'registered' ? isLoadingCustomers.value : isLoadingGuests.value
)

const segmentTabs = [
  { value: '', label: 'Todos' },
  { value: 'subscribed', label: 'Con Suscripción' },
  { value: 'with_orders', label: 'Con Pedidos' },
  { value: 'no_orders', label: 'Sin Compras' },
  { value: 'active', label: 'Activos' },
  { value: 'inactive', label: 'Desactivados' },
]

let customerFetchSeq = 0
let guestFetchSeq = 0
let customerDebounceTimer: ReturnType<typeof setTimeout> | null = null
let guestDebounceTimer: ReturnType<typeof setTimeout> | null = null
let skipNextCustomerWatch = false
let skipNextGuestWatch = false

async function fetchCustomers(page = 1) {
  const reqId = ++customerFetchSeq
  isLoadingCustomers.value = true
  listError.value = null
  currentCustomersPage.value = page

  try {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('per_page', '15')

    if (customerSearch.value.trim()) params.set('search', customerSearch.value.trim())
    if (selectedRoleFilter.value) params.set('role', selectedRoleFilter.value)

    if (selectedSegment.value === 'active' || selectedSegment.value === 'inactive') {
      params.set('status', selectedSegment.value)
    } else if (selectedSegment.value) {
      params.set('segment', selectedSegment.value)
    }

    const res = await api.get<AdminCustomersResponse>(`/admin/customers?${params.toString()}`)
    if (reqId !== customerFetchSeq) return
    customers.value = res.customers
    customersMeta.value = res.meta
    summary.value = res.summary
  } catch (err: any) {
    if (reqId !== customerFetchSeq) return
    listError.value = err?.data?.message || 'No se pudieron cargar los clientes.'
  } finally {
    if (reqId === customerFetchSeq) {
      isLoadingCustomers.value = false
    }
  }
}

async function fetchGuests(page = 1) {
  const reqId = ++guestFetchSeq
  isLoadingGuests.value = true
  listError.value = null

  try {
    const params = new URLSearchParams()
    params.set('page', String(page))
    params.set('per_page', '15')
    if (guestSearch.value.trim()) params.set('search', guestSearch.value.trim())

    const res = await api.get<AdminGuestBuyersResponse>(`/admin/customers/guests?${params.toString()}`)
    if (reqId !== guestFetchSeq) return
    guests.value = res.guests
    guestsMeta.value = res.meta
  } catch (err: any) {
    if (reqId !== guestFetchSeq) return
    listError.value = err?.data?.message || 'No se pudieron cargar los compradores invitados.'
  } finally {
    if (reqId === guestFetchSeq) {
      isLoadingGuests.value = false
    }
  }
}

watch(customerSearch, () => {
  if (skipNextCustomerWatch) {
    skipNextCustomerWatch = false
    return
  }
  if (customerDebounceTimer) clearTimeout(customerDebounceTimer)
  customerDebounceTimer = setTimeout(() => {
    void fetchCustomers(1)
  }, 280)
})

watch(guestSearch, () => {
  if (skipNextGuestWatch) {
    skipNextGuestWatch = false
    return
  }
  if (guestDebounceTimer) clearTimeout(guestDebounceTimer)
  guestDebounceTimer = setTimeout(() => {
    void fetchGuests(1)
  }, 280)
})

onBeforeUnmount(() => {
  if (customerDebounceTimer) clearTimeout(customerDebounceTimer)
  if (guestDebounceTimer) clearTimeout(guestDebounceTimer)
})

function switchMode(mode: 'registered' | 'guests') {
  activeMode.value = mode
  if (mode === 'guests' && guests.value.length === 0) {
    void fetchGuests(1)
  }
}

function refreshActiveView() {
  if (activeMode.value === 'registered') {
    void fetchCustomers(currentCustomersPage.value)
  } else {
    void fetchGuests(guestsMeta.value?.current_page ?? 1)
  }
}

function selectSegment(segment: string) {
  selectedSegment.value = segment
  void fetchCustomers(1)
}

function applyCustomerFilters() {
  if (customerDebounceTimer) clearTimeout(customerDebounceTimer)
  void fetchCustomers(1)
}

function clearCustomerSearch() {
  if (customerDebounceTimer) clearTimeout(customerDebounceTimer)
  skipNextCustomerWatch = true
  customerSearch.value = ''
  void fetchCustomers(1)
}

function applyGuestFilters() {
  if (guestDebounceTimer) clearTimeout(guestDebounceTimer)
  void fetchGuests(1)
}

function clearGuestSearch() {
  if (guestDebounceTimer) clearTimeout(guestDebounceTimer)
  skipNextGuestWatch = true
  guestSearch.value = ''
  void fetchGuests(1)
}

async function openCustomerDetail(userId: number) {
  isDrawerOpen.value = true
  isLoadingDetail.value = true
  drawerSuccess.value = null
  drawerError.value = null

  try {
    const res = await api.get<{ customer: AdminCustomerDetail }>(`/admin/customers/${userId}`)
    syncSelectedCustomer(res.customer)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo cargar el detalle del cliente.'
  } finally {
    isLoadingDetail.value = false
  }
}

function syncSelectedCustomer(cust: AdminCustomerDetail) {
  selectedCustomer.value = cust
  const firstRole = cust.roles[0] || 'customer'
  selectedRoleInput.value = ['customer', 'coffee_shop_owner', 'admin'].includes(firstRole)
    ? firstRole
    : 'customer'
}

function closeDrawer() {
  isDrawerOpen.value = false
  selectedCustomer.value = null
  drawerSuccess.value = null
  drawerError.value = null
}

function isProtectedAccount(cust: AdminCustomerDetail): boolean {
  return cust.id === authStore.user?.id || cust.roles.includes('super_admin')
}

async function toggleCustomerStatus() {
  if (!selectedCustomer.value) return
  drawerSuccess.value = null
  drawerError.value = null
  isUpdatingAccount.value = true

  try {
    const res = await api.patch<{ message: string; customer: AdminCustomerDetail }>(
      `/admin/customers/${selectedCustomer.value.id}/status`,
      { is_active: !selectedCustomer.value.is_active }
    )
    syncSelectedCustomer(res.customer)
    drawerSuccess.value = res.message
    await fetchCustomers(currentCustomersPage.value)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo actualizar el estado de la cuenta.'
  } finally {
    isUpdatingAccount.value = false
  }
}

async function submitRoleChange() {
  if (!selectedCustomer.value) return
  drawerSuccess.value = null
  drawerError.value = null
  isUpdatingAccount.value = true

  try {
    const res = await api.patch<{ message: string; customer: AdminCustomerDetail }>(
      `/admin/customers/${selectedCustomer.value.id}/role`,
      { role: selectedRoleInput.value }
    )
    syncSelectedCustomer(res.customer)
    drawerSuccess.value = res.message
    await fetchCustomers(currentCustomersPage.value)
  } catch (err: any) {
    drawerError.value = err?.data?.message || 'No se pudo actualizar el rol del usuario.'
  } finally {
    isUpdatingAccount.value = false
  }
}

function formatPrimaryRole(roles: string[]): string {
  const first = roles[0]
  if (first === 'super_admin') return 'Super Admin'
  if (first === 'admin') return 'Administrador'
  if (first === 'coffee_shop_owner') return 'Mayorista B2B'
  if (first === 'customer') return 'Cliente'
  return first || 'Cliente'
}

function roleBadgeClasses(roles: string[]): string {
  const first = roles[0]
  if (first === 'super_admin' || first === 'admin') {
    return 'bg-primary text-on-primary border-primary'
  }
  if (first === 'coffee_shop_owner') {
    return 'bg-primary/15 text-primary border-primary/40'
  }
  return 'bg-surface-container-highest text-silver border-outline-variant/30'
}

function formatMxn(value: number): string {
  return new Intl.NumberFormat('es-MX', {
    style: 'currency',
    currency: 'MXN',
  }).format(value)
}

function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-MX', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(iso))
}

onMounted(() => {
  void fetchCustomers(1)
})
</script>
