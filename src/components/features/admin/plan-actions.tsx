'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { deletePlanAction, updatePlanAction } from '@/actions/admin'
import { ConfirmDialog } from '@/components/features/admin/confirm-dialog'
import { PlanForm } from '@/components/features/admin/plan-form'
import { Button } from '@/components/ui/button'
import type { Plan } from '@/types/api'

export function PlanActions({ plan }: { plan: Plan }) {
  const router = useRouter()
  const [editing, setEditing] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState('')

  async function toggleActive() {
    setPending(true)
    setError('')
    const result = await updatePlanAction(plan.plan_id, { is_active: !plan.is_active })
    setPending(false)
    if (!result.ok) {
      setError(result.message ?? 'No se pudo actualizar el estado.')
      return
    }
    router.refresh()
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant="outline" onClick={() => setEditing(true)}>
        Editar
      </Button>
      <Button
        type="button"
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={toggleActive}
      >
        {pending ? 'Guardando…' : plan.is_active ? 'Desactivar' : 'Activar'}
      </Button>
      {plan.membership_count === 0 && (
        <Button
          type="button"
          size="sm"
          variant="destructive"
          onClick={() => setDeleting(true)}
        >
          Eliminar
        </Button>
      )}
      {error && <span role="alert" className="basis-full text-xs text-red-700">{error}</span>}
      {editing && <PlanForm open onClose={() => setEditing(false)} plan={plan} />}
      <ConfirmDialog
        open={deleting}
        title="Eliminar plan"
        description={`¿Eliminar el plan «${plan.name}»? Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar"
        onCancel={() => setDeleting(false)}
        onConfirm={() => deletePlanAction(plan.plan_id)}
        onSuccessNotice={() => router.refresh()}
      />
    </div>
  )
}
