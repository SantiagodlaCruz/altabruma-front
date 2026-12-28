<template>
  <nav
    class="inline-flex flex-wrap items-center gap-1.5 p-1.5 rounded-xl bg-surface-container-low border border-outline-variant/30"
    aria-label="Navegación del panel de administración"
  >
    <NuxtLink
      v-for="tab in adminTabs"
      :key="tab.to"
      :to="tab.to"
      class="inline-flex items-center gap-2 px-4 py-2 rounded-lg font-label-caps text-xs uppercase tracking-[0.14em] transition-all duration-200"
      :class="
        isActive(tab.to)
          ? 'bg-primary text-on-primary font-semibold shadow-sm'
          : 'text-silver-muted hover:text-on-surface hover:bg-surface-container-high/60'
      "
    >
      <span class="material-symbols-outlined text-[16px]">{{ tab.icon }}</span>
      <span>{{ tab.label }}</span>
    </NuxtLink>
  </nav>
</template>

<script setup lang="ts">
const route = useRoute()

const adminTabs = [
  { label: 'Pedidos', icon: 'receipt_long', to: '/admin/pedidos' },
  { label: 'Clientes', icon: 'group', to: '/admin/clientes' },
  { label: 'Finanzas', icon: 'account_balance_wallet', to: '/admin/finanzas' },
  { label: 'Inventario', icon: 'inventory_2', to: '/admin/inventario' },
]

function isActive(targetPath: string): boolean {
  return route.path === targetPath || route.path.startsWith(`${targetPath}/`)
}
</script>
