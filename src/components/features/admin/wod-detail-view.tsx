'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { getWodById, listCoaches } from '@/api/admin-wods'
import { getWodRoster } from '@/api/admin-bookings'
import { WodDetail } from '@/components/features/admin/wod-detail'
import { ErrorPanel } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import { getErrorMessage } from '@/lib/errors'

type WodDetailData = {
  wod: Awaited<ReturnType<typeof getWodById>>
  roster: Awaited<ReturnType<typeof getWodRoster>>
  coachNames: Awaited<ReturnType<typeof listCoaches>>
}

async function loadWodDetail(token: string, wodId: string): Promise<WodDetailData> {
  const [wod, roster, coachNames] = await Promise.all([
    getWodById(token, wodId),
    getWodRoster(token, wodId),
    listCoaches(token),
  ])
  return { wod, roster, coachNames }
}

export function WodDetailView() {
  const params = useParams<{ wodId: string }>()
  const wodId = typeof params.wodId === 'string' ? params.wodId : params.wodId?.[0]
  const state = useApiData(
    (token) => loadWodDetail(token, wodId ?? ''),
    [wodId],
  )

  if (state.status === 'loading') {
    return <div className="h-96 animate-pulse rounded-xl bg-surface" />
  }

  if (state.status === 'error') {
    if (state.error.code === 'WOD_NOT_FOUND') return <WodNotFound />
    return (
      <div>
        <ErrorPanel
          code={state.error.code}
          message={getErrorMessage(state.error.code, state.error.message)}
          requestId={state.error.requestId}
        />
        <button
          type="button"
          onClick={state.reload}
          className="mt-5 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
        >
          Reintentar
        </button>
      </div>
    )
  }

  const { wod, roster, coachNames } = state.data
  const coaches = Array.from(coachNames, ([user_id, full_name]) => ({
    user_id,
    full_name,
  }))

  return (
    <WodDetail
      wod={wod}
      roster={roster}
      coachName={wod.coach_id ? (coachNames.get(wod.coach_id) ?? 'Sin asignar') : 'Sin asignar'}
      coaches={coaches}
    />
  )
}

function WodNotFound() {
  return (
    <div className="rounded-xl border bg-surface p-8">
      <h1 className="text-xl font-semibold">No encontramos ese turno</h1>
      <p className="mt-2 text-sm text-muted">Puede haber sido cancelado o ya no estar disponible.</p>
      <Link
        href="/admin/schedule"
        className="mt-6 inline-block rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
      >
        Volver a la agenda
      </Link>
    </div>
  )
}
