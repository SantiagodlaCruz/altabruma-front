<template>
  <div class="space-y-1.5 w-full">
    <!-- Label -->
    <label
      v-if="label"
      :for="inputId"
      class="block text-[11px] uppercase tracking-wideLabel text-silver font-medium"
    >
      {{ label }}
      <span v-if="required" class="text-gold ml-0.5">*</span>
    </label>

    <!-- Input Wrapper -->
    <div class="relative rounded-lg shadow-sm">
      <!-- Left Icon Slot -->
      <div
        v-if="$slots.icon"
        class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted"
      >
        <slot name="icon" />
      </div>

      <!-- Native Input -->
      <input
        :id="inputId"
        :name="name"
        :type="actualType"
        :value="value"
        :placeholder="placeholder"
        :autocomplete="autocomplete"
        :disabled="disabled"
        @input="handleChange"
        @blur="handleBlur"
        class="block w-full rounded-lg bg-charcoal text-offwhite placeholder-muted/60 text-sm transition-all duration-200 border"
        :class="[
          $slots.icon ? 'pl-10' : 'pl-3.5',
          showPasswordToggle ? 'pr-11' : 'pr-3.5',
          'py-3',
          errorMessage
            ? 'border-error/80 focus:border-error focus:ring-1 focus:ring-error/40'
            : 'border-borderDark hover:border-borderLight focus:border-gold focus:ring-1 focus:ring-gold/40',
          disabled ? 'opacity-50 cursor-not-allowed bg-charcoal/50' : '',
        ]"
      />

      <!-- Password Visibility Toggle Button -->
      <button
        v-if="showPasswordToggle"
        type="button"
        @click="isPasswordVisible = !isPasswordVisible"
        class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted hover:text-gold transition-colors focus:outline-none"
        tabindex="-1"
        :aria-label="isPasswordVisible ? 'Ocultar contraseña' : 'Ver contraseña'"
      >
        <EyeOff v-if="isPasswordVisible" class="w-4 h-4" />
        <Eye v-else class="w-4 h-4" />
      </button>
    </div>

    <!-- Error Message -->
    <Transition
      enter-active-class="transition duration-150 ease-out"
      enter-from-class="transform -translate-y-1 opacity-0"
      enter-to-class="transform translate-y-0 opacity-100"
      leave-active-class="transition duration-100 ease-in"
      leave-from-class="transform translate-y-0 opacity-100"
      leave-to-class="transform -translate-y-1 opacity-0"
    >
      <p
        v-if="errorMessage"
        class="text-[11px] text-error flex items-center gap-1.5 pt-0.5 tracking-wide"
      >
        <span class="w-1 h-1 rounded-full bg-error inline-block"></span>
        <span>{{ errorMessage }}</span>
      </p>
    </Transition>
  </div>
</template>

<script setup lang="ts">
import { useField } from 'vee-validate'
import { Eye, EyeOff } from 'lucide-vue-next'

const props = withDefaults(
  defineProps<{
    name: string
    label?: string
    type?: string
    placeholder?: string
    autocomplete?: string
    disabled?: boolean
    required?: boolean
    showPasswordToggle?: boolean
  }>(),
  {
    type: 'text',
    placeholder: '',
    disabled: false,
    required: false,
    showPasswordToggle: false,
  }
)

const inputId = computed(() => `field-${props.name}`)
const isPasswordVisible = ref(false)

const actualType = computed(() => {
  if (props.showPasswordToggle) {
    return isPasswordVisible.value ? 'text' : 'password'
  }
  return props.type
})

// Vee-Validate field binding
const { value, errorMessage, handleBlur, handleChange } = useField(
  toRef(props, 'name'),
  undefined,
  {
    validateOnValueUpdate: false,
  }
)
</script>

