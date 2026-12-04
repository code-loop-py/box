import { ChevronLeft, ChevronRight } from 'lucide-react'
import { DatePicker } from '@/components/ui/date-picker'

export function WeekRange({
  label,
  selectedDate,
  isCurrentWeek,
  onPreviousWeek,
  onNextWeek,
  onDateChange,
  onCurrentWeek,
}: {
  label: string
  selectedDate: string
  isCurrentWeek: boolean
  onPreviousWeek: () => void
  onNextWeek: () => void
  onDateChange: (date: string) => void
  onCurrentWeek: () => void
}) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <div
        role="group"
        aria-label="Navegar semanas de la agenda"
        className="inline-flex h-10 items-center rounded-lg border bg-surface p-1"
      >
        <button
          type="button"
          aria-label="Semana anterior"
          onClick={onPreviousWeek}
          className="flex size-8 items-center justify-center rounded-md hover:bg-brand-soft"
        >
          <ChevronLeft aria-hidden="true" className="size-4" />
        </button>
        <span aria-live="polite" className="min-w-40 px-2 text-center text-sm font-medium">
          {label}
        </span>
        <button
          type="button"
          aria-label="Semana siguiente"
          onClick={onNextWeek}
          className="flex size-8 items-center justify-center rounded-md hover:bg-brand-soft"
        >
          <ChevronRight aria-hidden="true" className="size-4" />
        </button>
      </div>
      <DatePicker
        name="schedule-date"
        label="Elegir fecha para la agenda"
        value={selectedDate}
        onValueChange={onDateChange}
        containerClassName="w-40 shrink-0"
        className="mt-0 h-10 py-2"
      />
      {!isCurrentWeek && (
        <button
          type="button"
          onClick={onCurrentWeek}
          className="h-10 rounded-lg border bg-surface px-3 text-sm font-medium hover:bg-brand-soft"
        >
          Esta semana
        </button>
      )}
    </div>
  )
}
