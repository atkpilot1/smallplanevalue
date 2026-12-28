import { BROKER_MONTHLY_REPORT_LIMIT } from '~/utils/valuationPricing'
import { FREE_VALUATIONS, freeRemaining } from '~/utils/credits'
import { supabaseAdminInsert, supabaseAdminRpc } from './supabase'

export type CreditStatus = {
  valuation_count: number
  credit_balance: number
  free_remaining: number
  allowed?: boolean
  granted?: boolean
  consultation?: boolean
  broker?: boolean
  paid?: boolean
}

function asCreditStatus(raw: unknown): CreditStatus {
  const v = raw && typeof raw === 'object' ? (raw as CreditStatus) : {}
  const valuation_count = typeof v.valuation_count === 'number' ? v.valuation_count : 0
  const credit_balance = typeof v.credit_balance === 'number' ? v.credit_balance : 0
  return {
    valuation_count,
    credit_balance,
    free_remaining: freeRemaining({ valuation_count, credit_balance }),
    allowed: v.allowed,
    granted: v.granted,
    consultation: v.consultation,
    broker: v.broker,
    paid: v.paid,
  }
}

function creditsRequired(status: CreditStatus): never {
  throw createError({
    statusCode: 402,
    statusMessage: 'credits_required',
    data: { code: 'credits_required', ...status },
  })
}

export async function consumeValuation(userId: string): Promise<CreditStatus> {
  const status = asCreditStatus(
    await supabaseAdminRpc('consume_valuation', {
      p_user_id: userId,
      p_free: FREE_VALUATIONS,
    }),
  )
  if (status.allowed !== true) creditsRequired(status)
  return status
}

export async function refundValuation(userId: string): Promise<CreditStatus> {
  return asCreditStatus(
    await supabaseAdminRpc('refund_valuation', {
      p_user_id: userId,
      p_free: FREE_VALUATIONS,
    }),
  )
}

export async function consumeBrokerReport(userId: string) {
  const raw = await supabaseAdminRpc<{ allowed?: boolean }>('consume_broker_report', {
    p_user_id: userId,
    p_limit: BROKER_MONTHLY_REPORT_LIMIT,
  })
  return raw?.allowed === true
}

export async function refundBrokerReport(userId: string) {
  await supabaseAdminRpc('refund_broker_report', { p_user_id: userId })
}

/** Claim a slot atomically, run work, refund if the work throws. Owner access is not charged. */
export async function withValuationCredit<T>(
  userId: string,
  work: () => Promise<T>,
  options?: { unlimited?: boolean },
): Promise<T> {
  if (options?.unlimited) return await work()

  const broker = userId && userId !== 'access-code' ? await consumeBrokerReport(userId) : false
  if (!broker) await consumeValuation(userId)
  try {
    return await work()
  } catch (err) {
    try {
      if (broker) await refundBrokerReport(userId)
      else await refundValuation(userId)
    } catch (refundErr) {
      console.error('valuation refund failed', userId, refundErr)
    }
    throw err
  }
}

export async function grantCredits(
  userId: string,
  credits: number,
  sessionId: string,
  eventId?: string,
): Promise<CreditStatus> {
  return asCreditStatus(
    await supabaseAdminRpc('grant_credits', {
      p_user_id: userId,
      p_credits: credits,
      p_session_id: sessionId,
      p_event_id: eventId || null,
    }),
  )
}

export async function recordConsultationPurchase(
  userId: string,
  sessionId: string,
  email?: string | null,
  eventId?: string,
): Promise<CreditStatus> {
  return asCreditStatus(
    await supabaseAdminRpc('record_consultation_purchase', {
      p_user_id: userId,
      p_session_id: sessionId,
      p_email: email || null,
      p_event_id: eventId || null,
    }),
  )
}

export async function foundingBrokerCount() {
  const n = await supabaseAdminRpc<number>('founding_broker_count', {})
  return typeof n === 'number' ? n : 0
}

export async function activateBrokerSubscription(opts: {
  userId: string
  customerId: string
  subscriptionId: string
  founding: boolean
  periodStart: string | null
  periodEnd: string | null
  sessionId: string
  eventId?: string
}) {
  return asCreditStatus(
    await supabaseAdminRpc('activate_broker_subscription', {
      p_user_id: opts.userId,
      p_customer_id: opts.customerId || null,
      p_subscription_id: opts.subscriptionId,
      p_founding: opts.founding,
      p_period_start: opts.periodStart,
      p_period_end: opts.periodEnd,
      p_session_id: opts.sessionId,
      p_event_id: opts.eventId || null,
    }),
  )
}

export async function setBrokerSubscriptionStatus(
  subscriptionId: string,
  status: string,
  periodStart: string | null,
  periodEnd: string | null,
) {
  await supabaseAdminRpc('set_broker_subscription_status', {
    p_subscription_id: subscriptionId,
    p_status: status,
    p_period_start: periodStart,
    p_period_end: periodEnd,
  })
}

export async function recordValuationUsage(
  clientId: string,
  email: string | null | undefined,
  metadata: Record<string, unknown>,
  userId?: string,
): Promise<void> {
  await supabaseAdminInsert('usage_events', {
    client_id: clientId,
    user_id: userId || null,
    email: email || null,
    feature: 'valuate',
    metadata,
  })
}
