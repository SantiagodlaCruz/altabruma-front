<template>
  <div
    v-if="isOpen"
    class="rounded-lg p-3.5 border transition-all duration-200 text-xs flex items-start gap-3"
    :class="variantClasses"
  >
    <!-- Icon -->
    <component :is="iconComponent" class="w-4 h-4 shrink-0 mt-0.5" />

    <!-- Content -->
    <div class="flex-1 space-y-0.5">
      <h4 v-if="title" class="font-medium tracking-wide">
        {{ title }}
      </h4>
      <p v-if="message" class="opacity-90 leading-relaxed">
        {{ message }}
      </p>
      <slot />
    </div>

    <!-- Dismiss Button -->
    <button
      v-if="dismissible"
      type="button"
      @click="isOpen = false"
      class="text-current opacity-70 hover:opacity-100 transition-opacity p-0.5 focus:outline-none"
      aria-label="Cerrar notificación"
    >
      <X class="w-3.5 h-3.5" />
    </button>
  </div>
</template>

<script setup lang="ts">
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    type?: 'error' | 'warning' | 'success' | 'info'
    title?: string
    message?: string
    dismissible?: boolean
  }>(),
  {
    type: 'error',
    dismissible: false,
  }
)

const isOpen = ref(true)

const variantClasses = computed(() => {
  switch (props.type) {
    case 'success':
      return 'bg-success/10 border-success/30 text-success'
    case 'warning':
      return 'bg-gold/10 border-gold/30 text-gold'
    case 'info':
      return 'bg-charcoal border-borderDark text-silver'
    case 'error':
    default:
      return 'bg-error/10 border-error/30 text-error'
  }
})

const iconComponent = computed(() => {
  switch (props.type) {
    case 'success':
      return CheckCircle2
    case 'warning':
      return AlertTriangle
    case 'info':
      return Info
    case 'error':
    default:
      return AlertCircle
  }
})
</script>

