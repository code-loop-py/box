'use client'

import { useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { listPlans } from '@/api/admin-plans'
import { PlanForm } from '@/components/features/admin/plan-form'
import { PlansSkeleton } from '@/components/features/admin/plans-skeleton'
import { PlansTable } from '@/components/features/admin/plans-table'
import { Button } from '@/components/ui/button'
import { FilterSearch, FilterSelect, Filters } from '@/components/ui/filters'
import { PageHeader } from '@/components/ui/page-header'
import { EmptyState, ErrorPanel } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import { getErrorMessage } from '@/lib/errors'

function normalizeActive(value: string | null): boolean | undefined {
  if (value === 'true') return true
  if (value === 'false') return false
  return undefined
}

export function PlansView() {
  const searchParams = useSearchParams()
  const [creating, setCreating] = useState(false)
  const page = Math.max(1, Number(searchParams.get('page') ?? '1') || 1)
  const q = searchParams.get('q') || undefined
  const is_active = normalizeActive(searchParams.get('is_active'))
  const query = { q, is_active: is_active === undefined ? undefined : String(is_active) }

  const state = useApiData(
    (token) => listPlans(token, { page, limit: 20, q, is_active }),
    [page, q, is_active],
  )

  if (state.status === 'loading') return <PlansSkeleton />
  if (state.status === 'error') {
    return (
      <ErrorPanel
        code={state.error.code}
        message={getErrorMessage(state.error.code, state.error.message)}
        requestId={state.error.requestId}
      />
    )
  }

  return (
    <div>
      <PageHeader
        eyebrow="BOX · Planes"
        title="Planes y promociones"
        subtitle="Definí qué ofrecés, cuánto cuesta y qué beneficios incluye cada plan."
        actions={
          <Button type="button" onClick={() => setCreating(true)}>
            + Nuevo plan
          </Button>
        }
      />
      <Filters>
        <FilterSearch
          label="Buscar planes"
          placeholder="Buscar por nombre o beneficio"
          defaultValue={q ?? ''}
        />
        <FilterSelect
          name="is_active"
          label="Filtrar por estado"
          value={query.is_active}
          placeholder="Todos los estados"
          allLabel="Todos los estados"
          options={[
            { value: 'true', label: 'Activos' },
            { value: 'false', label: 'Inactivos' },
          ]}
          className="w-48"
        />
      </Filters>
      <div className="mt-6">
        {state.data.plans.length === 0 ? (
          <EmptyState
            title="No hay planes para este filtro"
            description="Creá un plan nuevo o probá con otra búsqueda."
          />
        ) : (
          <PlansTable plans={state.data.plans} meta={state.data.meta} query={query} />
        )}
      </div>
      {creating && <PlanForm open onClose={() => setCreating(false)} />}
    </div>
  )
}
