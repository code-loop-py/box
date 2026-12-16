import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  confirmPlanRequestPayment,
  listAllPlanRequests,
  listPlanRequests,
} from './admin-plan-requests'

const mocks = vi.hoisted(() => ({
  apiRequest: vi.fn(),
}))

vi.mock('@/api/client', () => ({
  apiRequest: mocks.apiRequest,
}))

describe('listPlanRequests', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('requests a paginated admin list and returns its metadata', async () => {
    const request = {
      request_id: 'request-1',
      user_id: 'user-1',
      plan_id: 'plan-1',
      plan_name: 'Mensual',
      requested_amount: 140000,
      requested_duration_days: 30,
      status: 'PENDING' as const,
      membership_id: null,
      created_at: '2026-12-13T14:00:00.000Z',
    }
    const meta = { page: 2, limit: 20, total: 25, total_pages: 2 }
    mocks.apiRequest.mockResolvedValue({ data: [request], meta })

    await expect(listPlanRequests('admin-token', { page: 2, limit: 20 })).resolves.toEqual({
      requests: [request],
      meta,
    })
    expect(mocks.apiRequest).toHaveBeenCalledWith('/plan-requests', {
      token: 'admin-token',
      query: { page: 2, limit: 20 },
    })
  })

  it('combines all pages for the unified membership table', async () => {
    const firstRequest = {
      request_id: 'request-1',
      user_id: 'user-1',
      plan_id: 'plan-1',
      plan_name: 'Mensual',
      requested_amount: 140000,
      requested_duration_days: 30,
      status: 'PENDING' as const,
      membership_id: null,
      created_at: '2026-12-13T14:00:00.000Z',
    }
    const secondRequest = { ...firstRequest, request_id: 'request-2' }
    mocks.apiRequest
      .mockResolvedValueOnce({
        data: [firstRequest],
        meta: { page: 1, limit: 100, total: 101, total_pages: 2 },
      })
      .mockResolvedValueOnce({
        data: [secondRequest],
        meta: { page: 2, limit: 100, total: 101, total_pages: 2 },
      })

    await expect(listAllPlanRequests('admin-token')).resolves.toEqual({
      requests: [firstRequest, secondRequest],
      meta: { page: 1, limit: 100, total: 101, total_pages: 2 },
    })
    expect(mocks.apiRequest).toHaveBeenCalledTimes(2)
  })

  it('confirms payment with the request snapshot endpoint and idempotency key', async () => {
    const approved = {
      request_id: 'request-1',
      user_id: 'user-1',
      plan_id: 'plan-1',
      plan_name: 'Mensual',
      requested_amount: 140000,
      requested_duration_days: 30,
      status: 'APPROVED' as const,
      membership_id: 'membership-1',
      created_at: '2026-12-13T14:00:00.000Z',
    }
    mocks.apiRequest.mockResolvedValue({ data: approved })

    await expect(
      confirmPlanRequestPayment(
        'admin-token',
        'request-1',
        { start_date: '2026-12-13', payment_method: 'TRANSFER' },
        'stable-key',
      ),
    ).resolves.toEqual(approved)
    expect(mocks.apiRequest).toHaveBeenCalledWith(
      '/plan-requests/request-1/confirm-payment',
      {
        method: 'POST',
        token: 'admin-token',
        body: { start_date: '2026-12-13', payment_method: 'TRANSFER' },
        idempotencyKey: 'stable-key',
      },
    )
  })
})
