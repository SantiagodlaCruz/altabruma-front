const COMPRESSIBLE_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])
const SMALL_WEBP_THRESHOLD_BYTES = 300 * 1024

function resolveCompressionProfile(endpoint: string): { maxDim: number; quality: number } {
  if (endpoint.includes('/avatar')) {
    return { maxDim: 512, quality: 0.82 }
  }
  if (endpoint.includes('payment-receipt') || endpoint.includes('/label')) {
    return { maxDim: 1600, quality: 0.85 }
  }

  return { maxDim: 1600, quality: 0.82 }
}

function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('No se pudo decodificar la imagen en el navegador.'))
    img.src = src
  })
}

function canvasToWebpBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/webp', quality)
  })
}

async function prepareFileForUpload(file: File, endpoint: string): Promise<File> {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return file
  }

  if (!COMPRESSIBLE_MIME_TYPES.has(file.type)) {
    return file
  }

  let objectUrl: string | null = null

  try {
    objectUrl = URL.createObjectURL(file)
    const img = await loadImageElement(objectUrl)
    const width = img.naturalWidth || img.width
    const height = img.naturalHeight || img.height

    if (width <= 0 || height <= 0) {
      return file
    }

    const { maxDim, quality } = resolveCompressionProfile(endpoint)
    const largestSide = Math.max(width, height)
    const needsResize = largestSide > maxDim

    if (file.type === 'image/webp' && !needsResize && file.size <= SMALL_WEBP_THRESHOLD_BYTES) {
      return file
    }

    const ratio = needsResize ? maxDim / largestSide : 1
    const targetWidth = Math.max(1, Math.round(width * ratio))
    const targetHeight = Math.max(1, Math.round(height * ratio))

    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = targetHeight

    const ctx = canvas.getContext('2d')
    if (!ctx) {
      return file
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight)
    const blob = await canvasToWebpBlob(canvas, quality)

    if (!blob || blob.type !== 'image/webp') {
      return file
    }

    if (!needsResize && blob.size >= file.size) {
      return file
    }

    const baseName = file.name.replace(/\.[^.]+$/, '') || 'imagen'

    return new File([blob], `${baseName}.webp`, {
      type: 'image/webp',
      lastModified: Date.now(),
    })
  } catch {
    return file
  } finally {
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl)
    }
  }
}

export function useFileUpload() {
  const api = useApi()
  const isUploading = ref(false)
  const error = ref<string | null>(null)

  async function upload<T = any>(
    endpoint: string,
    file: File,
    fieldName = 'photo',
    extraFields?: Record<string, string | number | boolean>
  ): Promise<T> {
    error.value = null
    isUploading.value = true

    try {
      const prepared = await prepareFileForUpload(file, endpoint)
      const formData = new FormData()
      formData.append(fieldName, prepared)

      if (extraFields) {
        for (const [key, value] of Object.entries(extraFields)) {
          formData.append(key, String(value))
        }
      }

      return await api.post<T>(endpoint, formData)
    } catch (err: any) {
      error.value =
        err?.data?.errors?.[fieldName]?.[0] || err?.data?.message || 'No se pudo subir el archivo.'
      throw err
    } finally {
      isUploading.value = false
    }
  }

  return {
    isUploading,
    error,
    upload,
  }
}
