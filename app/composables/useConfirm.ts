export interface ConfirmOptions {
  title: string
  message: string
  detail?: string
  highlight?: string
  confirmText?: string
  cancelText?: string
  variant?: 'danger' | 'warning' | 'primary'
}

interface ConfirmState {
  isOpen: boolean
  options: ConfirmOptions
}

const defaultOptions: ConfirmOptions = {
  title: 'Confirmar acción',
  message: '¿Deseas continuar?',
  confirmText: 'Confirmar',
  cancelText: 'Cancelar',
  variant: 'danger',
}

const state = reactive<ConfirmState>({
  isOpen: false,
  options: { ...defaultOptions },
})

let pendingResolver: ((value: boolean) => void) | null = null

export function useConfirm() {
  function confirm(options: ConfirmOptions): Promise<boolean> {
    if (pendingResolver) {
      pendingResolver(false)
      pendingResolver = null
    }

    state.options = {
      ...defaultOptions,
      ...options,
    }
    state.isOpen = true

    return new Promise<boolean>((resolve) => {
      pendingResolver = resolve
    })
  }

  function resolve(value: boolean) {
    state.isOpen = false
    if (pendingResolver) {
      const resolver = pendingResolver
      pendingResolver = null
      resolver(value)
    }
  }

  return {
    state,
    confirm,
    resolve,
  }
}
