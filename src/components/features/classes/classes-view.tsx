'use client'

import { useSearchParams } from 'next/navigation'
import { getMyMemberships } from '@/api/memberships'
import { getWods } from '@/api/wods'
import { ClassList } from '@/components/features/classes/class-list'
import { ClassSkeleton } from '@/components/features/classes/class-skeleton'
import { useSession } from '@/components/providers/session-provider'
import { EmptyState } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import { resolveClassRange, toClassView } from '@/lib/class-view'
import { getDisplayName } from '@/lib/display'
import { getErrorMessage } from '@/lib/errors'
import { pickCurrent } from '@/lib/membership-view'
import type { Wod } from '@/types/api'

type ClassesData = {
  wods: Wod[]
  hasActiveMembership: boolean
}

export function ClassesView() {
  const { user } = useSession()
  const searchParams = useSearchParams()
  const range = resolveClassRange(
    searchParams.get('from') ?? undefined,
    searchParams.get('to') ?? undefined,
  )

  const state = useApiData<ClassesData>(async (token) => {
    const result = await getWods(token, {
      from: range.from,
      to: range.to,
      limit: 100,
    })

    // El chip del shell es decorativo; aquí sólo se decide si se puede reservar.
    let hasActiveMembership = false
    try {
      const { memberships } = await getMyMemberships(token)
      hasActiveMembership = pickCurrent(memberships)?.status === 'ACTIVE'
    } catch {
      hasActiveMembership = false
    }

    return { wods: result.wods, hasActiveMembership }
  }, [range.from, range.to])

  const displayName = getDisplayName(user.full_name, user.email)

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
          BOX · Agenda
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          Hola, {displayName}. Elegí tu próximo turno.
        </h1>
        <p className="mt-2 text-sm text-muted">
          Explorá los turnos disponibles y reservá tu lugar.
        </p>
      </div>

      {state.status === 'loading' ? (
        <ClassSkeleton />
      ) : state.status === 'error' ? (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 p-5 text-sm text-red-900"
        >
          <p className="font-semibold">No pudimos cargar la agenda</p>
          <p className="mt-1">{getErrorMessage(state.error.code, state.error.message)}</p>
          <p className="mt-2 font-mono text-xs opacity-75">
            {state.error.code}
            {state.error.requestId ? ` · ${state.error.requestId}` : ''}
          </p>
          <button
            type="button"
            onClick={state.reload}
            className="mt-4 inline-block rounded-lg bg-brand px-4 py-2 text-sm font-medium text-white"
          >
            Reintentar
          </button>
        </div>
      ) : state.data.wods.length === 0 ? (
        <EmptyState title="No hay turnos en este rango" />
      ) : (
        <ClassList
          classes={state.data.wods.map((wod) => toClassView(wod))}
          hasActiveMembership={state.data.hasActiveMembership}
          todayKey={range.today}
        />
      )}
    </div>
  )
}
