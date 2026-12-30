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
  free_shipping_threshold_mxn?: number
  spei_discount_percent?: number
  spei_potential_discount_mxn?: number
  spei_discount_applied_mxn?: number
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
  gateway_fee_mxn?: number
  gateway_fee_vat_mxn?: number
  gateway_fee_total_mxn?: number
  net_received_mxn?: number | null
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
    is_tax_inclusive?: boolean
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

export interface OrderPaymentReceipt {
  id: number
  url?: string
  original_filename: string | null
  mime_type?: string | null
  created_at: string | null
}

export interface PublicOrderShipment {
  id: number
  provider_type: string
  carrier_name: string
  service_level_name?: string | null
  tracking_number: string | null
  tracking_url: string | null
  status: string
  status_label: string
  packages_count?: number
  estimated_delivery_date?: string | null
  shipped_at: string | null
  delivered_at: string | null
}

export interface OrderTrackingResponse {
  order: OrderResource
  shipments: PublicOrderShipment[]
  status_timeline: Array<{
    id: number
    to_status: string
    notes?: string | null
    created_at: string
  }>
  payment_receipts?: OrderPaymentReceipt[]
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

export interface AdminOrderSummary {
  total_orders: number
  pending_payment: number
  in_progress: number
  shipped: number
  delivered: number
  cancelled: number
  gross_revenue_paid_mxn: number
}

export interface AdminOrderListItem {
  id: number
  order_number: string
  public_tracking_token: string
  status: string
  status_label: string
  order_type: string
  is_guest_order: boolean
  subscription_id: number | null
  has_subscription_items: boolean
  customer: {
    name: string | null
    email: string | null
    phone: string | null
  }
  payment_summary: {
    gateway: string
    method_type: string
    status: string
    paid_at: string | null
  } | null
  latest_shipment: {
    carrier_name: string
    tracking_number: string | null
    status: string
  } | null
  items_count: number
  grand_total_mxn: number
  paid_at: string | null
  created_at: string | null
}

export interface AdminOrdersResponse {
  orders: AdminOrderListItem[]
  meta: PaginationMeta
  summary: AdminOrderSummary
}

export interface ShipmentLabelAttachment {
  id: number
  url: string
  original_filename: string | null
  mime_type?: string | null
  created_at: string | null
}

export interface AdminOrderShipment {
  id: number
  uuid: string
  provider_type: string
  provider_label: string
  carrier_name: string
  tracking_number: string | null
  tracking_url: string | null
  status: string
  status_label: string
  packages_count?: number
  total_weight_kg?: number
  actual_label_cost_mxn?: number | null
  estimated_delivery_date?: string | null
  shipped_at: string | null
  delivered_at: string | null
  notes: string | null
  label_attachment?: ShipmentLabelAttachment | null
}

export interface AdminOrderStatusHistory {
  id: number
  previous_status: string | null
  new_status: string
  new_status_label: string
  comment: string | null
  is_visible_to_customer: boolean
  changed_by: {
    id: number
    name: string
  } | null
  created_at: string | null
}

export interface AdminOrderNetBreakdown {
  products_revenue_mxn: number
  shipping_charged_mxn: number
  gateway_fee_base_mxn: number
  gateway_fee_vat_mxn: number
  gateway_fee_total_mxn: number
  is_fee_estimated: boolean
  shipping_label_cost_mxn: number | null
  shipping_balance_mxn: number | null
  net_after_fees_and_shipping_mxn: number
}

export interface AdminOrderDetail extends AdminOrderListItem {
  total_weight_grams?: number
  net_breakdown?: AdminOrderNetBreakdown
  financials: {
    subtotal_mxn: number
    discount_total_mxn: number
    shipping_total_mxn: number
    shipping_tax_mxn: number
    items_tax_total_mxn: number
    grand_total_mxn: number
    is_tax_inclusive?: boolean
    coupon_code: string | null
  }
  shipping_address: ShippingAddressPayload
  customer_notes: string | null
  internal_admin_notes: string | null
  requires_cfdi_invoice: boolean
  cancelled_at: string | null
  items: Array<
    OrderItemResource & {
      is_subscription?: boolean
      subscription_interval_days?: number | null
    }
  >
  payments: Array<
    OrderPaymentResource & {
      failure_code?: string | null
      failure_message?: string | null
    }
  >
  shipments: AdminOrderShipment[]
  status_histories: AdminOrderStatusHistory[]
  payment_receipts?: OrderPaymentReceipt[]
}

export interface AdminCustomerSummary {
  total_customers: number
  active_customers: number
  active_subscribers: number
  new_this_month: number
  total_paid_revenue_mxn: number
  guest_buyers_count: number
}

export interface AdminCustomerListItem {
  id: number
  uuid: string
  name: string
  email: string
  phone: string | null
  is_active: boolean
  roles: string[]
  orders_count: number
  active_subscriptions_count: number
  total_spent_mxn: number
  has_first_cycle_discount: boolean
  early_cancellations_count: number
  created_at: string | null
}

export interface AdminCustomersResponse {
  customers: AdminCustomerListItem[]
  meta: PaginationMeta
  summary: AdminCustomerSummary
}

export interface AdminGuestBuyer {
  guest_email: string
  guest_name: string
  guest_phone: string | null
  orders_count: number
  paid_orders_count: number
  total_spent_mxn: number
  last_order_at: string | null
  latest_order_number: string | null
  latest_tracking_token: string | null
}

export interface AdminGuestBuyersResponse {
  guests: AdminGuestBuyer[]
  meta: PaginationMeta
}

export interface AdminCustomerDetail extends AdminCustomerListItem {
  subscription_eligibility: {
    requires_account: boolean
    requires_card: boolean
    has_first_cycle_discount: boolean
    discount_starts_at_cycle: number
    min_cycles_before_free_cancel: number
    early_cancellations_count: number
    restriction_reason: string | null
  }
  payment_methods_count: number
  addresses: Array<{
    id: number
    label: string | null
    recipient_name: string
    recipient_phone: string
    street: string
    ext_number: string
    int_number: string | null
    neighborhood: string
    city: string
    state_name: string
    postal_code: string
    is_default_shipping: boolean
  }>
  subscriptions: Array<{
    id: number
    status: string
    status_label: string
    interval_days: number
    next_billing_date: string | null
    completed_cycles_count: number
    discount_starts_at_cycle: number
    items: Array<{
      product_name: string
      variant_label: string
      quantity: number
    }>
  }>
  recent_orders: Array<{
    id: number
    order_number: string
    public_tracking_token: string
    status: string
    status_label: string
    payment_method_type: string | null
    grand_total_mxn: number
    paid_at: string | null
    created_at: string | null
  }>
}

// =========================================================
// Finanzas, Ventas Directas, Gastos, Cortes de Caja & Inventario Admin
// =========================================================

export interface AdminInventoryCostLot {
  id: number
  lot_code: string
  received_at: string
  remaining_quantity: number
  coffee_cost_per_kg_mxn: number | null
  bag_cost_mxn: number
  label_cost_mxn: number
  commission_cost_mxn: number
  unit_cost_mxn: number
  notes: string | null
}

export interface AdminProductTariff {
  id: number
  code: string
  product_variant_id: number | null
  inventory_item_id: number | null
  display_name: string
  category_label: string
  weight_grams: number
  is_sample: boolean
  coffee_cost_mxn: number
  coffee_cost_per_kg_mxn: number
  bag_cost_mxn: number
  label_cost_mxn: number
  commission_cost_mxn: number
  unit_cost_mxn: number
  public_price_mxn: number
  wholesale_5kg_price_mxn: number
  wholesale_10kg_price_mxn: number
  wholesale_20kg_price_mxn: number
  reseller_price_mxn: number
  public_margin_percent: number
  wholesale_5kg_margin_percent: number
  wholesale_10kg_margin_percent: number
  wholesale_20kg_margin_percent: number
  reseller_margin_percent: number
  inventory_stock_on_hand: number
  inventory_available_stock: number
  active_lots: AdminInventoryCostLot[]
}

export interface AdminDirectSaleItem {
  id: number
  tariff_id: number | null
  inventory_cost_lot_id?: number | null
  lot_code?: string | null
  product_name: string
  category_label: string
  weight_grams: number
  quantity: number
  unit_price_mxn: number
  unit_cost_mxn: number
  line_total_mxn: number
  line_cost_mxn: number
  line_profit_mxn: number
}

export interface AdminDirectSale {
  id: number
  sale_number: string
  sold_at: string
  customer_name: string
  pricing_tier: 'public' | 'wholesale' | 'reseller' | 'special' | 'sample_gift'
  pricing_tier_label: string
  wholesale_tier_applied: 'base' | 'gt_5kg' | 'gt_10kg' | 'gt_20kg' | null
  wholesale_tier_label: string | null
  payment_status: 'paid' | 'pending' | 'sample_gift'
  payment_status_label: string
  payment_method: 'cash' | 'transfer' | 'card' | 'none'
  payment_method_label: string
  paid_at: string | null
  delivery_status: 'pending' | 'delivered'
  delivery_status_label: string
  delivered_at: string | null
  total_weight_grams: number
  total_weight_kg: number
  subtotal_mxn: number
  total_cost_mxn: number
  gross_profit_mxn: number
  deducted_inventory: boolean
  notes: string | null
  registered_by: { id: number; name: string } | null
  items: AdminDirectSaleItem[]
  created_at: string | null
}

export interface AdminDirectSalesResponse {
  sales: AdminDirectSale[]
  meta: PaginationMeta
  summary: {
    sales_count: number
    paid_total_mxn: number
    pending_total_mxn: number
    pending_deliveries_count: number
  }
}

export interface AdminOnlineSaleItem {
  product_name: string
  variant_name: string
  quantity: number
  unit_price_mxn: number
  line_total_mxn: number
}

export interface AdminOnlineSale {
  id: number
  order_number: string
  public_tracking_token: string
  created_at: string | null
  paid_at: string | null
  status: string
  status_label: string
  is_guest_order: boolean
  customer_name: string
  customer_email: string | null
  payment_method: string | null
  payment_method_label: string
  payment_status: 'paid' | 'pending' | 'cancelled'
  is_paid: boolean
  subtotal_mxn: number
  coffee_revenue_mxn?: number
  shipping_mxn: number
  shipping_with_tax_mxn?: number
  tax_mxn: number
  discount_mxn: number
  gateway_fee_mxn?: number
  label_cost_mxn?: number | null
  net_after_fees_mxn?: number
  grand_total_mxn: number
  has_subscription: boolean
  units_count: number
  items: AdminOnlineSaleItem[]
}

export interface AdminOnlineSalesResponse {
  sales: AdminOnlineSale[]
  meta: PaginationMeta
  summary: {
    orders_count: number
    paid_count: number
    paid_total_mxn: number
    coffee_revenue_mxn?: number
    shipping_revenue_mxn?: number
    gateway_fees_mxn?: number
    shipping_labels_cost_mxn?: number
    net_after_fees_and_shipping_mxn?: number
    pending_count: number
    pending_total_mxn: number
    avg_ticket_mxn: number
  }
}

export interface AdminBusinessExpense {
  id: number
  spent_at: string
  entry_type: 'expense' | 'capital_contribution' | 'withdrawal'
  entry_type_label: string
  category: 'cafe' | 'insumos' | 'pasajes' | 'equipo' | 'envios' | 'digital' | 'otros'
  category_label: string
  responsible_label: string
  responsible_user_id: number | null
  description: string
  amount_mxn: number
  payment_method: 'cash' | 'transfer' | 'card'
  payment_method_label: string
  inventory_movement_id: number | null
  notes: string | null
  created_by: { id: number; name: string } | null
  created_at: string | null
}

export interface AdminExpensesResponse {
  expenses: AdminBusinessExpense[]
  meta: PaginationMeta
  summary: {
    expenses_total_mxn: number
    capital_contributions_total_mxn: number
    withdrawals_total_mxn: number
    count: number
  }
}

export interface AdminOpeningBalanceConfig {
  is_configured: boolean
  amount_mxn: number
  bank_amount_mxn: number
  cash_amount_mxn: number
  effective_date: string
  notes: string
  updated_at: string | null
  updated_by_name: string | null
}

export interface AdminCashCut {
  id: number
  cut_number: string
  cut_type: 'weekly' | 'monthly' | 'custom'
  cut_type_label: string
  period_start: string
  period_end: string
  opening_balance_mxn: number
  online_revenue_mxn: number
  direct_sales_revenue_mxn: number
  capital_contributions_mxn: number
  total_expenses_mxn: number
  withdrawals_mxn: number
  expected_balance_mxn: number
  actual_counted_mxn: number
  difference_mxn: number
  status: 'balanced' | 'surplus' | 'shortage'
  status_label: string
  notes: string | null
  closed_by_name: string | null
  created_at: string | null
}

export interface AdminStorefrontSettings {
  base_shipping_cost_mxn: number
  free_shipping_threshold_mxn: number
  spei_discount_percent: number
}

export interface AdminCashCutPreview {
  period_start: string
  period_end: string
  opening_balance_mxn: number
  opening_source: 'manual_override' | 'previous_cut' | 'opening_config'
  previous_cut_number: string | null
  online_revenue_mxn: number
  online_net_received_mxn?: number
  gateway_fees_mxn?: number
  direct_sales_revenue_mxn: number
  capital_contributions_mxn: number
  total_expenses_mxn: number
  withdrawals_mxn: number
  expected_balance_mxn: number
  bank_net_mxn: number
  cash_net_mxn: number
  pending_payments_mxn: number
  online_orders_count: number
  direct_sales_paid_count: number
}

export interface AdminFinanceDashboardResponse {
  period: {
    key: string
    label: string
    from: string | null
    to: string | null
    user_id: number | null
  }
  kpis: {
    online_revenue_mxn: number
    online_products_revenue_mxn?: number
    online_shipping_base_mxn?: number
    online_shipping_tax_mxn?: number
    online_shipping_revenue_mxn?: number
    online_gateway_fee_base_mxn?: number
    online_gateway_fee_vat_mxn?: number
    online_gateway_fees_mxn?: number
    online_net_received_mxn?: number
    shipping_expenses_mxn?: number
    shipments_label_cost_mxn?: number
    effective_shipping_cost_mxn?: number
    shipping_net_balance_mxn?: number
    online_orders_count: number
    direct_sales_revenue_mxn: number
    direct_sales_paid_count: number
    total_revenue_paid_mxn: number
    pending_payments_mxn: number
    pending_payments_count: number
    pending_deliveries_count: number
    total_expenses_mxn: number
    capital_contributions_mxn: number
    withdrawals_mxn: number
    net_profit_mxn: number
    profit_margin_percent: number
    units_sold: number
    kg_sold: number
    samples_delivered: number
    stock_available_units: number
  }
  cash_box: {
    opening_balance: AdminOpeningBalanceConfig
    expected_cash_mxn: number
    bank_balance_mxn: number
    cash_on_hand_mxn: number
    latest_cut: {
      id: number
      cut_number: string
      cut_type: string
      cut_type_label: string
      period_start: string
      period_end: string
      actual_counted_mxn: number
      difference_mxn: number
      status: string
      status_label: string
      closed_by_name: string | null
    } | null
  }
  expenses_by_category: Array<{
    category: string
    label: string
    amount_mxn: number
    count: number
    percent: number
  }>
  sales_by_presentation: Array<{
    tariff_id: number
    code: string
    display_name: string
    category_label: string
    is_sample: boolean
    direct_units: number
    online_units: number
    total_units: number
    weight_kg: number
    revenue_mxn: number
    cost_mxn: number
    profit_mxn: number
    stock_available: number
  }>
  monthly_evolution: Array<{
    month: string
    online_revenue_mxn: number
    direct_sales_revenue_mxn: number
    total_revenue_mxn: number
    expenses_mxn: number
    gateway_fees_mxn?: number
    net_profit_mxn: number
  }>
  team_breakdown: Array<{
    user_id: number
    name: string
    email: string
    sales_count: number
    sales_paid_mxn: number
    sales_pending_mxn: number
    expenses_mxn: number
    capital_contributions_mxn: number
    net_contribution_mxn: number
  }>
  team_users: Array<{
    id: number
    name: string
    email: string
  }>
}

export interface AdminSimpleInventoryPresentation {
  tariff_id: number
  inventory_item_id: number | null
  code: string
  display_name: string
  category_label: string
  weight_grams: number
  is_sample: boolean
  stock_on_hand: number
  stock_reserved: number
  available_stock: number
  reorder_threshold: number
  average_unit_cost_mxn: number
  stock_value_mxn: number
  status: 'ok' | 'reorder' | 'out_of_stock'
  status_label: string
  default_costs: {
    coffee_cost_mxn: number
    coffee_cost_per_kg_mxn: number
    bag_cost_mxn: number
    label_cost_mxn: number
    commission_cost_mxn: number
    unit_cost_mxn: number
  }
  active_lots: AdminInventoryCostLot[]
}

export interface AdminProductionCoffeeLot {
  id: number
  lot_code: string
  category_label: 'Premium' | 'Premium en Grano' | 'Tradicional' | string
  received_at: string
  green_weight_kg: number | null
  roasted_weight_kg: number
  remaining_weight_kg: number
  packed_weight_kg: number
  can_edit?: boolean
  business_expense_id?: number | null
  expense_payment_method?: 'cash' | 'transfer' | 'card' | string | null
  shrinkage_percent: number | null
  green_total_cost_mxn: number
  extra_cost_mxn: number
  total_cost_mxn: number
  cost_per_kg_mxn: number
  profitability: {
    packed_bags_count: number
    packaging_cost_mxn: number
    total_packed_cost_mxn: number
    projected_revenue_mxn: number
    projected_profit_mxn: number
    projected_margin_percent: number
    sold_bags_count: number
    realized_revenue_mxn: number
    realized_cost_mxn: number
    realized_profit_mxn: number
  }
  notes: string | null
  created_by_name: string
  created_at: string | null
}

export interface AdminSimpleInventoryOverview {
  summary: {
    total_bags_on_hand: number
    ok_count: number
    reorder_count: number
    out_of_stock_count: number
    total_inventory_value_mxn: number
  }
  production_lots: AdminProductionCoffeeLot[]
  presentations: AdminSimpleInventoryPresentation[]
  supplies_and_bulk: Array<{
    inventory_item_id: number
    internal_code: string
    name: string
    item_type: string
    item_type_label: string
    unit_of_measure: string
    stock_on_hand: number
    stock_reserved: number
    available_stock: number
    reorder_threshold: number
    average_unit_cost_mxn: number
  }>
  recent_movements: Array<{
    id: number
    inventory_item_id: number
    item_name: string
    unit_of_measure: string
    movement_type: string
    movement_type_label: string
    quantity_delta: number
    stock_before: number
    stock_after: number
    unit_cost_mxn: number | null
    notes: string | null
    created_by_name: string
    created_at: string | null
  }>
}

// =========================================================
// Equipo Interno y Activos Operativos (/admin/equipo)
// =========================================================

export interface AssetPhoto {
  id: number
  url: string
  original_filename: string | null
  created_at: string | null
}

export interface AdminBusinessAsset {
  id: number
  asset_code: string
  name: string
  photos: AssetPhoto[]
  category: 'empaque_produccion' | 'contenido_foto_video' | 'eventos_stand' | 'computo_oficina' | 'otros'
  category_label: string
  brand_model: string | null
  serial_number: string | null
  quantity: number
  unit_cost_mxn: number
  total_cost_mxn: number
  acquired_at: string | null
  status: 'active' | 'maintenance' | 'retired'
  status_label: string
  location_or_holder: string | null
  responsible_user_id: number | null
  responsible_user: { id: number; name: string } | null
  business_expense_id: number | null
  notes: string | null
  created_by: { id: number; name: string } | null
  created_at: string | null
}

export interface AdminBusinessAssetsResponse {
  assets: AdminBusinessAsset[]
  summary: {
    total_records: number
    active_units_count: number
    active_records_count: number
    maintenance_count: number
    retired_count: number
    active_value_mxn: number
  }
  team_users: Array<{ id: number; name: string }>
}

// =========================================================
// Centro Logístico y Envíos (/admin/envios)
// =========================================================

export interface AdminShipmentPackingItem {
  id: number
  sku: string | null
  product_name: string
  variant_label: string | null
  grind_type: string | null
  weight_grams: number | null
  quantity: number
  is_subscription: boolean
  batch_code: string | null
}

export interface AdminShipmentQueueItem {
  order_id: number
  order_number: string
  public_tracking_token: string
  status: string
  status_label: string
  is_guest_order: boolean
  paid_at: string | null
  created_at: string | null
  customer: {
    name: string | null
    email: string | null
    phone: string | null
  }
  shipping_address: Partial<ShippingAddressPayload>
  customer_notes: string | null
  internal_admin_notes: string | null
  packing: {
    items_count: number
    total_weight_grams: number
    total_weight_kg: number
    shipping_charged_mxn: number
    grand_total_mxn: number
    items: AdminShipmentPackingItem[]
  }
  latest_shipment: AdminOrderShipment | null
  shipments: AdminOrderShipment[]
}

export interface AdminShipmentsSummary {
  to_dispatch_count: number
  payment_confirmed_count: number
  in_prep_count: number
  in_transit_count: number
  issues_count: number
  delivered_this_month_count: number
  delivered_total_count: number
  shipping_cost_month_mxn: number
}

export interface AdminShipmentsResponse {
  queue: AdminShipmentQueueItem[]
  meta: PaginationMeta
  summary: AdminShipmentsSummary
}
