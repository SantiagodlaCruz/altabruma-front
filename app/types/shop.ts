export interface CoffeeOrigin {
  id: number
  name: string
  producer_name: string | null
  country: string
  state: string
  municipality: string | null
  altitude: {
    min_masl: number
    max_masl: number
    label: string
  }
  botanical_varieties: string[]
  process_method: string | null
  harvest_year: string | null
  story_markdown: string | null
}

export interface GrindType {
  id: number
  code: string
  name: string
  coarse_level: number
  description: string | null
  icon_svg: string | null
  sort_order: number
}

export interface VariantPricing {
  base_price_mxn: number
  unit_price_mxn: number
  total_price_mxn: number
  discount_percent: number
  discount_amount_per_unit: number
  is_b2b_price: boolean
  pricing_tier_applied: unknown | null
}

export interface ProductVariant {
  id: number
  sku: string
  barcode: string | null
  presentation_label: string
  weight_grams: number
  fulfillment_mode: 'pre_packed' | 'on_demand_from_bulk' | string
  fulfillment_label: string
  pricing: VariantPricing
  grind_type: GrindType | null
  custom_attributes: Record<string, unknown> | null
  dimensions: {
    length_cm: number | null
    width_cm: number | null
    height_cm: number | null
    shipping_weight_kg: number | null
  }
  is_active: boolean
}

export interface ProductImage {
  id: number
  url: string
  alt?: string | null
  is_primary?: boolean
}

export interface CatalogProduct {
  id: number
  uuid: string
  name: string
  slug: string
  product_type: 'coffee' | 'accessory' | string
  product_type_label: string
  quality_tier: string | null
  quality_tier_label: string | null
  sca_score: number | null
  roast_level: string | null
  roast_level_label: string | null
  tasting_notes: string[] | null
  recommended_brew_methods: string[] | null
  short_description: string | null
  description: string | null
  tax_rate: number
  sat_product_code: string | null
  allow_subscription: boolean
  subscription_discount_percent: number
  is_featured: boolean
  is_wholesale_only: boolean
  origin: CoffeeOrigin | null
  variants: ProductVariant[]
  images: ProductImage[]
}

export interface CartLine {
  cart_item_id: number
  product_id: number
  product_variant_id: number
  product_name: string
  variant_label: string
  sku: string
  grind_type: string | null
  weight_grams: number
  fulfillment_mode: string
  quantity: number
  unit_price_mxn: number
  tax_rate: number
  tax_amount_mxn: number
  line_total_mxn: number
  is_subscription: boolean
  subscription_interval_days: number | null
}

export interface CartCoupon {
  code: string
  discount_type: 'percentage' | 'fixed_amount' | 'free_shipping' | string
  discount_value: number
}

export interface CartTotals {
  lines: CartLine[]
  subtotal_mxn: number
  discount_total_mxn: number
  shipping_total_mxn: number
  shipping_tax_mxn: number
  items_tax_total_mxn: number
  grand_total_mxn: number
  total_weight_grams: number
  is_free_shipping: boolean
  coupon_applied: {
    code: string
    discount_type: string
  } | null
}

export interface Cart {
  id: string
  guest_token: string | null
  currency: string
  items_count: number
  coupon: CartCoupon | null
  totals: CartTotals
}

export interface CartResponse {
  message?: string
  cart: Cart
}

export interface ShippingAddressPayload {
  recipient_name: string
  recipient_phone: string
  street: string
  ext_number: string
  int_number?: string
  neighborhood: string
  city: string
  state_code: string
  state_name: string
  postal_code: string
  country_code?: string
  delivery_references?: string
}

export type PaymentMethodType = 'card' | 'spei_transfer' | 'cash_voucher'

export interface PlaceOrderPayload {
  gateway: 'stripe' | 'mercadopago' | 'cheqpay'
  payment_method_type: PaymentMethodType
  shipping_address: ShippingAddressPayload
  saved_payment_method_id?: number | null
  customer_notes?: string
  requires_cfdi_invoice?: boolean
  guest_name?: string
  guest_email?: string
  guest_phone?: string
}

export interface PlaceOrderPaymentInfo {
  intent_id: string
  status: string
  mode?: 'stripe' | 'sandbox'
  has_subscription?: boolean
  client_secret: string | null
  checkout_url: string | null
  spei_clabe: string | null
  spei_bank: string | null
  cash_voucher_reference: string | null
  cash_voucher_url: string | null
  expires_at: string | null
}

