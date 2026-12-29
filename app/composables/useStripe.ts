import { loadStripe, type Stripe } from '@stripe/stripe-js'

let stripePromise: Promise<Stripe | null> | null = null
let loadedForKey: string | null = null

export function useStripe() {
  const config = useRuntimeConfig()
  const publishableKey = String(config.public.stripePublishableKey || '').trim()

  function getStripe(): Promise<Stripe | null> {
    if (!publishableKey) {
      return Promise.resolve(null)
    }

    if (!stripePromise || loadedForKey !== publishableKey) {
      loadedForKey = publishableKey
      stripePromise = loadStripe(publishableKey)
    }

    return stripePromise
  }

  return {
    publishableKey,
    getStripe,
  }
}
