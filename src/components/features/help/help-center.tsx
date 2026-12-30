'use client'

import { useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { FaqSection } from '@/components/features/help/faq-section'
import { ManualSection } from '@/components/features/help/manual-section'
import {
  HELP_TABS,
  MANUAL_GUIDES,
  normalizeFaqCategory,
  normalizeHelpTab,
  type HelpTabId,
} from '@/content/help-manual'

export function HelpCenter() {
  const searchParams = useSearchParams()
  const initialTab = normalizeHelpTab(searchParams.get('seccion'))
  const initialCategory = normalizeFaqCategory(searchParams.get('categoria'))
  const initialQuery = searchParams.get('q') ?? ''

  const [activeTab, setActiveTab] = useState<HelpTabId>(initialTab)
  const tabRefs = useRef<Array<HTMLButtonElement | null>>([])

  function selectTab(tab: HelpTabId) {
    setActiveTab(tab)
  }

  function handleTabKeyDown(event: React.KeyboardEvent<HTMLButtonElement>, index: number) {
    let targetIndex: number | null = null
    if (event.key === 'ArrowRight') targetIndex = (index + 1) % HELP_TABS.length
    else if (event.key === 'ArrowLeft')
      targetIndex = (index - 1 + HELP_TABS.length) % HELP_TABS.length
    else if (event.key === 'Home') targetIndex = 0
    else if (event.key === 'End') targetIndex = HELP_TABS.length - 1

    if (targetIndex === null) return
    event.preventDefault()
    const targetTab = HELP_TABS[targetIndex]
    if (!targetTab) return
    setActiveTab(targetTab.id)
    tabRefs.current[targetIndex]?.focus()
  }

  const currentTab = HELP_TABS.find((tab) => tab.id === activeTab) ?? HELP_TABS[0]

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border bg-surface p-6 sm:p-8">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-muted">
          BOX · Manual de usuario y ayuda
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Centro de ayuda</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Guías paso a paso para activar tu cuenta, gestionar membresías, reservar clases y operar
          el box, junto con respuestas rápidas a las dudas más frecuentes.
        </p>

        <div
          role="tablist"
          aria-label="Secciones del centro de ayuda"
          className="mt-6 flex flex-wrap gap-2"
        >
          {HELP_TABS.map((tab, index) => {
            const selected = tab.id === activeTab
            return (
              <button
                key={tab.id}
                ref={(element) => {
                  tabRefs.current[index] = element
                }}
                id={`help-tab-${tab.id}`}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={`help-panel-${tab.id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectTab(tab.id)}
                onKeyDown={(event) => handleTabKeyDown(event, index)}
                className={`rounded-xl border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 ${
                  selected
                    ? 'border-brand bg-brand text-white'
                    : 'bg-surface text-foreground hover:bg-brand-soft'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
        {currentTab && (
          <p className="mt-3 text-xs text-muted">{currentTab.shortDescription}</p>
        )}
      </section>

      <section
        id={`help-panel-${activeTab}`}
        role="tabpanel"
        aria-labelledby={`help-tab-${activeTab}`}
      >
        {activeTab === 'faq' ? (
          <FaqSection initialCategory={initialCategory} initialQuery={initialQuery} />
        ) : (
          <ManualSection
            guide={MANUAL_GUIDES[activeTab]}
            onOpenFaq={() => selectTab('faq')}
          />
        )}
      </section>
    </div>
  )
}
