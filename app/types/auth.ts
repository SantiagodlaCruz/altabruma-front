export interface SubscriptionEligibility {
  requires_account: boolean
  requires_card: boolean
  has_first_cycle_discount: boolean
  discount_starts_at_cycle: number
  min_cycles_before_free_cancel: number
  early_cancellations_count: number
  restriction_reason: string | null
}

export interface User {
  id: number
  name: string
  email: string
  phone?: string | null
  avatar_url?: string | null
  is_active: boolean
  email_verified_at?: string | null
  is_email_verified?: boolean
  roles?: string[]
  permissions?: string[]
  subscription_eligibility?: SubscriptionEligibility
  created_at?: string
  updated_at?: string
}

export interface AuthResponse {
  message: string
  user: User
  token: string
  verification_email_sent?: boolean
  is_new_user?: boolean
}

export interface ApiValidationError {
  message: string
  errors?: Record<string, string[]>
  error?: string
}

