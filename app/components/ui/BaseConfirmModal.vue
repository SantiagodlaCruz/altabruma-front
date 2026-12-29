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
        v-if="state.isOpen"
        class="fixed inset-0 z-[100] flex items-center justify-center p-4"
        role="alertdialog"
        aria-modal="true"
        :aria-labelledby="titleId"
        :aria-describedby="descId"
      >
        <!-- Backdrop -->
        <div
          class="fixed inset-0 bg-black/70 backdrop-blur-xs"
          @click="resolve(false)"
        />

        <!-- Card -->
        <Transition
          appear
          enter-active-class="transition duration-200 ease-out"
          enter-from-class="opacity-0 scale-95 translate-y-2"
          enter-to-class="opacity-100 scale-100 translate-y-0"
          leave-active-class="transition duration-150 ease-in"
          leave-from-class="opacity-100 scale-100 translate-y-0"
          leave-to-class="opacity-0 scale-95 translate-y-2"
        >
          <div class="relative z-10 max-w-md w-full bg-surface border border-outline-variant/30 rounded-2xl shadow-2xl overflow-hidden">
            <!-- Acento superior -->
            <div class="absolute inset-x-10 top-0 h-px bg-gradient-to-r" :class="topAccentClass" />

            <!-- Cuerpo -->
            <div class="p-6 space-y-4">
              <div class="flex items-start gap-4">
                <div
                  class="w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border"
                  :class="iconWrapperClass"
                >
                  <span class="material-symbols-outlined text-2xl">
                    {{ iconName }}
                  </span>
                </div>

                <div class="min-w-0 flex-1 space-y-2">
                  <h2
                    :id="titleId"
                    class="font-jakarta text-base font-semibold tracking-tight text-on-surface"
                  >
                    {{ state.options.title }}
                  </h2>

                  <p :id="descId" class="text-sm text-silver leading-relaxed">
                    {{ state.options.message }}
                  </p>

                  <span
                    v-if="state.options.highlight"
                    class="inline-block font-numeric text-xs font-semibold px-2.5 py-1 rounded-md bg-surface-container-lowest border border-outline-variant/25 text-primary"
                  >
                    {{ state.options.highlight }}
                  </span>

                  <p
                    v-if="state.options.detail"
                    class="text-xs text-silver-muted leading-relaxed pt-0.5"
                  >
                    {{ state.options.detail }}
                  </p>
                </div>
              </div>
            </div>

            <!-- Footer -->
            <div class="px-6 py-4 bg-surface-container-lowest/70 border-t border-outline-variant/20 flex items-center justify-end gap-2.5">
              <button
                type="button"
                class="theme-btn-secondary px-4 py-2 text-xs"
                @click="resolve(false)"
              >
                {{ state.options.cancelText || 'Cancelar' }}
              </button>

              <button
                type="button"
                :class="confirmButtonClass"
                @click="resolve(true)"
              >
                {{ state.options.confirmText || 'Confirmar' }}
              </button>
            </div>
          </div>
        </Transition>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const { state, resolve } = useConfirm()

const titleId = useId()
const descId = useId()

const variant = computed(() => state.options.variant ?? 'danger')

const iconName = computed(() => {
  if (variant.value === 'warning') return 'warning'
  if (variant.value === 'primary') return 'help'
  return 'delete_forever'
})

const topAccentClass = computed(() => {
  if (variant.value === 'warning') return 'from-transparent via-amber-400/70 to-transparent'
  if (variant.value === 'primary') return 'from-transparent via-primary/80 to-transparent'
  return 'from-transparent via-error/70 to-transparent'
})

const iconWrapperClass = computed(() => {
  if (variant.value === 'warning') return 'bg-amber-500/15 border-amber-500/40 text-amber-300'
  if (variant.value === 'primary') return 'bg-primary/15 border-primary/35 text-primary'
  return 'bg-error-container/35 border-error/40 text-error'
})

const confirmButtonClass = computed(() => {
  if (variant.value === 'warning') {
    return 'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded font-label-caps text-[11px] uppercase tracking-wider font-semibold bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/45 transition-colors'
  }
  if (variant.value === 'primary') {
    return 'theme-btn-primary px-4 py-2 text-xs'
  }
  return 'inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded font-label-caps text-[11px] uppercase tracking-wider font-semibold bg-error-container/80 hover:bg-error-container text-error border border-error/50 transition-colors'
})

function onKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape' && state.isOpen) {
    resolve(false)
  }
}

watch(
  () => state.isOpen,
  (open) => {
    if (typeof window === 'undefined') return
    if (open) {
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
    }
  }
)

onBeforeUnmount(() => {
  if (typeof window !== 'undefined') {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>
