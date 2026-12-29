<template>
  <div class="space-y-3">
    <div class="flex flex-wrap items-center gap-3">
      <label
        v-if="!hasReachedLimit"
        class="theme-btn-secondary px-4 py-2 text-xs cursor-pointer"
        :class="isUploading ? 'opacity-60 pointer-events-none' : ''"
      >
        <span class="material-symbols-outlined text-base">
          {{ isUploading ? 'hourglass_empty' : 'add_photo_alternate' }}
        </span>
        <span>{{ isUploading ? 'Subiendo...' : label }}</span>
        <input
          ref="inputRef"
          type="file"
          :accept="accept"
          class="sr-only"
          @change="onFileSelected"
        />
      </label>
      <span
        v-else
        class="text-[11px] font-medium text-amber-300"
      >
        Máximo {{ maxItems }} archivo(s) alcanzado
      </span>
      <p v-if="hint" class="text-[11px] text-silver-muted">{{ hint }}</p>
    </div>

    <p v-if="error" class="text-[11px] text-error">{{ error }}</p>

    <div v-if="items.length" class="grid grid-cols-2 sm:grid-cols-4 gap-3">
      <div
        v-for="item in items"
        :key="item.id"
        class="relative group rounded-lg overflow-hidden border border-outline-variant/25 aspect-square bg-surface-container-lowest"
      >
        <a
          v-if="item.url"
          :href="item.url"
          target="_blank"
          rel="noopener noreferrer"
          class="block w-full h-full focus:outline-none"
          :title="item.original_filename || 'Ver archivo'"
        >
          <img
            v-if="isImage(item)"
            :src="item.url"
            :alt="item.original_filename || ''"
            class="w-full h-full object-cover transition-transform duration-200 group-hover:scale-105"
          />
          <div v-else class="w-full h-full flex flex-col items-center justify-center gap-1 text-silver-muted px-2 text-center">
            <span class="material-symbols-outlined text-2xl text-primary">description</span>
            <span class="text-[9px] truncate w-full">{{ item.original_filename || 'Archivo' }}</span>
          </div>
        </a>
        <template v-else>
          <img
            v-if="isImage(item)"
            :src="item.url"
            :alt="item.original_filename || ''"
            class="w-full h-full object-cover"
          />
          <div v-else class="w-full h-full flex flex-col items-center justify-center gap-1 text-silver-muted px-2 text-center">
            <span class="material-symbols-outlined text-2xl">description</span>
            <span class="text-[9px] truncate w-full">{{ item.original_filename || 'Archivo' }}</span>
          </div>
        </template>

        <button
          v-if="deleteEndpoint"
          type="button"
          :disabled="deletingId === item.id"
          class="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-black/70 hover:bg-error text-white flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity disabled:opacity-50"
          :aria-label="`Eliminar ${item.original_filename || 'archivo'}`"
          @click="handleDelete(item.id)"
        >
          <span class="material-symbols-outlined text-sm">close</span>
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useFileUpload } from '~/composables/useFileUpload'

interface AttachmentItem {
  id: number | string
  url?: string
  original_filename?: string | null
  mime_type?: string | null
}

const props = withDefaults(
  defineProps<{
    endpoint: string
    deleteEndpoint?: (id: number | string) => string
    responseKey?: string
    fieldName?: string
    accept?: string
    label?: string
    hint?: string
    maxItems?: number
    modelValue?: AttachmentItem[]
  }>(),
  {
    deleteEndpoint: undefined,
    responseKey: 'photo',
    fieldName: 'photo',
    accept: 'image/*',
    label: 'Agregar foto',
    hint: '',
    maxItems: undefined,
    modelValue: () => [],
  }
)

const emit = defineEmits<{
  uploaded: [attachment: AttachmentItem]
  deleted: [id: number | string]
  'update:modelValue': [items: AttachmentItem[]]
}>()

const api = useApi()
const { isUploading, error, upload } = useFileUpload()
const inputRef = ref<HTMLInputElement | null>(null)
const deletingId = ref<number | string | null>(null)

const items = computed(() => props.modelValue ?? [])
const hasReachedLimit = computed(() =>
  typeof props.maxItems === 'number' && items.value.length >= props.maxItems
)

function isImage(item: AttachmentItem): boolean {
  if (item.mime_type) return item.mime_type.startsWith('image/')
  if (!item.original_filename) return true
  return /\.(jpe?g|png|webp|avif|gif)$/i.test(item.original_filename)
}

async function onFileSelected(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file || hasReachedLimit.value) return

  try {
    const res = await upload<Record<string, any>>(props.endpoint, file, props.fieldName)
    const attachment = (res[props.responseKey] ?? res) as AttachmentItem
    emit('uploaded', attachment)
    emit('update:modelValue', [...items.value, attachment])
  } catch {
    // El error ya quedó expuesto en el estado `error` del composable.
  } finally {
    if (inputRef.value) inputRef.value.value = ''
  }
}

async function handleDelete(id: number | string) {
  if (!props.deleteEndpoint) return

  deletingId.value = id
  try {
    await api.delete(props.deleteEndpoint(id))
    emit('deleted', id)
    emit(
      'update:modelValue',
      items.value.filter((item) => item.id !== id)
    )
  } finally {
    deletingId.value = null
  }
}
</script>
