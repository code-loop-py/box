import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { RegisterPaymentForm } from './register-payment-form'
import type { Plan, PlanDuration } from '@/types/api'

const mocks = vi.hoisted(() => ({
  createMembershipAction: vi.fn(),
  refresh: vi.fn(),
}))

vi.mock('@/actions/admin', () => ({
  createMembershipAction: mocks.createMembershipAction,
}))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ refresh: mocks.refresh }),
}))

const users = [
  {
    user_id: 'u-1',
    full_name: 'Camila Ruiz',
    email: 'camila@box-core.test',
  },
]

const plans: Plan[] = [
  ['p-monthly', 'Mensual', 'MONTHLY', 140_000, 30],
  ['p-biweekly', 'Quincenal', 'BIWEEKLY', 70_000, 15],
  ['p-weekly', 'Semanal', 'WEEKLY', 45_000, 7],
  ['p-daily', 'Por día', 'DAILY', 20_000, 1],
].map(([plan_id, name, duration, amount, duration_days]) => ({
  plan_id: String(plan_id),
  name: String(name),
  benefits: null,
  duration: String(duration) as PlanDuration,
  duration_days: Number(duration_days),
  base_price: Number(amount),
  promotion_name: null,
  discount_percentage: null,
  promotion_valid_until: null,
  promotion_active: false,
  discount_amount: 0,
  final_price: Number(amount),
  is_active: true,
  membership_count: 0,
  created_at: '',
  updated_at: '',
}))

afterEach(cleanup)

beforeEach(() => {
  let counter = 0
  vi.stubGlobal('crypto', { randomUUID: () => `key-${++counter}` })
  mocks.createMembershipAction.mockReset()
  mocks.refresh.mockReset()
})

afterEach(() => {
  vi.unstubAllGlobals()
})

function renderForm(onClose = vi.fn()) {
  render(<RegisterPaymentForm open onClose={onClose} users={users} plans={plans} />)
  return { onClose, form: document.querySelector('form') as HTMLFormElement }
}

async function fillValidForm(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('combobox', { name: 'Atleta' }))
  await user.click(await screen.findByRole('option', { name: /Camila Ruiz/ }))
  await user.click(screen.getByRole('combobox', { name: 'Plan' }))
  await user.click(await screen.findByRole('option', { name: /Mensual/ }))
  await user.click(screen.getByRole('button', { name: /^Desde:/ }))
  await user.click(screen.getByRole('button', { name: /Hoy,/ }))
  await user.click(screen.getByRole('button', { name: /^Hasta:/ }))
  await user.click(screen.getByRole('button', { name: /Hoy,/ }))
}

async function submit(form: HTMLFormElement) {
  fireEvent.submit(form)
  await waitFor(() => expect(mocks.createMembershipAction).toHaveBeenCalled())
}

