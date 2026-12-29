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
          Legal &bull; Protección de Datos
        </span>
        <h1 class="font-headline-xl text-3xl sm:text-4xl text-on-surface font-normal">
          Aviso de Privacidad Integral
        </h1>
        <p class="text-xs text-silver-muted">
          Última actualización: enero de 2027 &bull; Conforme a la Ley Federal de Protección de Datos Personales en Posesión de los Particulares (LFPDPPP) en México.
        </p>
      </div>
    </header>

    <!-- Secciones -->
    <article class="space-y-6 text-sm leading-relaxed text-silver">
      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          1. Responsable del tratamiento
        </h2>
        <p>
          <strong class="text-on-surface">ALTABRUMA</strong>, con operación en Chiapas, México, es responsable del uso, tratamiento y protección de los datos personales que nos proporcionas al navegar, registrarte o comprar en <strong class="text-on-surface">altabrumacafe.com</strong>.
        </p>
        <p class="text-xs text-silver-muted">
          Contacto para privacidad y derechos ARCO:
          <a href="mailto:hola@altabrumacafe.com" class="text-primary hover:underline">hola@altabrumacafe.com</a>
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          2. Datos personales que recabamos
        </h2>
        <ul class="list-disc pl-5 space-y-1.5 text-silver">
          <li>Datos de identificación y contacto: nombre completo, correo electrónico y teléfono móvil.</li>
          <li>Datos de entrega: calle, número, colonia, código postal, municipio, estado y referencias de domicilio.</li>
          <li>Historial de pedidos, suscripciones, preferencias de compra y tickets de soporte.</li>
          <li>Datos fiscales (únicamente cuando solicitas factura CFDI 4.0): RFC, razón social, régimen fiscal, código postal fiscal y uso de CFDI.</li>
        </ul>
        <div class="rounded-lg border border-primary/30 bg-primary/10 p-4 text-xs text-on-surface">
          <strong class="text-primary">No almacenamos datos completos de tu tarjeta:</strong> todos los pagos con tarjeta se procesan y tokenizan directamente a través de <strong>Stripe</strong> bajo estándares internacionales PCI-DSS.
        </div>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          3. Finalidades del tratamiento
        </h2>
        <p><strong class="text-on-surface">Finalidades primarias (necesarias para el servicio):</strong></p>
        <ul class="list-disc pl-5 space-y-1.5">
          <li>Crear, autenticar y administrar tu cuenta en ALTABRUMA.</li>
          <li>Procesar compras, pagos, envíos, devoluciones y seguimiento de pedidos.</li>
          <li>Gestionar suscripciones recurrentes, pausas, reanudaciones y cancelaciones.</li>
          <li>Enviar correos transaccionales (confirmación de cuenta, restablecimiento de contraseña, confirmaciones de pago y guías de envío).</li>
          <li>Emitir facturación electrónica CFDI 4.0 cuando sea solicitada.</li>
        </ul>
        <p class="pt-2"><strong class="text-on-surface">Finalidades secundarias (opcionales):</strong></p>
        <p>
          Mejorar la experiencia en la tienda y, solo si lo aceptas expresamente, compartir novedades de cosechas o promociones. Puedes oponerte en cualquier momento escribiendo a
          <a href="mailto:hola@altabrumacafe.com" class="text-primary hover:underline">hola@altabrumacafe.com</a>.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          4. Transferencias de datos
        </h2>
        <p>
          ALTABRUMA no vende ni renta tus datos personales. Únicamente compartimos la información estrictamente necesaria con proveedores tecnológicos y logísticos que operan bajo obligaciones de confidencialidad:
        </p>
        <ul class="list-disc pl-5 space-y-1.5">
          <li><strong class="text-on-surface">Pasarelas de pago (Stripe):</strong> procesamiento seguro de pagos con tarjeta y transferencias SPEI.</li>
          <li><strong class="text-on-surface">Empresas de mensajería y paquetería:</strong> entrega física de tus pedidos.</li>
          <li><strong class="text-on-surface">Infraestructura de correo y nube:</strong> envío de correos transaccionales (Brevo) y alojamiento seguro.</li>
          <li><strong class="text-on-surface">Autoridades competentes:</strong> únicamente cuando exista obligación legal vigente en México.</li>
        </ul>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          5. Derechos ARCO y revocación de consentimiento
        </h2>
        <p>
          Tienes derecho a <strong class="text-on-surface">Acceder, Rectificar, Cancelar u Oponerte (ARCO)</strong> al tratamiento de tus datos personales, así como revocar el consentimiento otorgado.
        </p>
        <p>
          Para ejercerlos, envía un correo a
          <a href="mailto:hola@altabrumacafe.com" class="text-primary hover:underline">hola@altabrumacafe.com</a>
          indicando tu nombre completo, el correo registrado en tu cuenta y el derecho que deseas ejercer. Atenderemos tu solicitud dentro de los plazos establecidos por la LFPDPPP.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          6. Medidas de seguridad
        </h2>
        <p>
          ALTABRUMA implementa medidas de seguridad administrativas, técnicas y físicas razonables y acordes a estándares de la industria para proteger tus datos personales contra daño, pérdida, alteración, destrucción o uso, acceso o tratamiento no autorizado, entre las que se incluyen:
        </p>
        <ul class="list-disc pl-5 space-y-1.5">
          <li>Cifrado de la conexión mediante <strong class="text-on-surface">HTTPS/TLS</strong> en todo el sitio.</li>
          <li>Tokenización y procesamiento de pagos con tarjeta directamente por <strong class="text-on-surface">Stripe</strong> bajo el estándar <strong class="text-on-surface">PCI-DSS</strong>; ALTABRUMA nunca almacena el número completo de tu tarjeta.</li>
          <li>Resguardo de contraseñas mediante algoritmos de cifrado irreversible (hashing); ningún colaborador de ALTABRUMA tiene acceso a tu contraseña en texto plano.</li>
          <li>Controles de acceso restringido a los sistemas que contienen datos personales, limitados al personal que los requiere para cumplir las finalidades descritas en este aviso.</li>
        </ul>
        <p>
          No obstante lo anterior, <strong class="text-on-surface">ningún sistema de transmisión o almacenamiento electrónico es absolutamente infalible</strong>, por lo que no podemos garantizar una seguridad perfecta. Si llegara a presentarse una vulneración de seguridad que afecte de forma significativa tus derechos patrimoniales o morales, te lo notificaremos sin demora injustificada y conforme a lo previsto por la LFPDPPP, e implementaremos las medidas razonables a nuestro alcance para mitigar el impacto. ALTABRUMA no será responsable por incidentes de seguridad originados en sistemas de terceros (pasarelas de pago, paqueterías, proveedores de nube o correo) que operan bajo sus propias políticas y certificaciones, ni por el acceso no autorizado derivado del mal uso, extravío o divulgación de tus propias credenciales de acceso.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          7. Cookies y tecnologías similares
        </h2>
        <p>
          Utilizamos cookies técnicas y almacenamiento local estrictamente necesarios para mantener tu sesión iniciada, conservar tu bolsa de compras (incluso como invitado) y proteger la seguridad de tus solicitudes.
        </p>
      </section>

      <section class="theme-card p-6 sm:p-8 space-y-3">
        <h2 class="font-headline-md text-xl text-on-surface font-normal">
          8. Cambios al aviso de privacidad
        </h2>
        <p>
          Cualquier actualización a este aviso será publicada en esta misma página (<strong class="text-on-surface">altabrumacafe.com/privacidad</strong>) con la fecha de última modificación correspondiente.
        </p>
      </section>
    </article>

    <!-- Navegación cruzada -->
    <div class="pt-6 border-t border-outline-variant/20 flex flex-wrap items-center justify-between gap-4">
      <NuxtLink to="/terminos" class="theme-btn-secondary px-5 py-2.5 text-xs">
        <span>Ver Términos y Condiciones</span>
        <span class="material-symbols-outlined text-base">arrow_forward</span>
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
  title: 'Aviso de Privacidad · ALTABRUMA Café de Estricta Altura',
  meta: [
    { name: 'description', content: 'Aviso de Privacidad Integral de ALTABRUMA conforme a la LFPDPPP de México.' },
  ],
})
</script>
