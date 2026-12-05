'use client'

import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { createMembershipAction } from '@/actions/admin'
import { DatePicker } from '@/components/ui/date-picker'
import { Modal } from '@/components/ui/modal'
import { SelectField } from '@/components/ui/select-field'
import { newIdempotencyKey } from '@/lib/admin-view'
import { MEMBERSHIP_PLANS } from '@/lib/constants'
import type { PaymentMethod } from '@/types/api'

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Efectivo' },
  { value: 'TRANSFER', label: 'Transferencia' },
  { value: 'CREDIT_CARD', label: 'Tarjeta de crédito' },
]

export function RegisterPaymentForm({
  open,
  onClose,
  users,
}: {
  open: boolean
  onClose: () => void
  users: Array<{ user_id: string; full_name: string; email: string }>
}) {
  const router = useRouter()
  const [key, setKey] = useState(() => newIdempotencyKey())
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<{ message: string; code?: string } | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [userId, setUserId] = useState('')
  const [planName, setPlanName] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const selectedPlan = MEMBERSHIP_PLANS.find((plan) => plan.name === planName)
  const amountLabel = selectedPlan
    ? new Intl.NumberFormat('es-PY', { maximumFractionDigits: 0 }).format(selectedPlan.amount)
    : ''

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!userId || !selectedPlan) {
      setFields({
        ...(!userId ? { user_id: 'Seleccioná un atleta.' } : {}),
        ...(!selectedPlan ? { plan_name: 'Seleccioná un plan.' } : {}),
      })
      return
    }
    if (!startDate || !endDate) {
      setFields({
        ...(!startDate ? { start_date: 'Seleccioná una fecha.' } : {}),
        ...(!endDate ? { end_date: 'Seleccioná una fecha.' } : {}),
      })
      return
    }
    setPending(true)
    setError(null)
    setFields({})

    const result = await createMembershipAction(
      {
        user_id: String(form.get('user_id') ?? ''),
        plan_name: selectedPlan.name,
        amount_paid: selectedPlan.amount,
        start_date: String(form.get('start_date') ?? ''),
        end_date: String(form.get('end_date') ?? ''),
        payment_method: method,
        notes: String(form.get('notes') || '') || undefined,
      },
      key,
    )

    setPending(false)
    if (!result.ok) {
      setError({ message: result.message ?? 'No se pudo registrar el pago.', code: result.code })
      setFields(result.fields ?? {})
      return
    }
    setKey(newIdempotencyKey())
    onClose()
    router.refresh()
  }

  return (
    <Modal open={open} title="Registrar pago" onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <SelectField
          label="Atleta"
          name="user_id"
          value={userId}
          onValueChange={setUserId}
          options={users.map((user) => ({
            value: user.user_id,
            label: `${user.full_name} · ${user.email}`,
          }))}
          placeholder="Seleccionar atleta"
          error={fields.user_id}
          required
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Plan"
            name="plan_name"
            value={planName}
            onValueChange={(next) => {
              setPlanName(next)
              setFields((current) => ({ ...current, plan_name: '', amount_paid: '' }))
            }}
            options={MEMBERSHIP_PLANS.map((plan) => ({
              value: plan.name,
              label: plan.name,
            }))}
            placeholder="Seleccionar plan"
            error={fields.plan_name}
            required
          />
          <div>
            <Input
              label="Importe"
              type="text"
              value={amountLabel}
              readOnly
              error={fields.amount_paid}
            />
            <input type="hidden" name="amount_paid" value={selectedPlan?.amount ?? ''} />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-medium">
            Desde
            <DatePicker
              name="start_date"
              label="Desde"
              value={startDate}
              onValueChange={(next) => {
                setStartDate(next)
                setFields((current) => ({ ...current, start_date: '' }))
              }}
              error={fields.start_date}
              required
            />
          </label>
          <label className="block text-sm font-medium">
            Hasta
            <DatePicker
              name="end_date"
              label="Hasta"
              value={endDate}
              onValueChange={(next) => {
                setEndDate(next)
                setFields((current) => ({ ...current, end_date: '' }))
              }}
              error={fields.end_date}
              required
            />
          </label>
        </div>
        <SelectField
          label="Método de pago"
          name="payment_method"
          value={method}
          onValueChange={(next) => setMethod(next as PaymentMethod)}
          options={PAYMENT_METHOD_OPTIONS}
        />
        <label className="block text-sm font-medium">
          Notas
          <textarea name="notes" rows={2} className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm" />
        </label>

        {error && (
          <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            <p>{error.message}</p>
            {error.code === 'IDEMPOTENCY_CONFLICT' && (
              <button
                type="button"
                onClick={() => {
                  setKey(newIdempotencyKey())
                  setError(null)
                }}
                className="mt-2 underline"
              >
                Generar nueva clave y reintentar
              </button>
            )}
          </div>
        )}

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2.5 text-sm">
            Cancelar
          </button>
          <button
            type="submit"
            disabled={pending}
            className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
          >
            {pending ? 'Guardando…' : 'Registrar pago'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Input({
  label,
  error,
  ...props
}: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        aria-invalid={Boolean(error)}
        className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400 read-only:bg-zinc-50"
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  )
}
