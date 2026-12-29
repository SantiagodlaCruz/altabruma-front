<template>
  <div class="w-full flex items-center justify-center">
    <LoginForm />
  </div>
</template>

<script setup lang="ts">
import LoginForm from '~/components/auth/LoginForm.vue'

definePageMeta({
  layout: 'auth',
  middleware: ['guest'],
})

useHead({
  title: 'Iniciar Sesión · ALTABRUMA Café de Estricta Altura',
})
</script>
