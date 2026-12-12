'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createPlanAction, updatePlanAction } from '@/actions/admin'
import { DatePicker } from '@/components/ui/date-picker'
import { Modal } from '@/components/ui/modal'
import { SelectField } from '@/components/ui/select-field'
import { getErrorMessage } from '@/lib/errors'
import { estimatePlanPrice, getBoxToday, PLAN_DURATION_OPTIONS } from '@/lib/plans'
import { formatCurrency } from '@/lib/membership-display'
import type { CreatePlanPayload, Plan, PlanDuration } from '@/types/api'

export function PlanForm({
  open,
  onClose,
  plan,
}: {
  open: boolean
  onClose: () => void
  plan?: Plan
}) {
  const router = useRouter()
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<{ code: string; message: string; requestId?: string } | null>(null)
  const [fields, setFields] = useState<Record<string, string>>({})
  const [duration, setDuration] = useState<PlanDuration>(plan?.duration ?? 'MONTHLY')
  const [basePrice, setBasePrice] = useState(plan?.base_price ?? 0)
  const [discount, setDiscount] = useState(plan?.discount_percentage ?? '')
  const [validUntil, setValidUntil] = useState(plan?.promotion_valid_until ?? '')

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const promotionName = String(form.get('promotion_name') ?? '').trim()
    const discountValue = String(form.get('discount_percentage') ?? '').trim()
    const promotionDate = validUntil.trim()
    const discountNumber = discountValue ? Number(discountValue) : null
    const payload: CreatePlanPayload = {
      name: String(form.get('name') ?? '').trim(),
      benefits: String(form.get('benefits') ?? '').trim() || null,
      duration,
      base_price: Number(form.get('base_price')),
      promotion_name: promotionName || null,
      discount_percentage: discountNumber,
      promotion_valid_until: promotionDate || null,
    }

    setPending(true)
    setError(null)
    setFields({})
    const result = plan
      ? await updatePlanAction(plan.plan_id, payload)
      : await createPlanAction(payload)
    setPending(false)

    if (!result.ok) {
      const nextFields = { ...(result.fields ?? {}) }
      if (result.code === 'PLAN_NAME_TAKEN') nextFields.name = result.message ?? 'Nombre duplicado.'
      if (result.code === 'PLAN_INVALID_PROMOTION') {
        nextFields.promotion_name = result.message ?? 'Revisá los datos de la promoción.'
      }
      setFields(nextFields)
      setError({
        code: result.code ?? 'INTERNAL_ERROR',
        message: result.message ?? 'No se pudo guardar el plan.',
        requestId: result.requestId,
      })
      return
    }

    onClose()
    router.refresh()
  }

  const estimatedPrice = estimatePlanPrice(
    Number(basePrice),
    discount === '' ? undefined : Number(discount),
    validUntil || undefined,
  )
  const discountIsActive =
    discount !== '' && validUntil !== '' && validUntil >= getBoxToday() && Number(discount) > 0
  const estimatedDiscount = discountIsActive
    ? Math.max(0, Number((Number(basePrice) - estimatedPrice).toFixed(2)))
    : 0

  return (
    <Modal open={open} title={plan ? 'Editar plan' : 'Nuevo plan'} onClose={onClose}>
      <form className="space-y-4" onSubmit={handleSubmit}>
        <Field label="Nombre del plan" name="name" defaultValue={plan?.name} error={fields.name} required />
        <Field
          label="Beneficios"
          name="benefits"
          defaultValue={plan?.benefits ?? ''}
          error={fields.benefits}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <SelectField
            label="Duración"
            name="duration"
            value={duration}
            onValueChange={(value) => setDuration(value as PlanDuration)}
            options={[...PLAN_DURATION_OPTIONS]}
          />
          <Field
            label="Precio base"
            name="base_price"
            type="number"
            min="0.01"
            max="1000000"
            step="0.01"
            defaultValue={plan?.base_price ?? ''}
            error={fields.base_price}
            required
            onChange={(event) => setBasePrice(Number(event.currentTarget.value))}
          />
        </div>
        <div className="rounded-lg border bg-brand-soft/40 p-3 text-sm">
          <div className="flex flex-wrap justify-between gap-2">
            <span className="text-muted">Precio base</span>
            <span>{formatCurrency(Number(basePrice) || 0)}</span>
          </div>
          {discountIsActive && (
            <div className="mt-1 flex flex-wrap justify-between gap-2">
              <span className="text-muted">Descuento estimado</span>
              <span>-{formatCurrency(estimatedDiscount)}</span>
            </div>
          )}
          <div className="mt-2 flex flex-wrap justify-between gap-2 border-t pt-2">
            <span className="font-medium">Precio final estimado</span>
            <strong>{formatCurrency(estimatedPrice)}</strong>
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Nombre de la promoción"
            name="promotion_name"
            defaultValue={plan?.promotion_name ?? ''}
            error={fields.promotion_name}
          />
          <Field
            label="Descuento (%)"
            name="discount_percentage"
            type="number"
            min="0.01"
            max="99.99"
            step="0.01"
            defaultValue={plan?.discount_percentage ?? ''}
            error={fields.discount_percentage}
            onChange={(event) => setDiscount(event.currentTarget.value)}
          />
        </div>
        <div className="block text-sm font-medium">
          <span>Vigencia de la promoción</span>
          <DatePicker
            name="promotion_valid_until"
            label="Vigencia de la promoción"
            value={validUntil}
            onValueChange={setValidUntil}
            error={fields.promotion_valid_until}
          />
        </div>

        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-800">
            [{error.code}] {getErrorMessage(error.code, error.message)}
            {error.requestId && <span className="mt-1 block font-mono text-xs">{error.requestId}</span>}
          </p>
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
            {pending ? 'Guardando…' : plan ? 'Guardar cambios' : 'Crear plan'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function Field({
  label,
  name,
  error,
  type = 'text',
  required,
  defaultValue,
  ...props
}: {
  label: string
  name: string
  error?: string
  type?: string
  required?: boolean
  defaultValue?: string | number
} & Omit<React.InputHTMLAttributes<HTMLInputElement>, 'name' | 'defaultValue'>) {
  return (
    <label className="block text-sm font-medium">
      {label}
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        aria-invalid={Boolean(error)}
        className="mt-2 w-full rounded-lg border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
        {...props}
      />
      {error && <span className="mt-1 block text-xs text-red-700">{error}</span>}
    </label>
  )
}
