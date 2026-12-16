import { apiRequest } from '@/api/client'
import type { Meta, PaymentMethod, PlanRequest } from '@/types/api'

export type ListPlanRequestsParams = {
  page?: number
  limit?: number
}

const PAGE_SIZE = 100

export type ConfirmPlanRequestPaymentPayload = {
  start_date: string
  payment_method: PaymentMethod
  notes?: string
}

export async function listPlanRequests(
  token: string,
  params: ListPlanRequestsParams = {},
): Promise<{ requests: PlanRequest[]; meta?: Meta }> {
  const result = await apiRequest<PlanRequest[]>('/plan-requests', {
    token,
    query: params,
  })
  return { requests: result.data, meta: result.meta }
}

export async function listAllPlanRequests(token: string) {
  const first = await listPlanRequests(token, { page: 1, limit: PAGE_SIZE })
  const requests = [...first.requests]

  for (let page = 2; page <= (first.meta?.total_pages ?? 0); page += 1) {
    const next = await listPlanRequests(token, { page, limit: PAGE_SIZE })
    requests.push(...next.requests)
  }

  return { requests, meta: first.meta }
}

export async function confirmPlanRequestPayment(
  token: string,
  requestId: string,
  payload: ConfirmPlanRequestPaymentPayload,
  idempotencyKey: string,
) {
  const { data } = await apiRequest<PlanRequest>(
    `/plan-requests/${requestId}/confirm-payment`,
    {
      method: 'POST',
      token,
      body: payload,
      idempotencyKey,
    },
  )
  return data
}
