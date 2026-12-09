<template>
  <div class="max-w-4xl mx-auto px-6 py-16 text-center text-xs text-silver-muted">
    Redirigiendo a tus pedidos...
  </div>
</template>

<script setup lang="ts">
onMounted(async () => {
  await navigateTo('/mi-cuenta?tab=pedidos', { replace: true })
})
</script>
