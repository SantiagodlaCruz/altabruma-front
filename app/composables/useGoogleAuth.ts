interface GoogleCredentialResponse {
  credential: string
}

interface GoogleTokenResponse {
  access_token?: string
  error?: string
  error_description?: string
}

interface GoogleIdConfiguration {
  client_id: string
  callback: (response: GoogleCredentialResponse) => void
}

interface GoogleTokenClientConfig {
  client_id: string
  scope: string
  callback: (response: GoogleTokenResponse) => void
  error_callback?: (error: { type: string; message?: string }) => void
}

interface GoogleButtonOptions {
  theme?: 'filled_black' | 'outline' | 'filled_blue'
  shape?: 'rectangular' | 'pill' | 'circle' | 'square'
  size?: 'large' | 'medium' | 'small'
  width?: number
  locale?: string
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: GoogleIdConfiguration) => void
          renderButton: (element: HTMLElement, options: GoogleButtonOptions) => void
        }
        oauth2: {
          initTokenClient: (config: GoogleTokenClientConfig) => {
            requestAccessToken: (overrideConfig?: { prompt?: string }) => void
          }
        }
      }
    }
  }
}

const GOOGLE_SCRIPT_ID = 'google-identity-services-script'
const GOOGLE_SCRIPT_SRC = 'https://accounts.google.com/gsi/client'

let scriptLoadPromise: Promise<void> | null = null

function loadGoogleScript(): Promise<void> {
  if (scriptLoadPromise) {
    return scriptLoadPromise
  }

  scriptLoadPromise = new Promise((resolve, reject) => {
    if (document.getElementById(GOOGLE_SCRIPT_ID)) {
      resolve()
      return
    }

    const script = document.createElement('script')
    script.id = GOOGLE_SCRIPT_ID
    script.src = GOOGLE_SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = () => resolve()
    script.onerror = () => {
      scriptLoadPromise = null
      reject(new Error('No se pudo cargar Google Identity Services.'))
    }
    document.head.appendChild(script)
  })

  return scriptLoadPromise
}

export function useGoogleAuth() {
  const config = useRuntimeConfig()
  const clientId = config.public.googleClientId as string

  async function initialize(callback: (response: GoogleCredentialResponse) => void) {
    if (!import.meta.client || !clientId) {
      return
    }

    await loadGoogleScript()
    window.google?.accounts.id.initialize({ client_id: clientId, callback })
  }

  function renderButton(element: HTMLElement) {
    if (!import.meta.client || !clientId) {
      return
    }

    window.google?.accounts.id.renderButton(element, {
      theme: 'filled_black',
      shape: 'rectangular',
      size: 'large',
      width: 320,
      locale: 'es_419',
    })
  }

  async function requestAccessToken(): Promise<string> {
    if (!import.meta.client || !clientId) {
      throw new Error('Google Sign-In no está configurado.')
    }

    await loadGoogleScript()

    return new Promise((resolve, reject) => {
      const oauth2 = window.google?.accounts.oauth2
      if (!oauth2) {
        reject(new Error('No se pudo inicializar el inicio de sesión con Google.'))
        return
      }

      const tokenClient = oauth2.initTokenClient({
        client_id: clientId,
        scope: 'openid email profile',
        callback: (response: GoogleTokenResponse) => {
          if (response.error || !response.access_token) {
            reject(new Error(response.error_description || 'No se pudo completar el acceso con Google.'))
            return
          }
          resolve(response.access_token)
        },
        error_callback: (err) => {
          const cancelled = new Error('cancelled')
          ;(cancelled as Error & { type?: string }).type = err?.type || 'popup_closed'
          reject(cancelled)
        },
      })

      tokenClient.requestAccessToken({ prompt: 'select_account' })
    })
  }

  return {
    clientId,
    initialize,
    renderButton,
    requestAccessToken,
  }
}
