import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import { AdminMembershipMetrics } from './admin-membership-metrics'

afterEach(cleanup)

describe('AdminMembershipMetrics', () => {
  it('muestra las métricas derivadas del conjunto filtrado', () => {
    render(
      <AdminMembershipMetrics total={5} active={3} expired={2} totalAmount={1234} />,
    )

    expect(screen.getByText('3')).toBeInTheDocument()
    expect(screen.getByText('2')).toBeInTheDocument()
    expect(screen.getByText('5')).toBeInTheDocument()
    expect(screen.getByText('$1.234')).toBeInTheDocument()
    expect(screen.getByText('Membresías vigentes')).toBeInTheDocument()
    expect(screen.getByText('Membresías vencidas')).toBeInTheDocument()
    expect(screen.getByText('Pagos registrados')).toBeInTheDocument()
    expect(screen.getByText('Total cobrado')).toBeInTheDocument()
  })

  it('muestra cero cuando no hay membresías', () => {
    render(<AdminMembershipMetrics total={0} active={0} expired={0} totalAmount={0} />)

    expect(screen.getByText('$0')).toBeInTheDocument()
    expect(screen.getAllByText('0')).toHaveLength(3)
  })
})
