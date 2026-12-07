import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { WeekRange } from './week-range'

afterEach(cleanup)

describe('WeekRange', () => {
  it('permite navegar semanas y volver a la semana actual', () => {
    const onPreviousWeek = vi.fn()
    const onNextWeek = vi.fn()
    const onCurrentWeek = vi.fn()

    render(
      <WeekRange
        label="7 - 11 de diciembre"
        selectedDate="2026-12-08"
        isCurrentWeek={false}
        onPreviousWeek={onPreviousWeek}
        onNextWeek={onNextWeek}
        onDateChange={vi.fn()}
        onCurrentWeek={onCurrentWeek}
      />,
    )

    expect(screen.getByText('7 - 11 de diciembre')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Semana anterior' }))
    fireEvent.click(screen.getByRole('button', { name: 'Semana siguiente' }))
    fireEvent.click(screen.getByRole('button', { name: 'Esta semana' }))

    expect(onPreviousWeek).toHaveBeenCalledOnce()
    expect(onNextWeek).toHaveBeenCalledOnce()
    expect(onCurrentWeek).toHaveBeenCalledOnce()
  })

  it('permite saltar a la semana que contiene una fecha elegida', () => {
    const onDateChange = vi.fn()
    render(
      <WeekRange
        label="30 - 4 de diciembre"
        selectedDate="2026-12-04"
        isCurrentWeek
        onPreviousWeek={vi.fn()}
        onNextWeek={vi.fn()}
        onDateChange={onDateChange}
        onCurrentWeek={vi.fn()}
      />,
    )

    fireEvent.click(
      screen.getByRole('button', { name: /^Elegir fecha para la agenda:/ }),
    )
    fireEvent.click(screen.getByRole('button', { name: 'martes, 8 de diciembre de 2026' }))

    expect(onDateChange).toHaveBeenCalledWith('2026-12-08')
  })
})
