<template>
  <div class="max-w-4xl mx-auto px-6 md:px-12 py-12 md:py-16 space-y-10">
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
          Legal &bull; Condiciones de Compra
        </span>
        <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
          Términos y Condiciones
        </h1>
        <p class="text-xs text-silver-muted">
          Última actualización: enero de 2027 &bull; Aplicables al uso de altabrumacafe.com y a todas las compras realizadas en México.
        </p>
      </div>
    </header>

    <!-- Secciones -->
    <article class="space-y-6 text-sm leading-relaxed text-silver">
      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          1. Aceptación y uso del sitio
        </h2>
        <p>
          Al acceder, registrarte o realizar un pedido en <strong class="text-on-surface">altabrumacafe.com</strong>, aceptas estos Términos y Condiciones y nuestro
          <NuxtLink to="/privacidad" class="text-primary hover:underline">Aviso de Privacidad</NuxtLink>.
          Eres responsable de mantener la confidencialidad de tus credenciales de acceso y de la veracidad de los datos que proporcionas.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          2. Precios, impuestos y disponibilidad
        </h2>
        <ul class="list-disc pl-5 space-y-1.5">
          <li>Todos los precios están expresados en <strong class="text-on-surface">pesos mexicanos (MXN)</strong>.</li>
          <li>Conforme a la legislación fiscal mexicana vigente, todos los precios publicados y tarifas de envío ya incluyen IVA: el café en grano o molido causa <strong class="text-on-surface">tasa 0% IVA</strong>, mientras que accesorios y envíos ya incluyen <strong class="text-on-surface">16% de IVA</strong>.</li>
          <li>La disponibilidad de cada presentación está sujeta a existencias. Si ocurre algún desajuste de inventario tras tu compra, nos comunicaremos para ofrecerte reemplazo o reembolso total.</li>
        </ul>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          3. Métodos de pago
        </h2>
        <p>Aceptamos pagos seguros dentro de México mediante:</p>
        <ul class="list-disc pl-5 space-y-1.5">
          <li><strong class="text-on-surface">Tarjeta de crédito o débito:</strong> procesada de forma segura y cifrada por Stripe.</li>
          <li><strong class="text-on-surface">Transferencia bancaria SPEI:</strong> el pedido se confirma y prepara una vez acreditado el pago en la referencia asignada.</li>
        </ul>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          4. Envíos y entregas
        </h2>
        <ul class="list-disc pl-5 space-y-1.5">
          <li>Realizamos envíos a toda la República Mexicana mediante paqueterías autorizadas.</li>
          <li><strong class="text-on-surface">Envío gratis</strong> en pedidos elegibles a partir de <strong class="text-on-surface font-numeric">$999 MXN</strong>.</li>
          <li>Una vez despachado tu pedido, recibirás tu número de guía y podrás consultar el estado desde <strong class="text-on-surface">Mi Cuenta</strong> o en tu enlace de seguimiento.</li>
          <li>El cliente es responsable de capturar correctamente su dirección completa, código postal y teléfono de contacto.</li>
        </ul>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          5. Suscripciones recurrentes
        </h2>
        <ul class="list-disc pl-5 space-y-1.5">
          <li>Las suscripciones requieren una cuenta registrada y pago mediante tarjeta.</li>
          <li>Puedes consultar, pausar, reanudar o cancelar tu suscripción desde <strong class="text-on-surface">Mi Cuenta &rarr; Suscripciones</strong>.</li>
          <li>El descuento promocional de suscripción (<span class="font-numeric">10%</span>) se mantiene sujeto a las reglas de permanencia y ciclos completados mostradas al momento de activar tu plan (si se cancela antes de completar las primeras entregas elegibles, el beneficio promocional puede no aplicar en una reactivación posterior hasta cumplir los ciclos correspondientes).</li>
        </ul>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          6. Cambios, cancelaciones y devoluciones
        </h2>
        <p>
          Por tratarse de un <strong class="text-on-surface">producto alimenticio</strong>, una vez abierto o entregado en buen estado no aplican devoluciones por cambio de opinión.
        </p>
        <p>
          Sin embargo, si tu paquete llegó dañado, incompleto o recibiste una presentación incorrecta, escríbenos a
          <a href="mailto:hola@altabrumacafe.com" class="text-primary hover:underline">hola@altabrumacafe.com</a>
          dentro de las <strong class="text-on-surface">48 horas posteriores a la entrega</strong> adjuntando tu folio de pedido y fotografías del paquete/producto para resolverlo con reposición o reembolso.
        </p>
        <p>
          Los pedidos pendientes de pago o aún no despachados pueden cancelarse contactando a soporte.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          7. Facturación electrónica (CFDI 4.0)
        </h2>
        <p>
          Si requieres factura, puedes solicitarla dentro del mismo mes natural en que realizaste tu compra enviando tu folio, Constancia de Situación Fiscal y uso de CFDI a
          <a href="mailto:hola@altabrumacafe.com" class="text-primary hover:underline">hola@altabrumacafe.com</a>.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          8. Seguridad y limitación de responsabilidad
        </h2>
        <p>
          El tratamiento de tus datos personales se realiza conforme a las medidas de seguridad descritas en nuestro
          <NuxtLink to="/privacidad" class="text-primary hover:underline">Aviso de Privacidad</NuxtLink>. Los pagos con tarjeta se procesan directamente por Stripe bajo el estándar PCI-DSS; ALTABRUMA no almacena los datos completos de tu tarjeta ni es responsable de fallas, interrupciones o incidentes de seguridad que ocurran en los sistemas de Stripe, de las paqueterías o de otros proveedores externos, los cuales operan bajo sus propias políticas y certificaciones.
        </p>
        <p>
          Eres responsable de resguardar la confidencialidad de tu usuario y contraseña. ALTABRUMA no será responsable por accesos no autorizados a tu cuenta derivados del extravío, préstamo o divulgación de tus propias credenciales.
        </p>
        <p>
          En la máxima medida permitida por la legislación mexicana aplicable, ALTABRUMA no será responsable por daños indirectos, incidentales, especiales o consecuenciales derivados del uso del sitio, de retrasos o fallas atribuibles a terceros, o de causas de caso fortuito o fuerza mayor. En cualquier caso, la responsabilidad total de ALTABRUMA frente a un cliente por reclamaciones relacionadas con un pedido se limitará al monto efectivamente pagado por dicho pedido.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          9. Propiedad intelectual y jurisdicción
        </h2>
        <p>
          La marca <strong class="text-on-surface">ALTABRUMA</strong>, su logotipo, fotografías, descripciones y diseño del sitio están protegidos por la legislación aplicable. Cualquier controversia se regirá por las leyes vigentes en los Estados Unidos Mexicanos.
        </p>
      </section>
    </article>

    <!-- Navegación cruzada -->
    <div class="pt-6 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-4">
      <NuxtLink to="/privacidad" class="theme-btn-secondary px-5 py-2.5 text-xs">
        <span class="material-symbols-outlined text-base">west</span>
        <span>Ver Aviso de Privacidad</span>
      </NuxtLink>
      <NuxtLink to="/contacto" class="theme-btn-primary px-5 py-2.5 text-xs">
        <span class="material-symbols-outlined text-base">mail</span>
        <span>Contacto</span>
      </NuxtLink>
    </div>
  </div>
</template>

<script setup lang="ts">
useHead({
  title: 'Términos y Condiciones · ALTABRUMA Café de Estricta Altura',
  meta: [
    { name: 'description', content: 'Términos y Condiciones de compra, envíos, suscripciones y devoluciones de ALTABRUMA en México.' },
  ],
})
</script>
