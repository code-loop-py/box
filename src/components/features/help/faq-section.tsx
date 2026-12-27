'use client'

import { useMemo, useState } from 'react'
import { ChevronDownIcon, SearchIcon, XIcon } from 'lucide-react'
import { EmptyState } from '@/components/ui/state-panels'
import {
  FAQ_CATEGORIES,
  FAQ_ITEMS,
  filterFaqs,
  type FaqCategoryId,
  type FaqFilterCategory,
} from '@/content/help-manual'

const CATEGORY_LABELS: Record<FaqCategoryId, string> = {
  acceso: 'Acceso y cuenta',
  membresias: 'Membresías y pagos',
  reservas: 'Clases y reservas',
  admin: 'Administración',
}

export function FaqSection({
  initialCategory = 'todas',
  initialQuery = '',
}: {
  initialCategory?: FaqFilterCategory
  initialQuery?: string
}) {
  const [category, setCategory] = useState<FaqFilterCategory>(initialCategory)
  const [query, setQuery] = useState(initialQuery)
  const [openIds, setOpenIds] = useState<ReadonlySet<string>>(() => new Set())

  const filtered = useMemo(
    () => filterFaqs(FAQ_ITEMS, { category, query }),
    [category, query],
  )

  const allExpanded =
    filtered.length > 0 && filtered.every((item) => openIds.has(item.id))

  function toggleItem(id: string) {
    setOpenIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  function handleToggleAll() {
    if (allExpanded) {
      setOpenIds(new Set())
      return
    }
    setOpenIds(new Set(filtered.map((item) => item.id)))
  }

  function handleReset() {
    setCategory('todas')
    setQuery('')
  }

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border bg-surface p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-muted">
          BOX · Preguntas frecuentes
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight">Preguntas frecuentes</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          Buscá por tema, palabra clave o código de error para encontrar respuestas rápidas sobre
          acceso, membresías, reservas y administración.
        </p>

        <div className="mt-5 flex flex-col gap-4">
          <div className="relative">
            <SearchIcon
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted"
            />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Buscar en preguntas frecuentes (ej. contraseña, lista de espera, promoción)…"
              aria-label="Buscar en preguntas frecuentes"
              className="w-full rounded-xl border bg-white py-2.5 pl-10 pr-10 text-sm outline-none focus:ring-2 focus:ring-zinc-400"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-muted hover:bg-brand-soft hover:text-foreground"
              >
                <XIcon aria-hidden="true" className="size-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Filtrar preguntas por categoría"
              className="flex flex-wrap gap-2"
            >
              {FAQ_CATEGORIES.map((item) => {
                const selected = category === item.id
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setCategory(item.id)}
                    className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
                      selected
                        ? 'border-brand bg-brand text-white'
                        : 'bg-surface text-foreground hover:bg-brand-soft'
                    }`}
                  >
                    {item.label}
                  </button>
                )
              })}
            </div>

            {filtered.length > 0 && (
              <button
                type="button"
                onClick={handleToggleAll}
                className="text-xs font-medium text-muted underline underline-offset-4 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 rounded"
              >
                {allExpanded ? 'Contraer todas' : 'Expandir todas'}
              </button>
            )}
          </div>
        </div>
      </div>

      <p className="text-xs text-muted" role="status" aria-live="polite">
        Mostrando {filtered.length} de {FAQ_ITEMS.length} preguntas
      </p>

      {filtered.length === 0 ? (
        <div className="space-y-4">
          <EmptyState
            title="No encontramos preguntas para esa búsqueda"
            description="Probá con otras palabras clave o volvé a mostrar todas las categorías."
          />
          <div className="flex justify-center">
            <button
              type="button"
              onClick={handleReset}
              className="rounded-lg border bg-surface px-4 py-2 text-sm font-medium hover:bg-brand-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            >
              Limpiar filtros
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => {
            const isOpen = openIds.has(item.id)
            const buttonId = `${item.id}-trigger`
            const panelId = `${item.id}-panel`

            return (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border bg-surface transition-colors"
              >
                <h3 className="m-0">
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => toggleItem(item.id)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-semibold hover:bg-brand-soft/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-zinc-400"
                  >
                    <span className="min-w-0">
                      <span className="block">{item.question}</span>
                      <span className="mt-1 inline-flex flex-wrap items-center gap-2 text-xs font-normal text-muted">
                        <span>{CATEGORY_LABELS[item.category]}</span>
                        {item.relatedCode && (
                          <span className="rounded bg-brand-soft px-1.5 py-0.5 font-mono text-[11px] text-zinc-700">
                            {item.relatedCode}
                          </span>
                        )}
                      </span>
                    </span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className={`size-4 shrink-0 text-muted transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className="border-t px-5 py-4 text-sm leading-6 text-muted"
                >
                  {item.answer}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
