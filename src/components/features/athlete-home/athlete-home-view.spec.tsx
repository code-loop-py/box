import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError } from '@/api/client'
import { AthleteHomeView } from './athlete-home-view'

const mocks = vi.hoisted(() => ({
  createPlanRequest: vi.fn(),
  routerReplace: vi.fn(),
  useApiData: vi.fn(),
  useSession: vi.fn(),
}))

vi.mock('@/api/plan-requests', () => ({
  createPlanRequest: mocks.createPlanRequest,
  listMyPlanRequests: vi.fn(),
}))

vi.mock('@/api/plans', () => ({
  listAvailablePlans: vi.fn(),
}))

vi.mock('@/api/memberships', () => ({
  getMyMemberships: vi.fn(),
}))

vi.mock('@/components/providers/session-provider', () => ({
  useSession: mocks.useSession,
}))

vi.mock('@/hooks/use-api-data', () => ({
  useApiData: mocks.useApiData,
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.routerReplace }),
}))

const plan = {
  plan_id: 'plan-monthly',
  name: 'Mensual',
  benefits: 'Acceso libre y clases WOD',
  duration: 'MONTHLY' as const,
  duration_days: 30,
  base_price: 150000,
  promotion_name: 'Promo diciembre',
  discount_percentage: 10,
  promotion_valid_until: '2026-12-31',
  promotion_active: true,
  discount_amount: 15000,
  final_price: 135000,
  is_active: true,
  membership_count: 0,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
}

function renderHome(
  requests: Array<Record<string, unknown>> = [],
  plans = [plan],
) {
  mocks.useSession.mockReturnValue({
    token: 'athlete-token',
    user: { role: 'ATHLETE', full_name: 'Lucía González' },
  })
  mocks.useApiData.mockReturnValue({
    status: 'success',
    data: { plans, memberships: [], requests },
    reload: vi.fn(),
  })
  return render(<AthleteHomeView />)
}

describe('AthleteHomeView', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.createPlanRequest.mockResolvedValue({
      request_id: 'request-1',
      user_id: 'athlete-1',
      plan_id: plan.plan_id,
      plan_name: plan.name,
      requested_amount: plan.final_price,
      requested_duration_days: plan.duration_days,
      status: 'PENDING',
      membership_id: null,
      created_at: '2026-12-13T12:00:00.000Z',
    })
  })

  it('submits the selected plan only after confirmation and shows its pending status', async () => {
    const user = userEvent.setup()
    renderHome()

    expect(
      screen.getByRole('heading', { name: 'Tu único límite sos vos, Lucía.' }),
    ).toBeInTheDocument()
    expect(screen.getByText('$135.000')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Solicitar plan' }))
    expect(mocks.createPlanRequest).not.toHaveBeenCalled()
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

    await waitFor(() =>
      expect(mocks.createPlanRequest).toHaveBeenCalledWith(
        'athlete-token',
        { plan_id: plan.plan_id },
        expect.any(String),
      ),
    )
    expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Solicitud pendiente' })).toBeDisabled()
  })

  it('keeps the idempotency key when the request fails and the user retries', async () => {
    const user = userEvent.setup()
    mocks.createPlanRequest.mockRejectedValueOnce(
      new ApiError('SERVICE_UNAVAILABLE', 'No se pudo conectar con la API.', 503),
    )
    renderHome()

    await user.click(screen.getByRole('button', { name: 'Solicitar plan' }))
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('SERVICE_UNAVAILABLE')
    const firstKey = mocks.createPlanRequest.mock.calls[0]?.[2]

    await user.click(screen.getByRole('button', { name: 'Volver' }))
    await user.click(screen.getByRole('button', { name: 'Solicitar plan' }))
    await user.click(screen.getByRole('button', { name: 'Enviar solicitud' }))

    await waitFor(() => expect(mocks.createPlanRequest).toHaveBeenCalledTimes(2))
    expect(mocks.createPlanRequest.mock.calls[1]?.[2]).toBe(firstKey)
    expect(await screen.findByText('Solicitud enviada')).toBeInTheDocument()
  })

  it('keeps an existing pending request visible after loading the portal', () => {
    renderHome([
      {
        request_id: 'request-1',
        user_id: 'athlete-1',
        plan_id: plan.plan_id,
        plan_name: plan.name,
        requested_amount: plan.final_price,
        requested_duration_days: plan.duration_days,
        status: 'PENDING',
        membership_id: null,
        created_at: '2026-12-13T12:00:00.000Z',
      },
    ])

    expect(screen.getByRole('button', { name: 'Solicitud pendiente' })).toBeDisabled()
    expect(mocks.createPlanRequest).not.toHaveBeenCalled()
  })

  it('shows an explicit empty state when no active plans are available', () => {
    renderHome([], [])
    expect(screen.getByText('No hay planes disponibles por el momento')).toBeInTheDocument()
  })

  it('redirects ADMIN back to the administrative home', async () => {
    mocks.useSession.mockReturnValue({
      token: 'admin-token',
      user: { role: 'ADMIN', full_name: 'Admin' },
    })

    render(<AthleteHomeView />)

    await waitFor(() => expect(mocks.routerReplace).toHaveBeenCalledWith('/'))
    expect(mocks.useApiData).not.toHaveBeenCalled()
  })
})
