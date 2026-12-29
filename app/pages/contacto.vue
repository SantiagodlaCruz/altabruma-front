<template>
  <div class="max-w-5xl mx-auto px-6 md:px-12 py-12 md:py-16 space-y-10">
    <!-- Encabezado Editorial -->
    <header class="space-y-4 border-b border-outline-variant/20 pb-8">
      <NuxtLink
        to="/tienda"
        class="inline-flex items-center gap-2 font-label-caps text-[10.5px] uppercase tracking-[0.18em] text-silver-muted hover:text-primary transition-colors group"
      >
        <span class="material-symbols-outlined text-base transition-transform group-hover:-translate-x-1">west</span>
        <span>Volver a la tienda</span>
      </NuxtLink>

      <div class="space-y-2 pt-2">
        <span class="font-label-caps text-[10.5px] uppercase tracking-[0.22em] text-primary block">
          Atención a Clientes
        </span>
        <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
          Contacto
        </h1>
        <p class="text-sm text-silver-muted max-w-2xl">
          ¿Tienes dudas sobre un pedido, suscripción, facturación o precios de mayoreo para tu cafetería? Escríbenos y te atendemos personalmente.
        </p>
      </div>
    </header>

    <!-- Tarjetas de Contacto -->
    <section class="grid grid-cols-1 md:grid-cols-3 gap-5">
      <!-- Correo Directo -->
      <div class="theme-card p-6 space-y-4 md:col-span-2 flex flex-col justify-between">
        <div class="space-y-2">
          <div class="w-10 h-10 rounded-full bg-primary/15 border border-primary/35 flex items-center justify-center">
            <span class="material-symbols-outlined text-primary text-xl">mail</span>
          </div>
          <h2 class="font-headline-md text-2xl text-on-surface font-normal">
            Correo Electrónico
          </h2>
          <p class="text-xs text-silver-muted leading-relaxed">
            Canal oficial para soporte de pedidos, envíos, cambios, facturación CFDI y derechos ARCO.
          </p>
          <p class="text-base sm:text-lg font-medium text-primary break-all pt-1">
            {{ contactEmail }}
          </p>
        </div>

        <div class="flex flex-wrap items-center gap-3 pt-2">
          <a :href="`mailto:${contactEmail}`" class="theme-btn-primary px-5 py-2.5 text-xs">
            <span class="material-symbols-outlined text-base">send</span>
            <span>Enviar correo</span>
          </a>
          <button
            type="button"
            class="theme-btn-secondary px-5 py-2.5 text-xs"
            @click="copyEmail"
          >
            <span class="material-symbols-outlined text-base" :class="copied ? 'text-emerald-400' : ''">
              {{ copied ? 'check_circle' : 'content_copy' }}
            </span>
            <span>{{ copied ? 'Correo copiado' : 'Copiar dirección' }}</span>
          </button>
        </div>
      </div>

      <!-- Origen y Horario -->
      <div class="theme-card p-6 space-y-5">
        <div class="space-y-1.5">
          <div class="flex items-center gap-2 text-primary font-label-caps text-[10px] uppercase tracking-[0.18em]">
            <span class="material-symbols-outlined text-base">location_on</span>
            <span>Origen</span>
          </div>
          <p class="text-sm text-on-surface font-medium">Chiapas, México</p>
          <p class="text-xs text-silver-muted">Envíos a toda la República Mexicana.</p>
        </div>

        <div class="h-px bg-outline-variant/20" />

        <div class="space-y-1.5">
          <div class="flex items-center gap-2 text-primary font-label-caps text-[10px] uppercase tracking-[0.18em]">
            <span class="material-symbols-outlined text-base">schedule</span>
            <span>Horario de Atención</span>
          </div>
          <p class="text-sm text-on-surface font-medium">Lunes a Viernes</p>
          <p class="text-xs text-silver-muted font-numeric">9:00 a 18:00 h (Hora Centro MX)</p>
        </div>
      </div>
    </section>

    <!-- Mayoreo y Accesos Rápidos -->
    <section class="grid grid-cols-1 md:grid-cols-2 gap-5">
      <div class="theme-card p-6 space-y-3">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Cafeterías y Distribuidores
        </span>
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          Compras de Mayoreo
        </h2>
        <p class="text-xs text-silver-muted leading-relaxed">
          Manejamos precios escalonados por volumen para cafeterías, restaurantes, oficinas y revendedores. Escríbenos indicando el volumen mensual estimado y la línea de interés.
        </p>
      </div>

      <div class="theme-card p-6 space-y-4">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Accesos Rápidos
        </span>
        <div class="flex flex-wrap gap-3">
          <NuxtLink to="/mi-cuenta?tab=pedidos" class="theme-btn-secondary px-4 py-2.5 text-xs">
            <span class="material-symbols-outlined text-base text-primary">receipt_long</span>
            <span>Mis Pedidos</span>
          </NuxtLink>
          <NuxtLink to="/tienda" class="theme-btn-secondary px-4 py-2.5 text-xs">
            <span class="material-symbols-outlined text-base text-primary">storefront</span>
            <span>Ir a la Tienda</span>
          </NuxtLink>
          <NuxtLink to="/terminos" class="theme-btn-secondary px-4 py-2.5 text-xs">
            <span class="material-symbols-outlined text-base text-primary">description</span>
            <span>Términos</span>
          </NuxtLink>
        </div>
      </div>
    </section>

    <!-- Preguntas Frecuentes Breves -->
    <section class="theme-card p-6 sm:p-8 space-y-5">
      <div class="space-y-1 border-b border-outline-variant/20 pb-4">
        <span class="font-label-caps text-[10px] uppercase tracking-[0.18em] text-primary block">
          Ayuda Rápida
        </span>
        <h2 class="font-headline-md text-2xl text-on-surface font-normal">
          Preguntas Frecuentes
        </h2>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs leading-relaxed">
        <div class="space-y-1.5">
          <h3 class="text-sm font-medium text-on-surface">¿Cuándo aplica envío gratis?</h3>
          <p class="text-silver-muted">
            El envío es gratis a todo México en pedidos elegibles desde <span class="font-numeric text-on-surface">$999 MXN</span>.
          </p>
        </div>

        <div class="space-y-1.5">
          <h3 class="text-sm font-medium text-on-surface">¿Cómo consulto mi pedido?</h3>
          <p class="text-silver-muted">
            Inicia sesión en <NuxtLink to="/mi-cuenta?tab=pedidos" class="text-primary hover:underline">Mi Cuenta &rarr; Mis Pedidos</NuxtLink> o abre el enlace de seguimiento incluido en tu confirmación de compra.
          </p>
        </div>

        <div class="space-y-1.5">
          <h3 class="text-sm font-medium text-on-surface">¿Cómo solicito mi factura CFDI?</h3>
          <p class="text-silver-muted">
            Envíanos tu folio de pedido (<span class="font-numeric">ALT-...</span>), Constancia de Situación Fiscal y uso de CFDI dentro del mismo mes de tu compra.
          </p>
        </div>

        <div class="space-y-1.5">
          <h3 class="text-sm font-medium text-on-surface">¿Qué hago si mi paquete llegó dañado?</h3>
          <p class="text-silver-muted">
            Escríbenos dentro de las primeras <span class="font-numeric">48 horas</span> tras recibirlo con fotos del empaque y tu folio para ayudarte con reposición o reembolso.
          </p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'Contacto · ALTABRUMA Café de Estricta Altura',
  meta: [
    { name: 'description', content: 'Ponte en contacto con ALTABRUMA para dudas de pedidos, suscripciones, facturación CFDI y mayoreo.' },
  ],
})

const contactEmail = 'hola@altabrumacafe.com'
const copied = ref(false)
let copyTimer: ReturnType<typeof setTimeout> | null = null

async function copyEmail() {
  try {
    await navigator.clipboard.writeText(contactEmail)
    copied.value = true
    if (copyTimer) clearTimeout(copyTimer)
    copyTimer = setTimeout(() => {
      copied.value = false
    }, 2500)
  } catch {
    copied.value = false
  }
}

onUnmounted(() => {
  if (copyTimer) clearTimeout(copyTimer)
})
</script>
