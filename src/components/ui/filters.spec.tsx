import { act, cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { FilterDate, FilterSearch, Filters } from './filters'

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
  it('aplica el cambio de fecha inmediatamente', () => {
    render(
      <Filters>
        <FilterDate name="from" label="Desde" />
      </Filters>,
    )

    fireEvent.change(screen.getByLabelText('Desde'), {
      target: { value: '2026-01-01' },
    })

    expect(mocks.replace).toHaveBeenCalledWith('/admin/users?from=2026-01-01', {
      scroll: false,
    })
  })
})
