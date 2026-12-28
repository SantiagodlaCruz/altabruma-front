<template>
  <div ref="containerRef" class="w-full space-y-1.5">
    <label
      v-if="label"
      :for="selectId"
      class="block font-label-caps text-[10px] uppercase tracking-[0.14em] text-outline"
    >
      {{ label }}
      <span v-if="required" class="text-primary ml-0.5">*</span>
    </label>

    <!-- Trigger -->
    <button
      :id="selectId"
      ref="triggerRef"
      type="button"
      :disabled="disabled"
      role="combobox"
      :aria-expanded="isOpen"
      aria-haspopup="listbox"
      class="w-full flex items-center justify-between gap-2 rounded-lg bg-surface-container-lowest border text-left transition-colors duration-200 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
      :class="[
        size === 'sm' ? 'pl-3 pr-2.5 py-2 text-xs' : 'pl-3.5 pr-3 py-2.5 text-sm',
        isOpen
          ? 'border-primary ring-1 ring-primary/50 text-on-surface'
          : 'border-outline-variant/35 hover:border-outline-variant/70 text-on-surface',
        numeric ? 'font-numeric' : '',
      ]"
      @click="toggle"
      @keydown.down.prevent="openAndFocus"
      @keydown.enter.prevent="toggle"
      @keydown.space.prevent="toggle"
    >
      <span
        class="truncate flex-1"
        :class="selectedOption ? 'text-on-surface' : 'text-outline-variant'"
      >
        {{ selectedOption ? selectedOption.label : placeholder || 'Seleccionar...' }}
      </span>
      <span
        class="material-symbols-outlined text-[18px] text-silver-muted transition-transform duration-200 shrink-0"
        :class="isOpen ? 'rotate-180 text-primary' : ''"
        aria-hidden="true"
      >
        expand_more
      </span>
    </button>

    <!-- Hidden native input for basic HTML required validation -->
    <input
      v-if="required"
      type="text"
      :value="modelValue ?? ''"
      required
      tabindex="-1"
      aria-hidden="true"
      class="sr-only"
    />

    <!-- Dropdown flotante con búsqueda -->
    <Teleport to="body">
      <Transition
        enter-active-class="transition duration-150 ease-out"
        enter-from-class="opacity-0 scale-95"
        enter-to-class="opacity-100 scale-100"
        leave-active-class="transition duration-100 ease-in"
        leave-from-class="opacity-100 scale-100"
        leave-to-class="opacity-0 scale-95"
      >
        <div
          v-if="isOpen"
          ref="dropdownRef"
          :style="dropdownStyle"
          class="fixed z-[70] rounded-xl bg-surface-container-low border border-outline-variant/45 shadow-2xl shadow-black/80 overflow-hidden flex flex-col"
          role="listbox"
        >
          <!-- Input de búsqueda -->
          <div
            v-if="searchable"
            class="p-2 border-b border-outline-variant/20 bg-surface-container-lowest/80 shrink-0"
          >
            <div class="relative flex items-center">
              <span
                class="material-symbols-outlined text-[16px] text-outline absolute left-2.5 pointer-events-none"
                aria-hidden="true"
              >
                search
              </span>
              <input
                ref="searchInputRef"
                v-model="searchQuery"
                type="text"
                :placeholder="searchPlaceholder"
                autocomplete="off"
                class="w-full rounded-md bg-surface-container-low border border-outline-variant/35 pl-8 pr-8 py-1.5 text-xs text-on-surface placeholder:text-outline-variant focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary/40"
                @keydown.down.prevent="moveHighlight(1)"
                @keydown.up.prevent="moveHighlight(-1)"
                @keydown.enter.prevent="selectHighlighted"
                @keydown.esc.prevent.stop="close"
              />
              <button
                v-if="searchQuery"
                type="button"
                class="absolute right-2 text-outline hover:text-on-surface"
                aria-label="Limpiar búsqueda"
                @click="clearSearch"
              >
                <span class="material-symbols-outlined text-[15px]">close</span>
              </button>
            </div>
          </div>

          <!-- Lista filtrada de opciones -->
          <div class="max-h-60 overflow-y-auto py-1">
            <div
              v-if="filteredOptions.length === 0"
              class="px-3.5 py-5 text-center text-xs text-silver-muted"
            >
              Sin coincidencias para "<span class="text-on-surface">{{ searchQuery }}</span>"
            </div>

            <template v-for="(item, idx) in displayItems" :key="item.key">
              <div
                v-if="item.kind === 'group'"
                class="px-3 pt-2.5 pb-1 font-label-caps text-[9.5px] uppercase tracking-[0.16em] text-outline select-none"
              >
                {{ item.label }}
              </div>
              <button
                v-else
                type="button"
                role="option"
                :aria-selected="isSelected(item.option.value)"
                :disabled="item.option.disabled"
                class="w-full flex items-center justify-between gap-2 px-3 py-2 text-left text-xs transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
                :class="[
                  numeric ? 'font-numeric' : '',
                  isSelected(item.option.value)
                    ? 'bg-primary/15 text-primary font-medium'
                    : item.flatIndex === highlightedIndex
                      ? 'bg-surface-container-high text-on-surface'
                      : 'text-silver hover:bg-surface-container-high/70 hover:text-on-surface',
                ]"
                @mouseenter="highlightedIndex = item.flatIndex"
                @click="selectOption(item.option)"
              >
                <span class="truncate">{{ item.option.label }}</span>
                <span
                  v-if="isSelected(item.option.value)"
                  class="material-symbols-outlined text-[16px] text-primary shrink-0"
                  aria-hidden="true"
                >
                  check
                </span>
              </button>
            </template>
          </div>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
export interface SelectOption {
  value: string | number
  label: string
  disabled?: boolean
  group?: string
}

