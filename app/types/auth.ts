export interface User {
  id: number
  name: string
  email: string
  phone?: string | null
  is_active: boolean
  roles?: string[]
  permissions?: string[]
  created_at?: string
  updated_at?: string
}

export interface AuthResponse {
  message: string
  user: User
  token: string
}

export interface ApiValidationError {
  message: string
  errors?: Record<string, string[]>
  error?: string
}

