import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { MembershipStatusSelect } from './membership-status-select'

const mocks = vi.hoisted(() => ({
  updateMembershipStatusAction: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/actions/admin', () => ({
  updateMembershipStatusAction: mocks.updateMembershipStatusAction,
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}))

afterEach(() => {
  cleanup()
  mocks.updateMembershipStatusAction.mockReset()
  mocks.refresh.mockReset()
})

describe('MembershipStatusSelect', () => {
  it('muestra una sola etiqueta después de cambiar el estado', async () => {
    const user = userEvent.setup()
    mocks.updateMembershipStatusAction.mockResolvedValue({ ok: true })

    render(<MembershipStatusSelect membershipId="membership-1" status="ACTIVE" />)

    await user.click(screen.getByRole('combobox', { name: 'Cambiar estado de la membresía' }))
    await user.click(await screen.findByRole('option', { name: 'Congelada' }))

    await waitFor(() => {
      expect(mocks.updateMembershipStatusAction).toHaveBeenCalledWith(
        'membership-1',
        'FROZEN',
      )
    })
    expect(
      screen.getByRole('combobox', { name: 'Cambiar estado de la membresía' }),
    ).toHaveTextContent(/^Congelada$/)
    expect(mocks.refresh).toHaveBeenCalledOnce()

    await user.click(screen.getByRole('combobox', { name: 'Cambiar estado de la membresía' }))
    expect(screen.getAllByRole('option', { name: 'Congelada' })).toHaveLength(1)
  })

  it('conserva el estado actual si la acción falla', async () => {
    const user = userEvent.setup()
    mocks.updateMembershipStatusAction.mockResolvedValue({
      ok: false,
      message: 'No se pudo cambiar el estado.',
    })

    render(<MembershipStatusSelect membershipId="membership-1" status="ACTIVE" />)

    await user.click(screen.getByRole('combobox', { name: 'Cambiar estado de la membresía' }))
    await user.click(await screen.findByRole('option', { name: 'Congelada' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'No se pudo cambiar el estado.',
    )
    expect(
      screen.getByRole('combobox', { name: 'Cambiar estado de la membresía' }),
    ).toHaveTextContent(/^Activa$/)
  })
})
