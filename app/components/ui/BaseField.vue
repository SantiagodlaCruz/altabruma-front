<template>
  <BaseNumberInput
    v-if="type === 'number' && stepper"
    :id="fieldId"
    :model-value="modelValue"
    :label="label"
    :size="size"
    :step="step"
    :button-step="buttonStep"
    :min="min"
    :max="max"
    :placeholder="placeholder"
    :required="required"
    :disabled="disabled"
    @update:model-value="emit('update:modelValue', $event)"
  />

  <div v-else class="w-full space-y-1.5">
    <label
      v-if="label"
      :for="fieldId"
      class="block font-label-caps text-[10px] uppercase tracking-[0.14em] text-outline"
    >
      {{ label }}
      <span v-if="required" class="text-primary ml-0.5">*</span>
    </label>

    <textarea
      v-if="type === 'textarea'"
      :id="fieldId"
      :value="modelValue ?? ''"
      :rows="rows"
      :placeholder="placeholder"
      :disabled="disabled"
      :required="required"
      class="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/35 text-on-surface placeholder:text-outline-variant transition-colors duration-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 hover:border-outline-variant/70 disabled:opacity-50 disabled:cursor-not-allowed resize-y"
      :class="size === 'sm' ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-sm'"
      @input="onInput"
    />

    <input
      v-else
      :id="fieldId"
      :type="type"
      :value="modelValue ?? ''"
      :placeholder="placeholder"
      :step="step"
      :min="min"
      :max="max"
      :disabled="disabled"
      :required="required"
      class="w-full rounded-lg bg-surface-container-lowest border border-outline-variant/35 text-on-surface placeholder:text-outline-variant transition-colors duration-200 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/50 hover:border-outline-variant/70 disabled:opacity-50 disabled:cursor-not-allowed"
      :class="[
        size === 'sm' ? 'px-3 py-2 text-xs' : 'px-3.5 py-2.5 text-sm',
        isNumeric ? 'font-numeric' : '',
        align === 'right' ? 'text-right' : align === 'center' ? 'text-center' : '',
      ]"
      @input="onInput"
    />
  </div>
</template>

<script setup lang="ts">
import BaseNumberInput from '~/components/ui/BaseNumberInput.vue'

const props = withDefaults(
  defineProps<{
    modelValue: string | number | null
    label?: string
    type?: string
    placeholder?: string
    size?: 'sm' | 'md'
    step?: string | number
    buttonStep?: number
    min?: string | number
    max?: string | number
    rows?: number
    required?: boolean
    disabled?: boolean
    numeric?: boolean
    stepper?: boolean
    align?: 'left' | 'center' | 'right'
    id?: string
  }>(),
  {
    type: 'text',
    placeholder: '',
    size: 'md',
    rows: 2,
    required: false,
    disabled: false,
    numeric: false,
    stepper: true,
    align: 'left',
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
}>()

const generatedId = useId()
const fieldId = computed(() => props.id || `field-${generatedId}`)
const isNumeric = computed(() => props.numeric || props.type === 'number' || props.type === 'date')

function onInput(event: Event) {
  const raw = (event.target as HTMLInputElement | HTMLTextAreaElement).value
  if (props.type === 'number') {
    emit('update:modelValue', raw === '' ? '' : Number(raw))
    return
  }
  emit('update:modelValue', raw)
}
</script>
