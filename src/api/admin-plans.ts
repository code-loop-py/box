import { apiRequest } from '@/api/client'
import type { CreatePlanPayload, Plan, UpdatePlanPayload } from '@/types/api'

export type ListPlansParams = {
  page?: number
  limit?: number
  q?: string
  is_active?: boolean
}

export async function listPlans(token: string, params: ListPlansParams = {}) {
  const result = await apiRequest<Plan[]>('/plans', { token, query: params })
  return { plans: result.data, meta: result.meta }
}

const MAX_PAGE_SIZE = 100

export async function listAllPlans(token: string, isActive?: boolean): Promise<Plan[]> {
  const first = await listPlans(token, { page: 1, limit: MAX_PAGE_SIZE, is_active: isActive })
  const pages = first.meta?.total_pages ?? 0
  const plans = [...first.plans]

  for (let page = 2; page <= pages; page += 1) {
    const next = await listPlans(token, {
      page,
      limit: MAX_PAGE_SIZE,
      is_active: isActive,
    })
    plans.push(...next.plans)
  }

  return plans
}

export async function createPlan(token: string, payload: CreatePlanPayload) {
  const { data } = await apiRequest<Plan>('/plans', {
    method: 'POST',
    token,
    body: payload,
  })
  return data
}

export async function updatePlan(token: string, planId: string, payload: UpdatePlanPayload) {
  const { data } = await apiRequest<Plan>(`/plans/${planId}`, {
    method: 'PATCH',
    token,
    body: payload,
  })
  return data
}

export async function deletePlan(token: string, planId: string) {
  const { data } = await apiRequest<{ plan_id: string; deleted: true }>(`/plans/${planId}`, {
    method: 'DELETE',
    token,
  })
  return data
}