describe('RegisterPaymentForm', () => {
  it('reutiliza la Idempotency-Key en dos envíos y la regenera tras el conflicto confirmado', async () => {
    const user = userEvent.setup()
    mocks.createMembershipAction
      .mockResolvedValueOnce({
        ok: false,
        code: 'SERVICE_UNAVAILABLE',
        message: 'No se pudo conectar con la API.',
      })
      .mockResolvedValueOnce({
        ok: false,
        code: 'IDEMPOTENCY_CONFLICT',
        message: 'La clave de idempotencia ya se usó con otros datos.',
      })
      .mockResolvedValueOnce({ ok: true })

    const { form, onClose } = renderForm()
    await fillValidForm(user)
    expect(screen.getByRole('textbox', { name: 'Importe a cobrar' })).toHaveValue('$140.000')

    await submit(form)
    await waitFor(() =>
      expect(mocks.createMembershipAction).toHaveBeenCalledTimes(1),
    )
    expect(mocks.createMembershipAction.mock.calls[0]?.[0]).toMatchObject({
      plan_id: 'p-monthly',
    })
    expect(mocks.createMembershipAction.mock.calls[0]?.[0]).not.toHaveProperty('amount_paid')
    expect(mocks.createMembershipAction.mock.calls[0]?.[0]).not.toHaveProperty('plan_name')

    // Reintento de red: la intención es la misma, la clave no cambia.
    fireEvent.submit(form)
    await waitFor(() => expect(mocks.createMembershipAction).toHaveBeenCalledTimes(2))
    expect(mocks.createMembershipAction.mock.calls.map((call) => call[1])).toEqual([
      'key-1',
      'key-1',
    ])
    const regenerate = await screen.findByRole('button', {
      name: 'Generar nueva clave y reintentar',
    })

    // Sólo después de confirmar el conflicto se crea una nueva clave.
    fireEvent.click(regenerate)
    expect(
      screen.queryByRole('button', { name: 'Generar nueva clave y reintentar' }),
    ).not.toBeInTheDocument()

    fireEvent.submit(form)
    await waitFor(() => expect(mocks.createMembershipAction).toHaveBeenCalledTimes(3))
    expect(mocks.createMembershipAction.mock.calls.map((call) => call[1])).toEqual([
      'key-1',
      'key-1',
      'key-2',
    ])
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(mocks.refresh).toHaveBeenCalledTimes(1)
  })

  it('decide por code/fields, no por el texto de message', async () => {
    const user = userEvent.setup()
    mocks.createMembershipAction.mockResolvedValueOnce({
      ok: false,
      code: 'VALIDATION_ERROR',
      message: 'La clave de idempotencia ya se usó con otros datos.',
      fields: { plan_id: 'Seleccioná un plan válido.' },
    })

    const { form } = renderForm()
    await fillValidForm(user)
    fireEvent.submit(form)

    expect(
      await screen.findByText('Seleccioná un plan válido.'),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('combobox', { name: 'Plan' }),
    ).toHaveAttribute('aria-invalid', 'true')
    expect(
      screen.queryByRole('button', { name: 'Generar nueva clave y reintentar' }),
    ).not.toBeInTheDocument()
    expect(mocks.createMembershipAction.mock.calls[0]?.[1]).toBe('key-1')
  })

  it('no envía el formulario sin atleta y muestra el error', async () => {
    const { form } = renderForm()

    fireEvent.submit(form)

    expect(await screen.findByText('Seleccioná un atleta.')).toBeInTheDocument()
    expect(mocks.createMembershipAction).not.toHaveBeenCalled()
  })

  it('no envía el formulario sin fechas y muestra los errores de fecha', async () => {
    const user = userEvent.setup()
    const { form } = renderForm()

    await user.click(screen.getByRole('combobox', { name: 'Atleta' }))
    await user.click(await screen.findByRole('option', { name: /Camila Ruiz/ }))
    await user.click(screen.getByRole('combobox', { name: 'Plan' }))
    await user.click(await screen.findByRole('option', { name: /Mensual/ }))
    fireEvent.submit(form)

    expect(await screen.findAllByText('Seleccioná una fecha.')).toHaveLength(2)
    expect(mocks.createMembershipAction).not.toHaveBeenCalled()
  })

  it('actualiza el importe al cambiar el plan', async () => {
    const user = userEvent.setup()
    renderForm()

    const planSelect = screen.getByRole('combobox', { name: 'Plan' })
    const amountInput = screen.getByRole('textbox', { name: 'Importe a cobrar' })
    const plans = [
      ['Mensual', '$140.000'],
      ['Quincenal', '$70.000'],
      ['Semanal', '$45.000'],
      ['Por día', '$20.000'],
    ]

    for (const [plan, amount] of plans) {
      await user.click(planSelect)
      await user.click(await screen.findByRole('option', { name: new RegExp(plan) }))
      expect(amountInput).toHaveValue(amount)
    }
  })

  it('no envía el formulario sin un plan seleccionado', async () => {
    const user = userEvent.setup()
    const { form } = renderForm()
    await user.click(screen.getByRole('combobox', { name: 'Atleta' }))
    await user.click(await screen.findByRole('option', { name: /Camila Ruiz/ }))

    fireEvent.submit(form)

    expect(await screen.findByText('Seleccioná un plan activo.')).toBeInTheDocument()
    expect(mocks.createMembershipAction).not.toHaveBeenCalled()
  })
})
