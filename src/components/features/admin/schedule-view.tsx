'use client'

import { useState } from 'react'
import { getWods, listCoaches } from '@/api/admin-wods'
import { CreateWodTrigger } from '@/components/features/admin/create-wod-trigger'
import { WeekRange } from '@/components/features/admin/week-range'
import { WodScheduleList } from '@/components/features/admin/wod-schedule-list'
import { PageHeader } from '@/components/ui/page-header'
import { Skeleton } from '@/components/ui/skeleton'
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
  const [selectedDate, setSelectedDate] = useState(getBoxToday)
  const week = getWeekRange(selectedDate)
  const currentWeek = getWeekRange()

  function moveWeek(offset: number) {
    const monday = new Date(week.monday)
    monday.setUTCDate(monday.getUTCDate() + offset * 7)
    setSelectedDate(toDateString(monday))
  }

  return (
    <ScheduleWeek
      key={week.fromIso}
      week={week}
      selectedDate={selectedDate}
      isCurrentWeek={week.fromIso === currentWeek.fromIso}
      onDateChange={setSelectedDate}
      onPreviousWeek={() => moveWeek(-1)}
      onNextWeek={() => moveWeek(1)}
      onCurrentWeek={() => setSelectedDate(getBoxToday())}
    />
  )
}

function ScheduleWeek({
  week,
  selectedDate,
  isCurrentWeek,
  onDateChange,
  onPreviousWeek,
  onNextWeek,
  onCurrentWeek,
}: {
  week: ReturnType<typeof getWeekRange>
  selectedDate: string
  isCurrentWeek: boolean
  onDateChange: (date: string) => void
  onPreviousWeek: () => void
  onNextWeek: () => void
  onCurrentWeek: () => void
}) {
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
      <WeekRange
        label={week.label}
        selectedDate={selectedDate}
        isCurrentWeek={isCurrentWeek}
        onPreviousWeek={onPreviousWeek}
        onNextWeek={onNextWeek}
        onDateChange={onDateChange}
        onCurrentWeek={onCurrentWeek}
      />

      {state.status === 'loading' ? (
        <div role="status" aria-label="Cargando turnos" className="space-y-4">
          {[0, 1, 2].map((key) => (
            <div key={key} className="flex items-center gap-4 rounded-xl border bg-surface p-5">
              <Skeleton className="h-12 w-16 rounded-lg" />
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-44 max-w-full" />
                <Skeleton className="h-3 w-64 max-w-full" />
              </div>
              <Skeleton className="h-9 w-24 rounded-lg" />
            </div>
          ))}
        </div>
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
        Mostrando turnos de lunes a viernes. Hoy en el box: {getBoxToday()}.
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
