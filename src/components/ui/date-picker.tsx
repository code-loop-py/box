'use client'

import { format, isValid, parseISO } from 'date-fns'
import { es } from 'date-fns/locale'
import { CalendarDaysIcon } from 'lucide-react'
import { useId, useState } from 'react'
import type { Matcher } from 'react-day-picker'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { cn } from '@/lib/utils'

const currentYear = new Date().getFullYear()
const calendarStart = new Date(currentYear - 100, 0, 1)
const calendarEnd = new Date(currentYear + 100, 11, 31)

export function DatePicker({
  name,
  label,
  value,
  defaultValue = '',
  onValueChange,
  placeholder = 'Seleccionar Fecha',
  required,
  disabled,
  disabledDays,
  error,
  className,
  containerClassName,
}: {
  name: string
  label: string
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  placeholder?: string
  required?: boolean
  disabled?: boolean
  disabledDays?: Matcher | Matcher[]
  error?: string
  className?: string
  containerClassName?: string
}) {
  const [internalValue, setInternalValue] = useState(defaultValue)
  const [open, setOpen] = useState(false)
  const errorId = useId()
  const currentValue = value ?? internalValue
  const parsedDate = currentValue ? parseISO(currentValue) : undefined
  const selectedDate = parsedDate && isValid(parsedDate) ? parsedDate : undefined

  function selectDate(date: Date | undefined) {
    const nextValue = date ? format(date, 'yyyy-MM-dd') : ''
    if (value === undefined) setInternalValue(nextValue)
    onValueChange?.(nextValue)
    setOpen(false)
  }

  return (
    <div className={cn('w-full', containerClassName)}>
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <button
            type="button"
            aria-label={label}
            aria-describedby={error ? errorId : undefined}
            data-required={required || undefined}
            data-invalid={Boolean(error) || undefined}
            disabled={disabled}
            className={cn(
              'mt-2 flex h-10 w-full items-center justify-between gap-2 rounded-lg border bg-white px-3 py-2.5 text-left text-sm outline-none transition-colors',
              'focus-visible:border-zinc-400 focus-visible:ring-2 focus-visible:ring-zinc-200',
              'disabled:cursor-not-allowed disabled:opacity-50',
              'data-[invalid]:border-red-500',
              className,
            )}
          >
            <span
              title={selectedDate ? format(selectedDate, 'PPP', { locale: es }) : undefined}
              className={cn('min-w-0 flex-1 truncate', !selectedDate && 'text-muted')}
            >
              {selectedDate
                ? format(selectedDate, 'd MMM yyyy', { locale: es })
                : placeholder}
            </span>
            <CalendarDaysIcon aria-hidden="true" className="size-4 shrink-0 opacity-60" />
          </button>
        </PopoverTrigger>
        <PopoverContent
          align="start"
          sideOffset={8}
          collisionPadding={8}
          className="p-0"
        >
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={selectDate}
            defaultMonth={selectedDate}
            startMonth={calendarStart}
            endMonth={calendarEnd}
            captionLayout="dropdown"
            navLayout="after"
            classNames={{ caption_label: 'sr-only' }}
            disabled={disabledDays}
            locale={es}
            labels={{
              labelDayButton: (date, modifiers) =>
                `${modifiers.today ? 'Hoy, ' : ''}${format(date, 'PPPP', {
                  locale: es,
                })}${modifiers.selected ? ', seleccionado' : ''}`,
              labelPrevious: () => 'Mes anterior',
              labelNext: () => 'Mes siguiente',
              labelMonthDropdown: () => 'Elegir el mes',
              labelYearDropdown: () => 'Elegir el año',
              labelNav: () => 'Navegación del calendario',
            }}
            aria-label={`Elegir ${label.toLocaleLowerCase()}`}
          />
        </PopoverContent>
      </Popover>
      <input type="hidden" name={name} value={currentValue} disabled={disabled} />
      {error && (
        <span id={errorId} className="mt-1 block text-xs text-red-700">
          {error}
        </span>
      )}
    </div>
  )
}
