import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FilterDate, FilterDateRange, FilterSearch, Filters } from './filters'

const mocks = vi.hoisted(() => ({ replace: vi.fn() }))

vi.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mocks.replace }),
  useSearchParams: () => new URLSearchParams(window.location.search),
}))

beforeEach(() => {
  mocks.replace.mockReset()
  window.history.replaceState(null, '', '/admin/users')
  vi.useFakeTimers()
})

afterEach(() => {
  cleanup()
  vi.useRealTimers()
})

function renderSearch(props: { defaultValue?: string; debounceMs?: number } = {}) {
  render(
    <Filters>
      <FilterSearch label="Buscar" {...props} />
    </Filters>,
  )
  return screen.getByLabelText('Buscar')
}

describe('FilterSearch', () => {
  it('no consulta hasta alcanzar el mínimo de caracteres', () => {
    const input = renderSearch()

    fireEvent.change(input, { target: { value: 'ca' } })

    expect(screen.getByText(/al menos 3 caracteres/i)).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(mocks.replace).not.toHaveBeenCalled()
  })

  it('busca en tiempo real desde el tercer carácter sin submit', () => {
    const input = renderSearch()

    fireEvent.change(input, { target: { value: 'cam' } })
    act(() => {
      vi.advanceTimersByTime(299)
    })
    expect(mocks.replace).not.toHaveBeenCalled()

    act(() => {
      vi.advanceTimersByTime(1)
    })
    expect(mocks.replace).toHaveBeenCalledWith('/admin/users?q=cam', {
      scroll: false,
    })
  })

  it('reinicia la paginación y conserva los demás filtros', () => {
    window.history.replaceState(null, '', '/admin/users?page=3&role=COACH')
    const input = renderSearch()

    fireEvent.change(input, { target: { value: 'cam' } })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(mocks.replace).toHaveBeenCalledWith('/admin/users?role=COACH&q=cam', {
      scroll: false,
    })
  })

  it('limpia el filtro al vaciar el input', () => {
    window.history.replaceState(null, '', '/admin/users?q=cam&page=2')
    const input = renderSearch({ defaultValue: 'cam' })

    fireEvent.change(input, { target: { value: '' } })
    act(() => {
      vi.advanceTimersByTime(300)
    })

    expect(mocks.replace).toHaveBeenCalledWith('/admin/users', {
      scroll: false,
    })
  })
})

describe('FilterDate', () => {
  it('aplica la fecha seleccionada inmediatamente', () => {
    render(
      <Filters>
        <FilterDate name="from" label="Desde" defaultValue="2026-01-01" />
      </Filters>,
    )

    const trigger = screen.getByRole('button', { name: /^Desde:/ })
    expect(trigger).toHaveTextContent('1 ene 2026')
    expect(trigger).toHaveAccessibleName('Desde: 1 ene 2026')

    fireEvent.click(trigger)
    fireEvent.click(screen.getByRole('button', { name: 'viernes, 2 de enero de 2026' }))

    expect(mocks.replace).toHaveBeenCalledWith('/admin/users?from=2026-01-02', {
      scroll: false,
    })
  })

  it('muestra el placeholder configurado cuando el filtro está vacío', () => {
    render(
      <Filters>
        <FilterDate name="from" label="Desde" placeholder="Fecha desde" />
      </Filters>,
    )

    const trigger = screen.getByRole('button', { name: /^Desde:/ })
    expect(trigger).toHaveTextContent('Fecha desde')
    expect(trigger).toHaveAccessibleName('Desde: Fecha desde')
  })

  it('permite navegar hacia meses anteriores y posteriores entre años', () => {
    const currentYear = new Date().getFullYear()
    const dateLabel = (year: number, month: number, day: number) =>
      format(new Date(year, month, day), 'PPPP', { locale: es })
    const dayButton = (year: number, month: number, day: number) =>
      screen.getByRole('button', {
        name: new RegExp(`^${dateLabel(year, month, day)}`),
      })
    render(
      <Filters>
        <FilterDate
          name="from"
          label="Desde"
          defaultValue={`${currentYear}-01-01`}
        />
      </Filters>,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Desde:/ }))

    const previousMonth = screen.getByRole('button', { name: 'Mes anterior' })
    const nextMonth = screen.getByRole('button', { name: 'Mes siguiente' })
    expect(previousMonth.closest('nav')).toBe(nextMonth.closest('nav'))

    fireEvent.click(previousMonth)
    expect(dayButton(currentYear - 1, 11, 1)).toBeInTheDocument()

    fireEvent.click(nextMonth)
    // El día seleccionado incluye ", seleccionado" en su nombre accesible.
    expect(dayButton(currentYear, 0, 1)).toBeInTheDocument()

    fireEvent.click(nextMonth)
    expect(dayButton(currentYear, 1, 1)).toBeInTheDocument()
  })

  it('aplica el rango en una sola navegación después de completar ambas fechas', () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const dayLabel = (day: number) =>
      format(new Date(year, month, day), 'PPPP', { locale: es })
    const dateValue = format(new Date(year, month, 1), 'yyyy-MM-dd')

    render(
      <Filters>
        <FilterDateRange defaultFrom={dateValue} />
      </Filters>,
    )

    fireEvent.click(screen.getByRole('button', { name: /^Fecha desde:/ }))
    fireEvent.click(screen.getByRole('button', { name: dayLabel(2) }))
    expect(mocks.replace).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: /^Fecha hasta:/ }))
    fireEvent.click(screen.getByRole('button', { name: dayLabel(8) }))

    expect(mocks.replace).toHaveBeenCalledTimes(1)
    expect(mocks.replace).toHaveBeenCalledWith(
      `/admin/users?from=${format(new Date(year, month, 2), 'yyyy-MM-dd')}&to=${format(
        new Date(year, month, 8),
        'yyyy-MM-dd',
      )}`,
      { scroll: false },
    )
  })
})
