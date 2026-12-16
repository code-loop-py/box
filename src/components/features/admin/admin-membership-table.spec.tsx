import { createElement } from 'react'
import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { AdminMembershipTable } from './admin-membership-table'
import type { Membership, Meta, PlanRequest } from '@/types/api'

vi.mock('next/link', () => ({
  default: ({
    href,
    children,
    ...props
  }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) =>
    createElement('a', { href, ...props }, children),
}))
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh: vi.fn() }) }))
vi.mock('@/actions/admin', () => ({
  updateMembershipStatusAction: vi.fn(),
  confirmPlanRequestPaymentAction: vi.fn(),
}))

afterEach(cleanup)

const membership: Membership = {
  membership_id: 'm-1',
  user_id: '12345678-aaaa-bbbb-cccc-123456789012',
  plan_id: null,
  plan_name: 'Mensual',
  amount_paid: 150000,
  start_date: '2026-12-01',
  end_date: '2026-12-31',
  status: 'CANCELLED',
  payment_method: 'CASH',
  notes: null,
  created_by: null,
  created_at: '2026-12-01T10:00:00Z',
}

const request: PlanRequest = {
  request_id: 'r-1',
  user_id: 'user-2',
  plan_id: 'plan-2',
  plan_name: 'Plan mensual',
  requested_amount: 180000,
  requested_duration_days: 30,
  status: 'PENDING',
  membership_id: null,
  created_at: '2026-12-13T14:00:00Z',
}

const meta: Meta = { page: 1, limit: 20, total: 1, total_pages: 1 }

describe('AdminMembershipTable', () => {
  it('muestra el nombre completo del atleta en lugar de su id', () => {
    render(
      <AdminMembershipTable
        entries={[{ kind: 'membership', membership }]}
        meta={meta}
        query={{}}
        userNames={{ [membership.user_id]: 'Camila Ruiz' }}
      />,
    )

    expect(screen.getByText('Camila Ruiz')).toBeInTheDocument()
    expect(screen.queryByText('12345678')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Camila Ruiz' })).toHaveAttribute(
      'href',
      `/admin/users?q=${encodeURIComponent('Camila Ruiz')}`,
    )
  })

  it('conserva el id abreviado cuando no se resuelve el nombre', () => {
    render(
      <AdminMembershipTable
        entries={[{ kind: 'membership', membership }]}
        meta={meta}
        query={{}}
        userNames={{}}
      />,
    )

    expect(screen.getByText('12345678')).toBeInTheDocument()
  })

  it('renders pending requests in the same table with a pending status', () => {
    render(
      <AdminMembershipTable
        entries={[
          { kind: 'request', request },
          { kind: 'membership', membership },
        ]}
        meta={{ ...meta, total: 2 }}
        query={{}}
        userNames={{ [membership.user_id]: 'Camila Ruiz', [request.user_id]: 'Jesús Medina' }}
      />,
    )

    expect(screen.getByRole('table')).toHaveTextContent('Jesús Medina')
    expect(screen.getByRole('table')).toHaveTextContent('Plan mensual')
    expect(screen.getByRole('table')).toHaveTextContent('$180.000')
    expect(screen.getByRole('table')).toHaveTextContent('Pendiente')
    expect(screen.getByRole('button', { name: 'Registrar pago' })).toBeInTheDocument()
    expect(screen.getByRole('table')).toHaveTextContent('Camila Ruiz')
    expect(screen.getByRole('table')).toHaveTextContent('Cancelada')
  })
})