export interface OrderItemResource {
  id: number
  sku: string
  product_name: string
  variant_label: string
  grind_type: string | null
  weight_grams: number | null
  quantity: number
  unit_price_mxn: number
  tax_rate: number
  tax_amount_mxn: number
  line_total_mxn: number
  assigned_batch: {
    batch_code: string
    roasted_at: string | null
    roast_level: string | null
  } | null
}

export interface OrderPaymentResource {
  id: number
  uuid: string
  gateway: string
  method_type: string
  payment_intent_id?: string | null
  status: string
  amount_mxn: number
  spei_clabe: string | null
  spei_bank: string | null
  cash_voucher_reference: string | null
  cash_voucher_url: string | null
  expires_at: string | null
  paid_at: string | null
}

export interface OrderResource {
  id: number
  order_number: string
  public_tracking_token: string
  status: string
  status_label: string
  order_type: string
  subscription_id?: number | null
  is_guest_order: boolean
  customer: {
    name: string | null
    email: string | null
    phone: string | null
  }
  financials: {
    subtotal_mxn: number
    discount_total_mxn: number
    shipping_total_mxn: number
    shipping_tax_mxn: number
    items_tax_total_mxn: number
    grand_total_mxn: number
    coupon_code: string | null
  }
  shipping_address: ShippingAddressPayload
  customer_notes: string | null
  items?: OrderItemResource[]
  payments: OrderPaymentResource[]
  paid_at: string | null
  created_at: string
}

export interface PlaceOrderResponse {
  message: string
  order: OrderResource
  public_tracking_token: string
  payment: PlaceOrderPaymentInfo
}

export interface ConfirmCardPaymentResponse {
  message: string
  order: OrderResource
  subscription_id: number | null
  subscription_activated: boolean
}

export interface OrderTrackingResponse {
  order: OrderResource
  shipments: unknown[]
  status_timeline: Array<{
    id: number
    to_status: string
    notes?: string | null
    created_at: string
  }>
}

export interface PostalCodeSettlement {
  name: string
  type: string | null
  zone: string | null
}

export interface PostalCodeLookupResponse {
  postal_code: string
  state_code: string
  state_name: string
  municipality: string
  city: string
  neighborhoods: string[]
  settlements: PostalCodeSettlement[]
}

export interface CustomerOrdersSummary {
  total_orders: number
  pending_payment: number
  in_progress: number
  delivered: number
}

export interface PaginationMeta {
  current_page: number
  last_page: number
  per_page: number
  total: number
}

export interface CustomerOrdersResponse {
  orders: OrderResource[]
  meta: PaginationMeta
  summary: CustomerOrdersSummary
}

export interface CustomerAddress {
  id: number
  user_id: number
  label: string | null
  recipient_name: string
  recipient_phone: string
  street: string
  ext_number: string
  int_number: string | null
  neighborhood: string
  city: string
  municipality: string
  state_code: string
  state_name: string
  postal_code: string
  country_code: string
  delivery_references: string | null
  is_default_shipping: boolean
  created_at?: string
  updated_at?: string
}

export type CardBrand = 'visa' | 'mastercard' | 'amex' | 'carnet' | 'other'

export interface CustomerPaymentMethod {
  id: number
  gateway: string
  card_brand: CardBrand | string | null
  card_last_four: string | null
  exp_month: number | null
  exp_year: number | null
  is_default: boolean
  created_at?: string | null
}

export interface SubscriptionItemResource {
  id: number
  product_variant_id: number
  product_name: string
  variant_label: string
  weight_grams: number | null
  grind_type: string | null
  quantity: number
  unit_price_mxn: number
  discount_percent: number
  discounted_unit_price_mxn: number
  line_total_mxn: number
}

export interface CustomerSubscription {
  id: number
  uuid: string
  status: 'active' | 'paused' | 'past_due' | 'cancelled' | string
  status_label: string
  interval_days: number
  next_billing_date: string | null
  paused_until: string | null
  cancelled_at: string | null
  cancellation_reason: string | null
  completed_cycles_count?: number
  discount_starts_at_cycle?: number
  discount_active_on_next_cycle?: boolean
  payment_gateway: string | null
  shipping_address: {
    id: number
    label: string | null
    recipient_name: string
    street: string
    ext_number: string
    neighborhood: string
    city: string
    state_name: string
    postal_code: string
  } | null
  payment_method: {
    id: number
    card_brand: CardBrand | string | null
    card_last_four: string | null
    exp_month: number | null
    exp_year: number | null
  } | null
  items: SubscriptionItemResource[]
  estimated_subtotal_mxn: number
  estimated_discount_mxn: number
  estimated_total_mxn: number
  estimated_recurring_total_mxn?: number
  estimated_next_cycle_total_mxn?: number
  created_at?: string | null
}
