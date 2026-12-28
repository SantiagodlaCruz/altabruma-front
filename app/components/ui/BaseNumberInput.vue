<template>
  <div class="w-full space-y-1.5">
    <label
      v-if="label"
      :for="inputId"
      class="block font-label-caps text-[10px] uppercase tracking-[0.14em] text-outline"
    >
      {{ label }}
      <span v-if="required" class="text-primary ml-0.5">*</span>
    </label>

    <div
      class="w-full flex items-stretch rounded-lg bg-surface-container-lowest border border-outline-variant/35 hover:border-outline-variant/70 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/50 transition-colors duration-200 overflow-hidden"
      :class="disabled ? 'opacity-50 pointer-events-none' : ''"
    >
      <!-- Botón Menos (−) -->
      <button
        type="button"
        tabindex="-1"
        :disabled="disabled || isAtMin"
        class="shrink-0 inline-flex items-center justify-center border-r border-outline-variant/25 text-silver-muted hover:text-primary hover:bg-surface-container-high/70 active:bg-primary/15 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-silver-muted"
        :class="buttonSizeClass"
        aria-label="Disminuir cantidad"
        @click="decrement"
      >
        <span class="material-symbols-outlined" :class="iconSizeClass">remove</span>
      </button>

      <!-- Input central editable -->
      <input
        :id="inputId"
        type="number"
        :value="modelValue ?? ''"
        :step="step"
        :min="min"
        :max="max"
        :placeholder="placeholder"
        :required="required"
        :disabled="disabled"
        class="w-full min-w-0 bg-transparent border-0 text-center font-numeric text-on-surface placeholder:text-outline-variant focus:outline-none focus:ring-0"
        :class="inputSizeClass"
        @input="onInput"
        @change="onNativeChange"
      />

      <!-- Botón Más (+) -->
      <button
        type="button"
        tabindex="-1"
        :disabled="disabled || isAtMax"
        class="shrink-0 inline-flex items-center justify-center border-l border-outline-variant/25 text-silver-muted hover:text-primary hover:bg-surface-container-high/70 active:bg-primary/15 transition-colors disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-silver-muted"
        :class="buttonSizeClass"
        aria-label="Aumentar cantidad"
        @click="increment"
      >
        <span class="material-symbols-outlined" :class="iconSizeClass">add</span>
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: string | number | null
    label?: string
    size?: 'xs' | 'sm' | 'md'
    step?: string | number
    buttonStep?: number
    min?: string | number
    max?: string | number
    placeholder?: string
    required?: boolean
    disabled?: boolean
    id?: string
  }>(),
  {
    size: 'md',
    step: 1,
    placeholder: '',
    required: false,
    disabled: false,
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: number | string]
  change: [value: number]
}>()

const generatedId = useId()
const inputId = computed(() => props.id || `num-${generatedId}`)

const effectiveButtonStep = computed(() => {
  if (props.buttonStep !== undefined && props.buttonStep > 0) {
    return props.buttonStep
  }
  const s = Number(props.step)
  if (!Number.isNaN(s) && s >= 1) return s
  return 1
})

const numericMin = computed(() => {
  if (props.min === undefined || props.min === null || props.min === '') return null
  const n = Number(props.min)
  return Number.isNaN(n) ? null : n
})

const numericMax = computed(() => {
  if (props.max === undefined || props.max === null || props.max === '') return null
  const n = Number(props.max)
  return Number.isNaN(n) ? null : n
})

const currentNumeric = computed(() => {
  if (props.modelValue === '' || props.modelValue === null || props.modelValue === undefined) {
    return 0
  }
  const n = Number(props.modelValue)
  return Number.isNaN(n) ? 0 : n
})

const isAtMin = computed(() => numericMin.value !== null && currentNumeric.value <= numericMin.value)
const isAtMax = computed(() => numericMax.value !== null && currentNumeric.value >= numericMax.value)

const buttonSizeClass = computed(() => {
  if (props.size === 'xs') return 'w-6'
  if (props.size === 'sm') return 'w-8'
  return 'w-10'
})

const inputSizeClass = computed(() => {
  if (props.size === 'xs') return 'px-1 py-1 text-[11px]'
  if (props.size === 'sm') return 'px-2 py-2 text-xs'
  return 'px-2.5 py-2.5 text-sm'
})

const iconSizeClass = computed(() => {
  if (props.size === 'xs') return 'text-[13px]'
  if (props.size === 'sm') return 'text-[15px]'
  return 'text-[17px]'
})

function roundSafe(val: number): number {
  return Math.round(val * 10000) / 10000
}

function applyDelta(delta: number) {
  let next = roundSafe(currentNumeric.value + delta)
  if (numericMin.value !== null && next < numericMin.value) next = numericMin.value
  if (numericMax.value !== null && next > numericMax.value) next = numericMax.value
  emit('update:modelValue', next)
  emit('change', next)
}

function increment() {
  applyDelta(effectiveButtonStep.value)
}

function decrement() {
  applyDelta(-effectiveButtonStep.value)
}

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  if (raw === '') {
    emit('update:modelValue', '')
    return
  }
  emit('update:modelValue', Number(raw))
}

function onNativeChange(event: Event) {
  const raw = (event.target as HTMLInputElement).value
  const parsed = raw === '' ? 0 : Number(raw)
  emit('change', Number.isNaN(parsed) ? 0 : parsed)
}
</script>
