/**
 * Mapea respuestas de error HTTP de Laravel (especialmente 422, 401, 403 y fallos de red)
 * hacia los campos de Vee-Validate mediante `setErrors`, retornando un mensaje general opcional.
 */
export function applyLaravelErrors(
  err: any,
  setErrors: (errors: Record<string, string>) => void
): string | null {
  const status = err?.response?.status ?? err?.statusCode ?? err?.status

  if (status === 422 && err?.data?.errors) {
    const fieldErrors: Record<string, string> = {}

    for (const [rawField, messages] of Object.entries(err.data.errors)) {
      if (Array.isArray(messages) && messages.length > 0) {
        const field = rawField === 'coupon' ? 'code' : rawField
        fieldErrors[field] = String(messages[0])
      }
    }

    if (Object.keys(fieldErrors).length > 0) {
      setErrors(fieldErrors)
      return null
    }

    return err.data?.message || 'Revisa los datos proporcionados.'
  }

  if (status === 403) {
    return (
      err?.data?.message ||
      'Tu cuenta está inactiva. Comunícate con atención a clientes.'
    )
  }

  if (status === 401) {
    return (
      err?.data?.message ||
      'Las credenciales proporcionadas son incorrectas.'
    )
  }

  if (!err?.response && !err?.status && !err?.statusCode) {
    if (err?.name === 'FetchError' || Boolean(err?.request)) {
      return 'No se pudo conectar con el servidor de Altabruma. Asegúrate de que el backend esté en ejecución.'
    }

    console.error('[applyLaravelErrors] Error inesperado en cliente:', err)
    return 'Ocurrió un error inesperado. Recarga la página e intenta nuevamente.'
  }

  return (
    err?.data?.message ||
    'Ocurrió un error inesperado al procesar la solicitud.'
  )
}

/**
 * Bloquea teclas imprimibles que no sean dígitos (0-9) en inputs numéricos,
 * permitiendo navegación, borrado y atajos con Ctrl/Cmd/Alt.
 */
export function blockNonDigitKeys(event: KeyboardEvent): void {
  const allowedKeys = new Set([
    'Backspace',
    'Delete',
    'Tab',
    'Enter',
    'Escape',
    'ArrowLeft',
    'ArrowRight',
    'ArrowUp',
    'ArrowDown',
    'Home',
    'End',
  ])

  if (
    !event.key ||
    allowedKeys.has(event.key) ||
    event.ctrlKey ||
    event.metaKey ||
    event.altKey ||
    event.key.length > 1
  ) {
    return
  }

  if (!/^\d$/.test(event.key)) {
    event.preventDefault()
  }
}

/**
 * Sanitiza inputs numéricos (teléfono, código postal) eliminando cualquier carácter
 * que no sea dígito antes de notificar a Vee-Validate.
 */
export function sanitizeDigits(
  event: Event,
  onChange: (value: string) => void,
  maxLength?: number
): void {
  const input = event.target as HTMLInputElement | null
  if (!input) return

  let digits = input.value.replace(/\D+/g, '')
  if (typeof maxLength === 'number' && maxLength > 0) {
    digits = digits.slice(0, maxLength)
  }

  if (input.value !== digits) {
    input.value = digits
  }

  onChange(digits)
}
