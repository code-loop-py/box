import { apiRequest } from '@/api/client'
import type { Meta, PlanRequest } from '@/types/api'

const PAGE_SIZE = 100

export async function listMyPlanRequests(
  token: string,
): Promise<{ requests: PlanRequest[]; meta?: Meta }> {
  const first = await apiRequest<PlanRequest[]>('/plan-requests/me', {
    token,
    query: { page: 1, limit: PAGE_SIZE },
  })
  const requests = [...first.data]

  for (let page = 2; page <= (first.meta?.total_pages ?? 0); page += 1) {
    const next = await apiRequest<PlanRequest[]>('/plan-requests/me', {
      token,
      query: { page, limit: PAGE_SIZE },
    })
    requests.push(...next.data)
  }

  return { requests, meta: first.meta }
}

export async function createPlanRequest(
  token: string,
  payload: { plan_id: string },
  idempotencyKey: string,
): Promise<PlanRequest> {
  const { data } = await apiRequest<PlanRequest>('/plan-requests', {
    method: 'POST',
    token,
    body: payload,
    idempotencyKey,
  })
  return data
}
