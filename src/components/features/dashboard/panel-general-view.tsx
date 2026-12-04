'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { getPanelMetrics, type PanelMetrics } from '@/api/dashboard'
import { useSession } from '@/components/providers/session-provider'
import { MetricCard } from '@/components/features/dashboard/metric-card'
import { NextWodsCard } from '@/components/features/dashboard/next-wods-card'
import { PanelHeader } from '@/components/features/dashboard/panel-header'
import { Skeleton } from '@/components/ui/skeleton'
import { useApiData } from '@/hooks/use-api-data'
import { toPanelGeneralView } from '@/lib/dashboard-view'
import { getBoxToday } from '@/lib/datetime'
import { AUTH_CODES } from '@/lib/errors'

/**
 * El rol se resuelve en el navegador. Un atleta o entrenador que abra `/` es
 * enviado a la agenda, igual que antes hacía el Server Component.
 */
export function PanelGeneralView() {
  const router = useRouter()
  const { user } = useSession()
  const isAdmin = user.role === 'ADMIN'

  useEffect(() => {
    if (!isAdmin) router.replace(`/classes?from=${getBoxToday()}`)
  }, [isAdmin, router])

  if (!isAdmin) return <PanelFallback />

  return <PanelSection />
}

function PanelSection() {
  const router = useRouter()
  const state = useApiData((token) => getPanelMetrics(token), [])

  const failed =
    state.status === 'success'
      ? [state.data.athletes, state.data.memberships, state.data.wods].flatMap((result) =>
          result.ok ? [] : [result.code],
        )
      : []
  const needsLogin = failed.some((code) => AUTH_CODES.has(code))
  const forbidden = failed.includes('AUTH_FORBIDDEN')

  useEffect(() => {
    if (needsLogin) router.replace('/login?next=/')
  }, [needsLogin, router])

  if (state.status === 'loading') return <PanelFallback />
  if (needsLogin) return <PanelFallback />

  if (state.status === 'error') {
    return (
      <section role="alert" className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-900">
        <p className="font-semibold">No pudimos cargar el panel</p>
        <p className="mt-1">{state.error.message}</p>
        <p className="mt-2 font-mono text-xs opacity-75">{state.error.code}</p>
        <button
          type="button"
          onClick={state.reload}
          className="mt-5 rounded-lg bg-brand px-4 py-2.5 text-sm font-medium text-white"
        >
          Reintentar
        </button>
      </section>
    )
  }

  if (forbidden) return <AccessRestricted />

  return <PanelMetricsView metrics={state.data} />
}

function PanelMetricsView({ metrics }: { metrics: PanelMetrics }) {
  const view = toPanelGeneralView({
    athletesTotal: metrics.athletes.ok ? metrics.athletes.total : undefined,
    membershipsTotal: metrics.memberships.ok ? metrics.memberships.total : undefined,
    wods: metrics.wods.ok ? metrics.wods.wods : undefined,
  })

  return (
    <div>
      <PanelHeader />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <AthletesCard metrics={metrics} total={view.totalAthletes} />
        <MembershipsCard metrics={metrics} total={view.totalMemberships} />
        <MetricCard label="Recaudación" value={view.collectedAmount} testId="collected-amount-card" />
        <MetricCard
          label="Próximos turnos"
          value={view.nextWods.length}
          testId="upcoming-count-card"
        />
      </div>

      <WodsSection metrics={metrics} wods={view.nextWods} />
    </div>
  )
}

function AthletesCard({ metrics, total }: { metrics: PanelMetrics; total: number | null }) {
  if (!metrics.athletes.ok) {
    return (
      <MetricCard
        label="Atletas"
        value={null}
        state="error"
        code={metrics.athletes.code}
        message={metrics.athletes.message}
        testId="athletes-card"
      />
    )
  }
  return <MetricCard label="Atletas" value={total} testId="athletes-card" />
}

function MembershipsCard({ metrics, total }: { metrics: PanelMetrics; total: number | null }) {
  if (!metrics.memberships.ok) {
    return (
      <MetricCard
        label="Membresías"
        value={null}
        state="error"
        code={metrics.memberships.code}
        message={metrics.memberships.message}
        testId="memberships-card"
      />
    )
  }
  return <MetricCard label="Membresías" value={total} testId="memberships-card" />
}

type PanelGeneralWods = ReturnType<typeof toPanelGeneralView>['nextWods']

function WodsSection({ metrics, wods }: { metrics: PanelMetrics; wods: PanelGeneralWods }) {
  if (!metrics.wods.ok) {
    return (
      <NextWodsCard
        wods={[]}
        state="error"
        code={metrics.wods.code}
        message={metrics.wods.message}
      />
    )
  }
  return <NextWodsCard wods={wods} />
}

function AccessRestricted() {
  return (
    <section role="alert" className="rounded-xl border bg-surface p-8">
      <h1 className="text-xl font-semibold">Acceso restringido</h1>
      <p className="mt-2 text-sm text-zinc-700">
        Esta sección está disponible solo para administradores.
      </p>
    </section>
  )
}

function PanelFallback() {
  return (
    <div className="space-y-6" role="status" aria-live="polite">
      <span className="sr-only">Cargando panel general</span>
      <Skeleton className="h-10 w-72 max-w-full rounded-lg" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((key) => (
          <div key={key} className="rounded-xl border bg-surface p-5">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="mt-3 h-3 w-28" />
          </div>
        ))}
      </div>
      <div className="space-y-4 rounded-xl border bg-surface p-5">
        <Skeleton className="h-5 w-44" />
        {[0, 1, 2].map((key) => (
          <div key={key} className="flex items-center gap-3 border-b pb-4 last:border-b-0">
            <Skeleton className="size-9 rounded-lg" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-3 w-40" />
              <Skeleton className="h-3 w-24" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
