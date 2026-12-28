<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="open"
        class="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6"
        role="dialog"
        aria-modal="true"
        :aria-label="title"
        @click.self="$emit('close')"
      >
        <div
          class="w-full max-h-[90vh] flex flex-col theme-card border-primary/35 overflow-hidden shadow-2xl shadow-black/80"
          :class="maxWidthClass"
        >
          <!-- Header fijo -->
          <div class="px-6 py-4 border-b border-outline-variant/20 flex items-center justify-between gap-4 shrink-0 bg-surface-container-low">
            <div class="space-y-0.5 min-w-0">
              <span
                v-if="eyebrow"
                class="font-label-caps text-[10px] uppercase tracking-[0.16em] text-primary block"
              >
                {{ eyebrow }}
              </span>
              <h3 class="font-headline-md text-xl text-on-surface truncate">
                {{ title }}
              </h3>
            </div>
            <button
              type="button"
              class="w-9 h-9 rounded-full inline-flex items-center justify-center text-outline hover:text-on-surface hover:bg-surface-container-high transition-colors shrink-0"
              aria-label="Cerrar ventana"
              @click="$emit('close')"
            >
              <span class="material-symbols-outlined text-xl">close</span>
            </button>
          </div>

          <!-- Cuerpo scrolleable -->
          <div class="p-6 overflow-y-auto flex-1 space-y-5">
            <slot />
          </div>

          <!-- Footer opcional -->
          <div
            v-if="$slots.footer"
            class="px-6 py-4 border-t border-outline-variant/20 bg-surface-container-lowest/50 flex items-center justify-end gap-3 shrink-0"
          >
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    eyebrow?: string
    maxWidth?: 'md' | 'lg' | 'xl' | '2xl'
  }>(),
  {
    maxWidth: 'lg',
  }
)

const emit = defineEmits<{
  close: []
}>()

const maxWidthClass = computed(() => {
  switch (props.maxWidth) {
    case 'md':
      return 'max-w-md'
    case 'lg':
      return 'max-w-xl'
    case 'xl':
      return 'max-w-2xl'
    case '2xl':
      return 'max-w-3xl'
    default:
      return 'max-w-xl'
  }
})

function handleKeydown(e: KeyboardEvent) {
  if (e.key === 'Escape' && props.open) {
    emit('close')
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})
</script>
