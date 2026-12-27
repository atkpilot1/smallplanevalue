import { brokerCheckoutIsFounding } from '../utils/stripe'
import {
  BROKER_FOUNDING_PRICE_LABEL,
  BROKER_MONTHLY_PRICE_LABEL,
} from '~/utils/valuationPricing'

export default defineEventHandler(async () => {
  let founding = false
  try {
    founding = await brokerCheckoutIsFounding()
  } catch {
    founding = false
  }
  return {
    founding,
    price_label: founding ? BROKER_FOUNDING_PRICE_LABEL : BROKER_MONTHLY_PRICE_LABEL,
  }
})
