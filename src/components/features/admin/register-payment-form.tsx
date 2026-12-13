'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useState } from 'react'
import { createMembershipAction } from '@/actions/admin'
import { listUsers } from '@/api/admin-users'
import { DatePicker } from '@/components/ui/date-picker'
import { Modal } from '@/components/ui/modal'
import { AsyncSelectField } from '@/components/ui/async-select'
import { SelectField } from '@/components/ui/select-field'
import { newIdempotencyKey } from '@/lib/admin-view'
import { getClientToken } from '@/lib/client-session'
import { formatCurrency } from '@/lib/membership-display'
import type { PaymentMethod, Plan } from '@/types/api'

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Efectivo' },
  { value: 'TRANSFER', label: 'Transferencia' },
  { value: 'CREDIT_CARD', label: 'Tarjeta de crédito' },
]

type UserOption = { user_id: string; full_name: string; email: string }

export function RegisterPaymentForm({
  open,
  onClose,
  users,
  plans,
}: {
  open: boolean
  onClose: () => void
  users?: UserOption[]
  plans: Plan[]
}) {
  const router = useRouter()
  const [key, setKey] = useState(() => newIdempotencyKey())
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<{ message: string; code?: string } | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [userId, setUserId] = useState('')
  const [userLabel, setUserLabel] = useState('')
  const [planId, setPlanId] = useState('')
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const selectedPlan = plans.find((plan) => plan.plan_id === planId)
  const amountLabel = selectedPlan ? formatCurrency(selectedPlan.final_price) : ''

  const staticUserOptions = users?.map((user) => ({
    value: user.user_id,
    label: `${user.full_name} — ${user.email}`,
  }))

  const loadUserOptions = useCallback(async (query: string) => {
    const token = getClientToken()
    if (!token) return []
    const result = await listUsers(token, {
      q: query || undefined,
      limit: 20,
      is_active: true,
    })
    return result.users.map((user) => ({
      value: user.user_id,
      label: `${user.full_name} — ${user.email}`,
    }))
  }, [])

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!userId || !selectedPlan) {
      setFields({
        ...(!userId ? { user_id: 'Seleccioná un atleta.' } : {}),
        ...(!selectedPlan ? { plan_id: 'Seleccioná un plan activo.' } : {}),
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
        plan_id: String(form.get('plan_id') ?? ''),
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
      const nextFields = { ...(result.fields ?? {}) }
      if (result.code === 'PLAN_INACTIVE' || result.code === 'PLAN_NOT_FOUND') {
        nextFields.plan_id = result.message ?? 'Actualizá el plan seleccionado.'
      }
      setFields(nextFields)
      return
    }
    setKey(newIdempotencyKey())
    onClose()
    router.refresh()
  }

  return (
    <Modal open={open} title="Registrar pago" onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <AsyncSelectField
          label="Atleta"
          name="user_id"
          value={userId}
          onValueChange={(next) => {
            setUserId(next)
            if (!next) setUserLabel('')
          }}
          options={staticUserOptions}
          loadOptions={staticUserOptions ? undefined : loadUserOptions}
          selectedLabel={userLabel}
          placeholder="Seleccionar atleta"
          searchPlaceholder="Buscar por nombre o email..."
          emptyMessage="No se encontraron atletas."
          error={fields.user_id}
          required
        />
        {plans.length === 0 && (
          <p role="status" className="text-sm text-amber-800">
            No hay planes activos. Configurá un plan antes de registrar pagos.
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Plan"
            name="plan_id"
            value={planId}
            onValueChange={(next) => {
              setPlanId(next)
              setFields((current) => ({ ...current, plan_id: '' }))
            }}
            options={plans.map((plan) => ({
              value: plan.plan_id,
              label: `${plan.name} · ${formatCurrency(plan.final_price)}`,
            }))}
            placeholder="Seleccionar plan"
            error={fields.plan_id}
            required
          />
          <div>
            <Input
              label="Importe a cobrar"
              type="text"
              value={amountLabel}
              placeholder="Se calcula según el plan"
              readOnly
            />
            {selectedPlan?.promotion_active && (
              <p className="mt-1 text-xs text-muted">
                Promoción {selectedPlan.promotion_name}: precio base {formatCurrency(selectedPlan.base_price)}
              </p>
            )}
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
