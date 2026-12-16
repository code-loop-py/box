import { apiRequest } from '@/api/client'
import type { Plan } from '@/types/api'

const PAGE_SIZE = 100

export async function listAvailablePlans(token: string): Promise<Plan[]> {
  const first = await apiRequest<Plan[]>('/plans/available', {
    token,
    query: { page: 1, limit: PAGE_SIZE },
  })
  const plans = [...first.data]

  for (let page = 2; page <= (first.meta?.total_pages ?? 0); page += 1) {
    const next = await apiRequest<Plan[]>('/plans/available', {
      token,
      query: { page, limit: PAGE_SIZE },
    })
    plans.push(...next.data)
  }

  return plans
}