const props = withDefaults(
  defineProps<{
    modelValue: string | number | null
    label?: string
    size?: 'sm' | 'md'
    disabled?: boolean
    required?: boolean
    placeholder?: string
    options?: SelectOption[]
    numeric?: boolean
    searchable?: boolean
    searchPlaceholder?: string
    id?: string
  }>(),
  {
    size: 'md',
    disabled: false,
    required: false,
    numeric: false,
    searchable: true,
    searchPlaceholder: 'Buscar opción...',
    options: () => [],
  }
)

const emit = defineEmits<{
  'update:modelValue': [value: string | number]
  change: [value: string | number]
}>()

const generatedId = useId()
const selectId = computed(() => props.id || `select-${generatedId}`)

const containerRef = ref<HTMLElement | null>(null)
const triggerRef = ref<HTMLElement | null>(null)
const dropdownRef = ref<HTMLElement | null>(null)
const searchInputRef = ref<HTMLInputElement | null>(null)

const isOpen = ref(false)
const searchQuery = ref('')
const highlightedIndex = ref(0)
const dropdownStyle = ref<Record<string, string>>({})

function normalizeText(str: string): string {
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
}

function isSelected(val: string | number): boolean {
  if (props.modelValue === null || props.modelValue === undefined) return false
  return String(val) === String(props.modelValue)
}

const selectedOption = computed(() =>
  props.options.find((opt) => isSelected(opt.value)) || null
)

const filteredOptions = computed(() => {
  const q = normalizeText(searchQuery.value)
  if (!q) return props.options
  return props.options.filter((opt) => {
    const labelMatch = normalizeText(opt.label).includes(q)
    const groupMatch = opt.group ? normalizeText(opt.group).includes(q) : false
    return labelMatch || groupMatch
  })
})

type DisplayItem =
  | { kind: 'group'; key: string; label: string }
  | { kind: 'option'; key: string; option: SelectOption; flatIndex: number }

const displayItems = computed<DisplayItem[]>(() => {
  const items: DisplayItem[] = []
  let lastGroup: string | undefined = undefined
  filteredOptions.value.forEach((option, flatIndex) => {
    if (option.group && option.group !== lastGroup) {
      items.push({ kind: 'group', key: `grp-${option.group}-${flatIndex}`, label: option.group })
      lastGroup = option.group
    }
    items.push({ kind: 'option', key: `opt-${String(option.value)}-${flatIndex}`, option, flatIndex })
  })
  return items
})

function updatePosition() {
  if (!triggerRef.value) return
  const rect = triggerRef.value.getBoundingClientRect()
  const estimatedHeight = Math.min(310, Math.max(120, filteredOptions.value.length * 34 + 60))
  const spaceBelow = window.innerHeight - rect.bottom
  const openUpward = spaceBelow < estimatedHeight && rect.top > spaceBelow

  dropdownStyle.value = {
    left: `${Math.max(8, Math.min(rect.left, window.innerWidth - Math.max(rect.width, 200) - 8))}px`,
    width: `${Math.max(rect.width, 200)}px`,
    top: openUpward ? 'auto' : `${rect.bottom + 6}px`,
    bottom: openUpward ? `${window.innerHeight - rect.top + 6}px` : 'auto',
  }
}

async function open() {
  if (props.disabled || isOpen.value) return
  searchQuery.value = ''
  isOpen.value = true
  const currentIdx = filteredOptions.value.findIndex((o) => isSelected(o.value))
  highlightedIndex.value = currentIdx >= 0 ? currentIdx : 0
  await nextTick()
  updatePosition()
  if (props.searchable) {
    searchInputRef.value?.focus()
  }
}

function close() {
  isOpen.value = false
  searchQuery.value = ''
}

function toggle() {
  if (isOpen.value) {
    close()
  } else {
    open()
  }
}

function openAndFocus() {
  if (!isOpen.value) {
    open()
  }
}

function clearSearch() {
  searchQuery.value = ''
  highlightedIndex.value = 0
  searchInputRef.value?.focus()
}

function moveHighlight(delta: number) {
  const len = filteredOptions.value.length
  if (len === 0) return
  let next = highlightedIndex.value + delta
  if (next < 0) next = len - 1
  if (next >= len) next = 0
  highlightedIndex.value = next
}

function selectHighlighted() {
  const opt = filteredOptions.value[highlightedIndex.value]
  if (opt && !opt.disabled) {
    selectOption(opt)
  }
}

function selectOption(opt: SelectOption) {
  if (opt.disabled) return
  emit('update:modelValue', opt.value)
  emit('change', opt.value)
  close()
  triggerRef.value?.focus()
}

function handleDocumentClick(event: MouseEvent) {
  if (!isOpen.value) return
  const target = event.target as Node
  if (containerRef.value?.contains(target) || dropdownRef.value?.contains(target)) {
    return
  }
  close()
}

function handleEscape(event: KeyboardEvent) {
  if (event.key === 'Escape' && isOpen.value) {
    event.stopPropagation()
    event.preventDefault()
    close()
    triggerRef.value?.focus()
  }
}

function handleScrollOrResize() {
  if (isOpen.value) {
    updatePosition()
  }
}

watch(searchQuery, () => {
  highlightedIndex.value = 0
  nextTick(updatePosition)
})

onMounted(() => {
  document.addEventListener('mousedown', handleDocumentClick)
  document.addEventListener('keydown', handleEscape, true)
  window.addEventListener('resize', handleScrollOrResize)
  window.addEventListener('scroll', handleScrollOrResize, true)
})

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleDocumentClick)
  document.removeEventListener('keydown', handleEscape, true)
  window.removeEventListener('resize', handleScrollOrResize)
  window.removeEventListener('scroll', handleScrollOrResize, true)
})
</script>
