'use client'

import { getWods, listCoaches } from '@/api/admin-wods'
import { CreateWodTrigger } from '@/components/features/admin/create-wod-trigger'
import { WeekRange } from '@/components/features/admin/week-range'
import { WodScheduleList } from '@/components/features/admin/wod-schedule-list'
import { PageHeader } from '@/components/ui/page-header'
import { ErrorPanel } from '@/components/ui/state-panels'
import { useApiData } from '@/hooks/use-api-data'
import { toWodView, type AdminWodView } from '@/lib/admin-view'
import { getBoxToday, getWeekRange, toDateString } from '@/lib/datetime'
import { getErrorMessage } from '@/lib/errors'

type ScheduleData = {
  wods: AdminWodView[]
  coaches: Array<{ user_id: string; full_name: string }>
}

async function loadSchedule(
  token: string,
  from: string,
  to: string,
): Promise<ScheduleData> {
  const [wodsResult, coachNames] = await Promise.all([
    getWods(token, { from, to, limit: 100 }),
    listCoaches(token),
  ])
  return {
    wods: wodsResult.wods.map((wod) => toWodView(wod, coachNames)),
    coaches: Array.from(coachNames, ([user_id, full_name]) => ({ user_id, full_name })),
  }
}

export function ScheduleView() {
  const week = getWeekRange()
  const state = useApiData((token) => loadSchedule(token, week.fromIso, week.toIso), [
    week.fromIso,
    week.toIso,
  ])

  return (
    <div>
      <PageHeader
        eyebrow="BOX · Agenda"
        title="Agenda de turnos"
        subtitle="Cada turno, bajo control. Clases, entrenadores y cupos de la semana. Seleccioná un día para gestionarlo."
        actions={
          state.status === 'success' ? (
            <CreateWodTrigger
              coaches={state.data.coaches}
              defaultDate={toDateString(week.monday)}
            />
          ) : undefined
        }
      />
      <div className="mb-6">
        <WeekRange label={week.label} />
      </div>

      {state.status === 'loading' ? (
        <div className="h-96 animate-pulse rounded-xl bg-surface" />
      ) : state.status === 'error' ? (
        <div>
          <ErrorPanel
            code={state.error.code}
            message={getErrorMessage(state.error.code, state.error.message)}
            requestId={state.error.requestId}
          />
          <RetryButton onClick={state.reload} />
        </div>
      ) : (
        <WodScheduleList wods={state.data.wods} />
      )}

      <p className="mt-6 text-xs text-muted">
        Rango enviado a la API: {week.fromIso} → {week.toIso} (el extremo final es exclusivo).
        Hoy en el box: {getBoxToday()}.
      </p>
    </div>
  )
}

function RetryButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="mt-5 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
    >
      Reintentar
    </button>
  )
}
