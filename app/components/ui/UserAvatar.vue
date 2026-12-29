<template>
  <div
    class="rounded-full flex items-center justify-center shrink-0 overflow-hidden select-none"
    :class="[
      sizeClasses,
      showImage
        ? 'border border-primary/40 bg-surface-container-highest'
        : 'bg-gradient-to-b from-brand-gold to-brand-gold-dark text-on-primary',
    ]"
  >
    <img
      v-if="showImage"
      :src="src!"
      :alt="name || 'Perfil'"
      referrerpolicy="no-referrer"
      class="w-full h-full object-cover"
      @error="hasImageError = true"
    />
    <span v-else>{{ initials }}</span>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    src?: string | null
    name?: string | null
    size?: 'sm' | 'md' | 'lg'
  }>(),
  {
    src: null,
    name: null,
    size: 'md',
  }
)

const hasImageError = ref(false)

watch(
  () => props.src,
  () => {
    hasImageError.value = false
  }
)

const showImage = computed(() => Boolean(props.src && !hasImageError.value))

const initials = computed(() => {
  const parts = (props.name?.trim() || 'AL').split(/\s+/).filter(Boolean)
  if (parts.length === 1) {
    return (parts[0] ?? 'AL').slice(0, 2).toUpperCase()
  }
  const first = parts[0]?.[0] ?? 'A'
  const second = parts[1]?.[0] ?? 'L'
  return `${first}${second}`.toUpperCase()
})

const sizeClasses = computed(() => {
  switch (props.size) {
    case 'sm':
      return 'w-7 h-7 text-[10px] font-label-caps font-bold shadow-sm'
    case 'lg':
      return 'w-16 h-16 text-xl font-headline-md font-semibold shadow-lg shadow-black/40'
    case 'md':
    default:
      return 'w-10 h-10 text-xs font-label-caps font-bold'
  }
})
</script>
