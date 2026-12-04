'use client'

import { DayPicker, type ClassNames, type DayPickerProps } from 'react-day-picker'
import { cn } from '@/lib/utils'

const calendarClassNames: Partial<ClassNames> = {
  root: 'p-3',
  months: 'relative flex flex-col gap-4',
  month: 'w-full space-y-4',
  month_caption: 'relative flex h-9 items-center justify-center gap-2 px-9',
  caption_label: 'text-sm font-medium capitalize',
  dropdown_root: 'relative inline-flex items-center',
  dropdown:
    'h-8 cursor-pointer rounded-md border bg-white px-2 text-sm font-medium text-foreground outline-none focus-visible:ring-2 focus-visible:ring-zinc-400',
  nav: 'absolute inset-x-0 top-0 z-10 flex items-center justify-between',
  button_previous:
    'inline-flex size-7 items-center justify-center rounded-md border bg-transparent p-0 opacity-60 hover:bg-brand-soft hover:opacity-100',
  button_next:
    'inline-flex size-7 items-center justify-center rounded-md border bg-transparent p-0 opacity-60 hover:bg-brand-soft hover:opacity-100',
  chevron: 'size-4 fill-none stroke-current',
  month_grid: 'w-full border-collapse',
  weekdays: 'flex',
  weekday: 'flex-1 rounded-md text-center text-[0.8rem] font-normal text-muted',
  weeks: 'mt-2 flex flex-col gap-1',
  week: 'flex w-full',
  day: 'relative size-9 p-0 text-center text-sm',
  day_button:
    'inline-flex size-9 items-center justify-center rounded-md p-0 font-normal outline-none transition-colors hover:bg-brand-soft focus-visible:ring-2 focus-visible:ring-zinc-400',
  selected: 'rounded-md bg-brand font-medium text-white [&>button]:hover:bg-brand',
  today: 'rounded-md bg-brand-soft font-semibold',
  outside: 'text-muted opacity-50',
  disabled: 'text-muted opacity-40',
  hidden: 'invisible',
}

export function Calendar({
  className,
  classNames,
  ...props
}: DayPickerProps & { className?: string }) {
  return (
    <DayPicker
      className={cn('w-fit', className)}
      classNames={{ ...calendarClassNames, ...classNames }}
      {...props}
    />
  )
}
