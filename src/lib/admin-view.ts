import {
  formatCalendarDate,
  formatCreatedAt,
  formatDayHeader,
  formatEventDate,
  formatTime,
} from '@/lib/datetime'
import { getRoleLabel } from '@/lib/display'
import {
  formatAmount,
  getMembershipLabel,
  MEMBERSHIP_LABELS,
  STATUS_TRANSITIONS,
  canChangeStatus,
} from '@/lib/membership-display'
import type { Membership, MembershipStatus, PlanRequest, Wod, WodRoster } from '@/types/api'

export {
  canChangeStatus,
  formatAmount,
  getMembershipLabel,
  getMembershipLabel as getStatusLabel,
  getRoleLabel,
  MEMBERSHIP_LABELS,
  STATUS_TRANSITIONS,
}

/** Resultado paginado mínimo del que se lee `meta.total`. */
type TotalCarrier = { meta?: { total: number } | undefined }

export type UserMetricsData = {
  todos: number
  atletas: number
  entrenadores: number
  administradores: number
}

/** Métricas de usuarios: cuatro consultas `limit=1`, una por rol. */
export function getUserMetrics(
  all: TotalCarrier,
  athletes: TotalCarrier,
  coaches: TotalCarrier,
  admins: TotalCarrier,
): UserMetricsData {
  return {
    todos: all.meta?.total ?? 0,
    atletas: athletes.meta?.total ?? 0,
    entrenadores: coaches.meta?.total ?? 0,
    administradores: admins.meta?.total ?? 0,
  }
}

export type MembershipMetricsData = {
  total: number
  active: number
  expired: number
  totalAmount: number
}

export type AdminMembershipTableEntry =
  | { kind: 'membership'; membership: Membership }
  | { kind: 'request'; request: PlanRequest }

export type AdminMembershipEntryStatus = MembershipStatus | 'PENDING'

export function combineAdminMembershipEntries(
  memberships: Membership[],
  requests: PlanRequest[],
  options: {
    status?: AdminMembershipEntryStatus
    userId?: string
    sort: 'created_at' | 'end_date' | 'amount_paid'
    order: 'asc' | 'desc'
  },
): AdminMembershipTableEntry[] {
  const entries: AdminMembershipTableEntry[] = [
    ...memberships
      .filter(
        (membership) =>
          options.status !== 'PENDING' &&
          (!options.status || membership.status === options.status) &&
          (!options.userId || membership.user_id === options.userId),
      )
      .map((membership) => ({ kind: 'membership' as const, membership })),
    ...requests
      .filter(
        (request) =>
          request.status === 'PENDING' &&
          (!options.status || options.status === 'PENDING') &&
          (!options.userId || request.user_id === options.userId),
      )
      .map((request) => ({ kind: 'request' as const, request })),
  ]

  const sortValue = (entry: AdminMembershipTableEntry): number => {
    if (options.sort === 'amount_paid') {
      return entry.kind === 'membership'
        ? entry.membership.amount_paid
        : entry.request.requested_amount
    }
    if (options.sort === 'end_date' && entry.kind === 'membership') {
      return Date.parse(entry.membership.end_date)
    }
    return Date.parse(
      entry.kind === 'membership' ? entry.membership.created_at : entry.request.created_at,
    )
  }
  const entryId = (entry: AdminMembershipTableEntry) =>
    entry.kind === 'membership' ? entry.membership.membership_id : entry.request.request_id
  const direction = options.order === 'asc' ? 1 : -1

  return entries.sort((a, b) => {
    const difference = sortValue(a) - sortValue(b)
    return difference === 0 ? entryId(a).localeCompare(entryId(b)) : difference * direction
  })
}

/**
 * Métricas de membresías derivadas del mismo conjunto filtrado que la tabla.
 * `total` puede venir de `meta.total`; el resto se cuenta sobre todas las filas.
 */
export function getMembershipMetrics(
  memberships: Array<Pick<Membership, 'status' | 'amount_paid'>>,
  total = memberships.length,
): MembershipMetricsData {
  let active = 0
  let expired = 0
  let totalAmount = 0

  for (const membership of memberships) {
    if (membership.status === 'ACTIVE') active += 1
    else if (membership.status === 'EXPIRED') expired += 1
    totalAmount += membership.amount_paid
  }

  return { total, active, expired, totalAmount }
}

/** Etiqueta «Alta»: delega en el helper de F6 para no duplicar zona horaria. */
export function getCreatedAtLabel(iso: string, now = new Date()): string {
  return formatCreatedAt(iso, now)
}

export function getInitials(fullName: string): string {
  const tokens = fullName.trim().split(/\s+/).filter(Boolean)
  if (tokens.length === 0) return '?'
  return tokens
    .slice(0, 2)
    .map((token) => token[0]?.toUpperCase() ?? '')
    .join('')
}

export function getCapacityLabel(confirmed: number, capacity: number): string {
  return `AFORO ${confirmed}/${capacity}`
}

export type AdminWodView = Wod & {
  coachLabel: string
  dayHeader: string
  timeLabel: string
}

export function toWodView(wod: Wod, coachNames: Map<string, string>): AdminWodView {
  return {
    ...wod,
    coachLabel: wod.coach_id
      ? (coachNames.get(wod.coach_id) ?? 'Entrenador')
      : 'Sin asignar',
    dayHeader: formatDayHeader(wod.start_time),
    timeLabel: formatTime(wod.start_time),
  }
}

export function toRosterView(roster: WodRoster) {
  return {
    ...roster,
    waitlist: [...roster.waitlist].sort((a, b) => (a.position ?? 0) - (b.position ?? 0)),
  }
}

export function toMembershipView(membership: Membership) {
  return {
    ...membership,
    statusLabel: MEMBERSHIP_LABELS[membership.status],
    amountLabel: formatAmount(membership.amount_paid),
    startDateLabel: formatCalendarDate(membership.start_date),
    endDateLabel: formatCalendarDate(membership.end_date),
    createdLabel: formatCreatedAt(membership.created_at),
  }
}

export function describeEvent(wod: Wod): string {
  return formatEventDate(wod.start_time, wod.end_time)
}

export function newIdempotencyKey(): string {
  return crypto.randomUUID()
}
