import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ConfirmPlanRequestPayment } from './confirm-plan-request-payment'
import type { PlanRequest } from '@/types/api'

const mocks = vi.hoisted(() => ({
  confirmPayment: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/actions/admin', () => ({
  confirmPlanRequestPaymentAction: mocks.confirmPayment,
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}))

vi.mock('@/lib/datetime', () => ({
  getBoxToday: () => '2026-12-13',
  formatCalendarDate: (date: string) => date,
}))

vi.mock('@/lib/admin-view', () => ({
  newIdempotencyKey: () => 'stable-payment-key',
}))

const request: PlanRequest = {
  request_id: 'request-1',
  user_id: 'athlete-1',
  plan_id: 'plan-1',
  plan_name: 'Plan mensual',
  requested_amount: 180000,
  requested_duration_days: 30,
  status: 'PENDING',
  membership_id: null,
  created_at: '2026-12-13T14:00:00.000Z',
}

describe('ConfirmPlanRequestPayment', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.confirmPayment.mockResolvedValue({ ok: true })
  })

  it('confirms the snapshot amount with a stable key and refreshes the table', async () => {
    const user = userEvent.setup()
    render(
      <ConfirmPlanRequestPayment
        request={request}
        athleteName="Lucía González"
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Registrar pago' }))
    expect(screen.getByRole('dialog')).toHaveTextContent('Lucía González')
    expect(screen.getByRole('dialog')).toHaveTextContent('Plan mensual')
    expect(screen.getByRole('dialog')).toHaveTextContent('$180.000')
    expect(screen.getByRole('dialog')).toHaveTextContent('30 días')
    expect(screen.getByRole('dialog')).toHaveTextContent('2027-01-11')

    await user.click(screen.getByRole('button', { name: 'Confirmar pago' }))

    await waitFor(() =>
      expect(mocks.confirmPayment).toHaveBeenCalledWith(
        'request-1',
        {
          start_date: '2026-12-13',
          payment_method: 'TRANSFER',
          notes: undefined,
        },
        'stable-payment-key',
      ),
    )
    expect(mocks.refresh).toHaveBeenCalledOnce()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('shows API conflicts and leaves the modal open for correction', async () => {
    const user = userEvent.setup()
    mocks.confirmPayment.mockResolvedValue({
      ok: false,
      code: 'PLAN_REQUEST_NOT_PENDING',
      message: 'La solicitud ya fue procesada.',
    })
    render(<ConfirmPlanRequestPayment request={request} />)

    await user.click(screen.getByRole('button', { name: 'Registrar pago' }))
    await user.click(screen.getByRole('button', { name: 'Confirmar pago' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'La solicitud ya fue procesada.',
    )
    expect(screen.getByRole('dialog')).toBeInTheDocument()
    expect(mocks.refresh).not.toHaveBeenCalled()
  })
})
