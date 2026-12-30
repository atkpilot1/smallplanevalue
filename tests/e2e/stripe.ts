import { createHmac } from 'node:crypto'
import type { BackendMocks } from '@playwright-backend-mocks/playwright'

export const STRIPE_WEBHOOK_SECRET = process.env.STRIPE_WEBHOOK_SECRET || ''
if (!STRIPE_WEBHOOK_SECRET) {
  throw new Error('STRIPE_WEBHOOK_SECRET is required (loaded from .env.test in Playwright).')
}

type StoredSession = {
  id: string
  object: 'checkout.session'
  url: string
  payment_status: string
  status: string
  mode: string
  metadata: { user_id: string; credits: string; sku?: string; founding?: string }
  client_reference_id: string
  subscription?: string
  customer?: string
}

const sessions = new Map<string, StoredSession>()
const unpaidOnRetrieve = new Set<string>()

/** Keep a created session unpaid on retrieve (default retrieve looks paid, like a Checkout return). */
export function leaveCheckoutUnpaid(sessionId: string) {
  unpaidOnRetrieve.add(sessionId)
}

export function signStripeWebhook(
  payload: string,
  secret = STRIPE_WEBHOOK_SECRET,
  timestamp = Math.floor(Date.now() / 1000),
) {
  const v1 = createHmac('sha256', secret).update(`${timestamp}.${payload}`, 'utf8').digest('hex')
  return `t=${timestamp},v1=${v1}`
}

export function checkoutCompletedPayload(opts: {
  eventId: string
  sessionId: string
  userId: string
  credits: number
  paymentStatus?: string
  sku?: string
  subscription?: string
  mode?: string
}) {
  return JSON.stringify({
    id: opts.eventId,
    object: 'event',
    type: 'checkout.session.completed',
    data: {
      object: {
        id: opts.sessionId,
        object: 'checkout.session',
        payment_status: opts.paymentStatus ?? 'paid',
        status: 'complete',
        mode: opts.mode ?? 'payment',
        client_reference_id: opts.userId,
        subscription: opts.subscription,
        customer: opts.subscription ? `cus_${opts.userId.slice(0, 8)}` : undefined,
        metadata: {
          user_id: opts.userId,
          credits: String(opts.credits),
          sku: opts.sku || (opts.credits === 5 ? 'pack' : 'single'),
          founding: opts.sku === 'broker' ? '1' : '0',
        },
      },
    },
  })
}

export async function mockStripe(backendMocks: BackendMocks) {
  sessions.clear()
  unpaidOnRetrieve.clear()
  await backendMocks.route('https://api.stripe.com/**', async (route, request) => {
    const url = new URL(request.url())
    const path = url.pathname
    const method = request.method()

    if (method === 'POST' && path === '/v1/checkout/sessions') {
      const params = new URLSearchParams(request.postData() || '')
      const userId = params.get('metadata[user_id]') || params.get('client_reference_id') || ''
      const credits = params.get('metadata[credits]') || '1'
      const sku = params.get('metadata[sku]') || ''
      const founding = params.get('metadata[founding]') || '0'
      const mode = params.get('mode') || 'payment'
      const id = `cs_test_${crypto.randomUUID()}`
      const session: StoredSession = {
        id,
        object: 'checkout.session',
        url: `https://checkout.stripe.com/c/pay/${id}`,
        payment_status: 'unpaid',
        status: 'open',
        mode,
        metadata: { user_id: userId, credits, sku, founding },
        client_reference_id: userId,
        subscription: mode === 'subscription' ? `sub_test_${id}` : undefined,
        customer: mode === 'subscription' ? `cus_test_${userId.slice(0, 8)}` : undefined,
      }
      sessions.set(id, session)
      await route.fulfill({ status: 200, contentType: 'application/json', json: session })
      return
    }

    const getMatch = path.match(/^\/v1\/checkout\/sessions\/([^/]+)$/)
    if (method === 'GET' && getMatch) {
      const id = decodeURIComponent(getMatch[1])
      const stored = sessions.get(id)
      if (!stored) {
        await route.fulfill({
          status: 404,
          contentType: 'application/json',
          json: { error: { type: 'invalid_request_error', message: 'No such checkout session' } },
        })
        return
      }
      const paid = !unpaidOnRetrieve.has(id)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        json: {
          ...stored,
          payment_status: paid ? 'paid' : 'unpaid',
          status: paid ? 'complete' : 'open',
        },
      })
      return
    }

    const subMatch = path.match(/^\/v1\/subscriptions\/([^/]+)$/)
    if (method === 'GET' && subMatch) {
      const id = decodeURIComponent(subMatch[1])
      const now = Math.floor(Date.now() / 1000)
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        json: {
          id,
          object: 'subscription',
          status: 'active',
          customer: 'cus_test_e2e',
          current_period_start: now,
          current_period_end: now + 30 * 24 * 3600,
          items: { data: [{ current_period_start: now, current_period_end: now + 30 * 24 * 3600 }] },
        },
      })
      return
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      json: { object: 'list', data: [] },
    })
  })
}
