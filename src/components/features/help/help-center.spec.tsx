import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HelpCenter } from '@/components/features/help/help-center'

const { queryParams } = vi.hoisted(() => ({
  queryParams: { value: new URLSearchParams() },
}))

vi.mock('next/navigation', () => ({
  useSearchParams: () => queryParams.value,
}))

afterEach(() => {
  cleanup()
  queryParams.value = new URLSearchParams()
})

describe('HelpCenter', () => {
  it('abre Primer ingreso por defecto y hace fallback ante ?seccion= inválida', () => {
    queryParams.value = new URLSearchParams('seccion=inexistente')
    render(<HelpCenter />)

    expect(screen.getByRole('tab', { name: 'Primer ingreso' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.getByRole('heading', { name: 'Activación de cuenta e inicio de sesión' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Agregar BOX al escritorio en iPhone (iOS)' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: 'Agregar BOX al escritorio en Android' }),
    ).toBeInTheDocument()
  })

  it('permite navegar entre pestañas del manual y saltar a Preguntas frecuentes', async () => {
    const user = userEvent.setup()
    render(<HelpCenter />)

    await user.click(screen.getByRole('tab', { name: 'Atletas' }))
    expect(screen.getByRole('heading', { name: 'Guía para atletas' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Ver preguntas frecuentes' }))
    expect(screen.getByRole('tab', { name: 'Preguntas frecuentes' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.getByRole('searchbox', { name: 'Buscar en preguntas frecuentes' }),
    ).toBeInTheDocument()
  })

  it('soporta navegación por teclado en el tablist', async () => {
    const user = userEvent.setup()
    render(<HelpCenter />)

    const firstTab = screen.getByRole('tab', { name: 'Primer ingreso' })
    firstTab.focus()
    await user.keyboard('{ArrowRight}')

    const athletesTab = screen.getByRole('tab', { name: 'Atletas' })
    expect(athletesTab).toHaveAttribute('aria-selected', 'true')
    expect(athletesTab).toHaveFocus()
  })

  it('filtra FAQ por categoría y búsqueda, abre respuestas y recupera estado vacío', async () => {
    queryParams.value = new URLSearchParams('seccion=faq')
    const user = userEvent.setup()
    render(<HelpCenter />)

    await user.click(screen.getByRole('button', { name: 'Clases y reservas' }))
    expect(screen.getByText(/Mostrando 5 de 21 preguntas/)).toBeInTheDocument()

    const search = screen.getByRole('searchbox', { name: 'Buscar en preguntas frecuentes' })
    await user.type(search, 'lista de espera')

    const trigger = screen.getByRole('button', {
      name: /¿Cómo funciona la promoción desde la lista de espera\?/,
    })
    expect(trigger).toHaveAttribute('aria-expanded', 'false')

    await user.click(trigger)
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByText(/promueve automáticamente a la primera persona/)).toBeVisible()

    await user.clear(search)
    await user.type(search, 'zzzz-sin-resultados')
    expect(screen.getByText('No encontramos preguntas para esa búsqueda')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Limpiar filtros' }))
    expect(screen.getByText('Mostrando 21 de 21 preguntas')).toBeInTheDocument()
  })
})
