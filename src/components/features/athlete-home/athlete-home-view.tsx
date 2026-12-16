'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowRightIcon } from 'lucide-react'
import { ApiError } from '@/api/client'
import { createPlanRequest, listMyPlanRequests } from '@/api/plan-requests'
import { listAvailablePlans } from '@/api/plans'
import { getMyMemberships } from '@/api/memberships'
import { PlanRequestModal } from '@/components/features/athlete-home/plan-request-modal'
import { PlanCard } from '@/components/features/athlete-home/plan-card'
import { useSession } from '@/components/providers/session-provider'
import { EmptyState, ErrorPanel } from '@/components/ui/state-panels'
import { Skeleton } from '@/components/ui/skeleton'
import { useApiData } from '@/hooks/use-api-data'
import { getErrorMessage } from '@/lib/errors'
import { pickCurrent } from '@/lib/membership-view'
import type { Plan, PlanRequest } from '@/types/api'

export function AthleteHomeView() {
  const { user, token } = useSession()
  const router = useRouter()

  useEffect(() => {
    if (user.role === 'ADMIN') router.replace('/')
  }, [router, user.role])

  if (user.role === 'ADMIN') return <AthleteHomeFallback />
  return <AthleteHomeContent token={token} fullName={user.full_name} />
}

function AthleteHomeContent({ token, fullName }: { token: string; fullName: string }) {
  const state = useApiData(async (accessToken) => {
    const [plans, memberships, requests] = await Promise.all([
      listAvailablePlans(accessToken),
      getMyMemberships(accessToken),
      listMyPlanRequests(accessToken),
    ])
    return {
      plans,
      memberships: memberships.memberships,
      requests: requests.requests,
    }
  }, [])
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [submissionError, setSubmissionError] = useState<ApiError | null>(null)
  const [createdRequest, setCreatedRequest] = useState<PlanRequest | null>(null)
  const [submittedPlanIds, setSubmittedPlanIds] = useState<Set<string>>(() => new Set())
  const idempotencyKey = useRef<string | null>(null)
  const idempotencyKeysByPlan = useRef(new Map<string, string>())

  function openRequest(plan: Plan) {
    setSelectedPlan(plan)
    setSubmissionError(null)
    setCreatedRequest(null)
    let key = idempotencyKeysByPlan.current.get(plan.plan_id)
    if (!key) {
      key = crypto.randomUUID()
      idempotencyKeysByPlan.current.set(plan.plan_id, key)
    }
    idempotencyKey.current = key
  }

  function closeRequest() {
    if (submitting) return
    setSelectedPlan(null)
    setSubmissionError(null)
    setCreatedRequest(null)
  }

  async function submitRequest() {
    if (!selectedPlan || !idempotencyKey.current || submitting) return
    setSubmitting(true)
    setSubmissionError(null)
    try {
      const request = await createPlanRequest(
        token,
        { plan_id: selectedPlan.plan_id },
        idempotencyKey.current,
      )
      idempotencyKey.current = null
      idempotencyKeysByPlan.current.delete(selectedPlan.plan_id)
      setCreatedRequest(request)
      setSubmittedPlanIds((current) => new Set(current).add(request.plan_id))
    } catch (error) {
      setSubmissionError(
        error instanceof ApiError
          ? error
          : new ApiError('INTERNAL_ERROR', 'No se pudo enviar la solicitud.', 500),
      )
    } finally {
      setSubmitting(false)
    }
  }

  if (state.status === 'loading') return <AthleteHomeFallback />
  if (state.status === 'error') {
    return (
      <div className="space-y-3">
        <ErrorPanel
          code={state.error.code}
          message={getErrorMessage(state.error.code, state.error.message)}
          requestId={state.error.requestId}
        />
        <button
          type="button"
          onClick={state.reload}
          className="rounded-lg border bg-surface px-4 py-2 text-sm font-medium"
        >
          Reintentar
        </button>
      </div>
    )
  }

  const activeMembership = pickCurrent(state.data.memberships)
  const pendingPlanIds = new Set([
    ...state.data.requests
      .filter((request) => request.status === 'PENDING')
      .map((request) => request.plan_id),
    ...submittedPlanIds,
  ])
  const firstName = fullName.trim().split(/\s+/)[0] || 'Atleta'

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-5 rounded-2xl bg-zinc-950 px-6 py-8 text-white sm:flex-row sm:items-center sm:justify-between sm:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zinc-300">
            BOX · Comunidad
          </p>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">
            Tu único límite sos vos, {firstName}.
          </h1>
          <p className="mt-2 text-sm text-zinc-300">
            Elegí tu plan, reservá tu lugar en las clases y superá tu marca personal.
          </p>
        </div>
        <Link
          href="/classes"
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950"
        >
          Explorar clases <ArrowRightIcon className="size-4" />
        </Link>
      </section>

      {activeMembership?.status === 'ACTIVE' ? (
        <p role="status" className="rounded-xl border bg-surface px-4 py-3 text-sm">
          Tu membresía <strong>{activeMembership.plan_name}</strong> está activa hasta{' '}
          <time dateTime={activeMembership.end_date}>{activeMembership.end_date}</time>.
        </p>
      ) : (
        <p role="status" className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          No tenés una membresía activa. Elegí uno de los planes para solicitar el alta; podrás
          reservar clases cuando el equipo confirme tu pago.
        </p>
      )}

      <section id="planes" aria-labelledby="plans-heading">
        <div className="mb-5">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-muted">
            Membresías
          </p>
          <h2 id="plans-heading" className="mt-2 text-2xl font-semibold tracking-tight">
            Elegí tu plan de entrenamiento
          </h2>
          <p className="mt-2 text-sm text-muted">
            Todos los planes incluyen acceso a clases guiadas por coaches.
          </p>
        </div>

        {state.data.plans.length === 0 ? (
          <EmptyState
            title="No hay planes disponibles por el momento"
            description="Volvé a revisar más tarde o consultá con el equipo del box."
          />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {state.data.plans.map((plan) => (
              <PlanCard
                key={plan.plan_id}
                plan={plan}
                pending={pendingPlanIds.has(plan.plan_id)}
                onSelect={() => openRequest(plan)}
              />
            ))}
          </div>
        )}
      </section>

      <PlanRequestModal
        plan={selectedPlan}
        submitting={submitting}
        error={submissionError}
        createdRequest={createdRequest}
        onClose={closeRequest}
        onSubmit={() => void submitRequest()}
      />
    </div>
  )
}

function AthleteHomeFallback() {
  return (
    <div className="space-y-8" role="status" aria-label="Cargando inicio">
      <Skeleton className="h-36 rounded-2xl" />
      <Skeleton className="h-16 rounded-xl" />
      <div className="space-y-3">
        <Skeleton className="h-7 w-60 max-w-full" />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[0, 1, 2, 3].map((item) => (
            <Skeleton key={item} className="h-64 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  )
}
