'use client'

import { addDays, format, parseISO } from 'date-fns'
import { CreditCardIcon } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { confirmPlanRequestPaymentAction } from '@/actions/admin'
import { DatePicker } from '@/components/ui/date-picker'
import { Modal } from '@/components/ui/modal'
import { SelectField } from '@/components/ui/select-field'
import { formatCalendarDate, getBoxToday } from '@/lib/datetime'
import { newIdempotencyKey } from '@/lib/admin-view'
import { formatCurrency } from '@/lib/membership-display'
import type { PaymentMethod, PlanRequest } from '@/types/api'

const PAYMENT_METHOD_OPTIONS = [
  { value: 'CASH', label: 'Efectivo' },
  { value: 'TRANSFER', label: 'Transferencia' },
  { value: 'CREDIT_CARD', label: 'Tarjeta de crédito' },
]

export function ConfirmPlanRequestPayment({
  request,
  athleteName,
}: {
  request: PlanRequest
  athleteName?: string
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [key, setKey] = useState(() => newIdempotencyKey())
  const [startDate, setStartDate] = useState(getBoxToday())
  const [method, setMethod] = useState<PaymentMethod>('TRANSFER')
  const [notes, setNotes] = useState('')
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<{ code: string; message: string } | null>(null)
  const [dateError, setDateError] = useState('')

  const endDate = startDate
    ? format(
        addDays(parseISO(startDate), request.requested_duration_days - 1),
        'yyyy-MM-dd',
      )
    : ''

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!startDate) {
      setDateError('Seleccioná la fecha de inicio.')
      return
    }

    setPending(true)
    setError(null)
    setDateError('')
    const result = await confirmPlanRequestPaymentAction(
      request.request_id,
      {
        start_date: startDate,
        payment_method: method,
        notes: notes.trim() || undefined,
      },
      key,
    )
    setPending(false)

    if (!result.ok) {
      setError({
        code: result.code ?? 'INTERNAL_ERROR',
        message: result.message ?? 'No se pudo registrar el pago.',
      })
      if (result.fields?.start_date) setDateError(result.fields.start_date)
      return
    }

    setOpen(false)
    router.refresh()
  }

  function close() {
    if (!pending) setOpen(false)
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(null)
          setOpen(true)
        }}
        className="inline-flex items-center gap-1.5 rounded-lg border border-brand/30 px-3 py-1.5 text-xs font-medium text-brand hover:bg-brand-soft"
      >
        <CreditCardIcon aria-hidden="true" className="size-3.5" />
        Registrar pago
      </button>
      <Modal open={open} title="Registrar pago de solicitud" onClose={close}>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="rounded-lg bg-zinc-50 p-4 text-sm">
            <p>
              <span className="font-medium">Atleta:</span>{' '}
              {athleteName ?? request.user_id}
            </p>
            <p className="mt-1">
              <span className="font-medium">Plan:</span> {request.plan_name}
            </p>
            <p className="mt-1">
              <span className="font-medium">Importe:</span>{' '}
              {formatCurrency(request.requested_amount)}
            </p>
            <p className="mt-1">
              <span className="font-medium">Duración:</span>{' '}
              {request.requested_duration_days} días
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium">
              Fecha de inicio
              <DatePicker
                name="start_date"
                label="Fecha de inicio"
                value={startDate}
                onValueChange={(next) => {
                  setStartDate(next)
                  setDateError('')
                }}
                error={dateError}
                required
              />
            </label>
            <div className="text-sm font-medium">
              Fecha de fin
              <p className="mt-2 flex h-10 items-center rounded-lg border bg-zinc-50 px-3 text-muted">
                {endDate ? formatCalendarDate(endDate) : 'Elegí una fecha de inicio'}
              </p>
              <p className="mt-1 text-xs text-muted">
                Calculada según la duración original del plan.
              </p>
            </div>
          </div>

          <SelectField
            label="Método de pago"
            name="payment_method"
            value={method}
            onValueChange={(next) => setMethod(next as PaymentMethod)}
            options={PAYMENT_METHOD_OPTIONS}
            required
          />

          <label className="block text-sm font-medium">
            Notas
            <textarea
              name="notes"
              rows={2}
              maxLength={1_000}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm"
            />
          </label>

          <p className="text-sm text-muted">
            Al confirmar, se registrará el pago, se activará la membresía y la
            solicitud dejará de estar pendiente.
          </p>

          {error && (
            <div
              role="alert"
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800"
            >
              <p>{error.message}</p>
              <p className="mt-1 font-mono text-xs">{error.code}</p>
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
            <button
              type="button"
              onClick={close}
              disabled={pending}
              className="rounded-lg border px-4 py-2.5 text-sm disabled:opacity-60"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white disabled:opacity-60"
            >
              {pending ? 'Confirmando…' : 'Confirmar pago'}
            </button>
          </div>
        </form>
      </Modal>
    </>
  )
}
