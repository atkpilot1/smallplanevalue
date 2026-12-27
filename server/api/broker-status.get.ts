import { requireAuthUser, supabaseAdminGet } from '../utils/supabase'
import { BROKER_MONTHLY_REPORT_LIMIT } from '~/utils/valuationPricing'

export default defineEventHandler(async (event) => {
  const user = await requireAuthUser(event)
  const rows = (await supabaseAdminGet(
    `broker_subscriptions?user_id=eq.${encodeURIComponent(user.id)}` +
      '&select=status,founding,period_end,reports_used',
  )) as Array<{
    status: string
    founding: boolean
    period_end: string | null
    reports_used: number
  }>
  const row = rows[0]
  const active =
    !!row &&
    (row.status === 'active' || row.status === 'trialing') &&
    (!row.period_end || new Date(row.period_end).getTime() > Date.now())
  return {
    active,
    founding: row?.founding === true,
    reports_used: row?.reports_used ?? 0,
    reports_limit: BROKER_MONTHLY_REPORT_LIMIT,
    reports_remaining: active
      ? Math.max(0, BROKER_MONTHLY_REPORT_LIMIT - (row?.reports_used ?? 0))
      : 0,
  }
})
