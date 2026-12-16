'use client'

import { Modal } from '@/components/ui/modal'
import { formatCurrency } from '@/lib/membership-display'
import { getErrorMessage } from '@/lib/errors'
import type { ApiError } from '@/api/client'
import type { Plan, PlanRequest } from '@/types/api'

export function PlanRequestModal({
  plan,
  submitting,
  error,
  createdRequest,
  onClose,
  onSubmit,
}: {
  plan: Plan | null
  submitting: boolean
  error: ApiError | null
  createdRequest: PlanRequest | null
  onClose: () => void
  onSubmit: () => void
}) {
  if (!plan) return null

  return (
    <Modal open title="Solicitar un plan" onClose={onClose}>
      {createdRequest ? (
        <div>
          <p className="font-semibold">Solicitud enviada</p>
          <p className="mt-2 text-sm leading-6 text-muted">
            Tu solicitud para <strong>{createdRequest.plan_name}</strong> quedó pendiente de
            confirmación del equipo. No se realizó ningún cobro ni se activó una membresía.
          </p>
          <p className="mt-3 text-sm">
            Importe solicitado: <strong>{formatCurrency(createdRequest.requested_amount)}</strong>
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-6 w-full rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white"
          >
            Entendido
          </button>
        </div>
      ) : (
        <div>
          <p className="text-sm leading-6 text-muted">
            Vas a enviar una solicitud para el plan <strong>{plan.name}</strong> por{' '}
            <strong>{formatCurrency(plan.final_price)}</strong>.
          </p>
          <p className="mt-3 text-sm leading-6 text-muted">
            El equipo del box confirmará los siguientes pasos. Enviar la solicitud no realiza un
            cobro ni activa tu membresía.
          </p>

          {error && (
            <div
              role="alert"
              className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-900"
            >
              <p>{getErrorMessage(error.code, error.message)}</p>
              <p className="mt-1 font-mono text-xs">
                {error.code}
                {error.requestId ? ` · ${error.requestId}` : ''}
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="rounded-lg border px-4 py-2.5 text-sm font-medium disabled:opacity-60"
            >
              Volver
            </button>
            <button
              type="button"
              onClick={onSubmit}
              disabled={submitting}
              className="rounded-lg bg-brand px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Enviando…' : 'Enviar solicitud'}
            </button>
          </div>
        </div>
      )}
    </Modal>
  )
}
