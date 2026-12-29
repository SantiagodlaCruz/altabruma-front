<template>
  <div class="min-h-[40vh] flex items-center justify-center text-xs text-silver-muted">
    Redirigiendo...
  </div>
</template>

<script setup lang="ts">
definePageMeta({
  layout: 'auth',
})

await navigateTo('/olvide-contrasena', { replace: true })
</script>
