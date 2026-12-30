import { Suspense } from 'react'
import type { Metadata } from 'next'
import { HelpCenter } from '@/components/features/help/help-center'
import { HelpHeader } from '@/components/features/help/help-header'
import { Skeleton } from '@/components/ui/skeleton'

export const metadata: Metadata = {
  title: 'Centro de ayuda · BOX',
  description:
    'Manual de usuario por perfil y preguntas frecuentes del portal de gestión BOX.',
}

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-brand focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Saltar al contenido
      </a>

      <HelpHeader />

      <main id="main-content" className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
        <Suspense fallback={<HelpFallback />}>
          <HelpCenter />
        </Suspense>
      </main>
    </div>
  )
}

function HelpFallback() {
  return (
    <div className="space-y-6" role="status" aria-label="Cargando centro de ayuda">
      <div className="rounded-2xl border bg-surface p-8">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-3 h-8 w-56" />
        <Skeleton className="mt-3 h-4 w-full max-w-xl" />
        <div className="mt-6 flex flex-wrap gap-2">
          {[0, 1, 2, 3, 4].map((key) => (
            <Skeleton key={key} className="h-9 w-28 rounded-xl" />
          ))}
        </div>
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
    </div>
  )
}
