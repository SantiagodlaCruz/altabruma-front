<template>
  <button
    :type="type"
    :disabled="disabled || loading"
    class="relative inline-flex items-center justify-center font-montserrat uppercase text-xs transition-all duration-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-gold/40 disabled:opacity-50 disabled:cursor-not-allowed select-none"
    :class="[
      variantClasses,
      sizeClasses,
      block ? 'w-full' : '',
    ]"
  >
    <!-- Spinner while loading -->
    <Loader2
      v-if="loading"
      class="w-4 h-4 mr-2 animate-spin text-current"
    />

    <!-- Button content -->
    <span :class="loading ? 'opacity-80' : ''">
      <slot />
    </span>
  </button>
</template>

<script setup lang="ts">
import { Loader2 } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    type?: 'button' | 'submit' | 'reset'
    variant?: 'primary' | 'secondary' | 'outline' | 'ghost'
    size?: 'sm' | 'md' | 'lg'
    loading?: boolean
    disabled?: boolean
    block?: boolean
  }>(),
  {
    type: 'button',
    variant: 'primary',
    size: 'md',
    loading: false,
    disabled: false,
    block: false,
  }
)

const variantClasses = computed(() => {
  switch (props.variant) {
    case 'secondary':
      return 'bg-charcoal hover:bg-charcoalLight text-silver border border-borderDark hover:border-gold/40 tracking-wider'
    case 'outline':
      return 'border border-gold/40 text-gold hover:bg-gold hover:text-obsidian tracking-wider font-medium'
    case 'ghost':
      return 'text-muted hover:text-silver hover:bg-charcoal/50 tracking-wider'
    case 'primary':
    default:
      return 'bg-gold hover:bg-goldHover text-obsidian font-semibold tracking-widest shadow-lg shadow-gold/10'
  }
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'px-3.5 py-2 text-[11px]'
    case 'lg':
      return 'px-7 py-4 text-sm'
    case 'md':
    default:
      return 'px-5 py-3.5 text-xs'
  }
})
</script>

