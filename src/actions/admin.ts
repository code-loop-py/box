import { ApiError } from '@/api/client'
import { cancelWod, createWod, updateWod } from '@/api/admin-wods'
import { deleteUser, registerUser, updateUser } from '@/api/admin-users'
import { cancelBooking as removeBooking } from '@/api/admin-bookings'
import {
  createPlan,
  deletePlan,
  updatePlan,
} from '@/api/admin-plans'
import {
  confirmPlanRequestPayment,
  type ConfirmPlanRequestPaymentPayload,
} from '@/api/admin-plan-requests'
import {
  createMembership,
  updateMembershipStatus,
} from '@/api/admin-memberships'
import { getClientToken } from '@/lib/client-session'
import { actionFailure, getErrorMessage } from '@/lib/errors'
import { notifyDataChange } from '@/lib/refresh-bus'
import type { ActionResult, CreatePlanPayload, UpdatePlanPayload } from '@/types/api'

type MembershipStatusValue = 'ACTIVE' | 'FROZEN' | 'CANCELLED'

type CreateUserInput = {
  email: string
  password: string
  full_name: string
  phone?: string
  emergency_contact?: string
  role?: 'ATHLETE' | 'COACH' | 'ADMIN'
}

export type UpdateUserInput = {
  full_name?: string
  phone?: string | null
  emergency_contact?: string | null
  role?: 'ATHLETE' | 'COACH' | 'ADMIN'
}

type CreateWodInput = {
  title: string
  description?: string
  start_time: string
  end_time: string
  max_capacity?: number
  coach_id?: string
}

type UpdateWodInput = Partial<Omit<CreateWodInput, 'coach_id'>> & {
  coach_id?: string | null
}

type CreateMembershipInput = {
  user_id: string
  plan_id: string
  start_date: string
  end_date: string
  payment_method: 'CASH' | 'TRANSFER' | 'CREDIT_CARD'
  notes?: string
}

async function run(
  action: (token: string) => Promise<unknown>,
  describeSuccess?: (data: unknown) => string,
): Promise<ActionResult> {
  const token = getClientToken()
  if (!token) {
    return actionFailure('AUTH_TOKEN_MISSING', getErrorMessage('AUTH_TOKEN_MISSING'))
  }
  try {
    const data = await action(token)
    notifyDataChange()
    return { ok: true, ...(describeSuccess ? { message: describeSuccess(data) } : {}) }
  } catch (error) {
    if (error instanceof ApiError) {
      return actionFailure(
        error.code,
        getErrorMessage(error.code, error.message),
        error.requestId,
        error.details,
      )
    }
    return actionFailure('INTERNAL_ERROR', getErrorMessage('INTERNAL_ERROR'))
  }
}

export async function createUserAction(input: CreateUserInput) {
  // `@OptionalAuth()` en el backend: un token vencido adjunto produce 401.
  return run((token) => registerUser(token, input))
}

export async function updateUserAction(userId: string, input: UpdateUserInput) {
  return run(
    (token) => updateUser(token, userId, input),
    () => 'Usuario actualizado',
  )
}

export async function deleteUserAction(userId: string) {
  return run((token) => deleteUser(token, userId))
}

export async function createWodAction(input: CreateWodInput) {
  return run((token) => createWod(token, input))
}

export async function updateWodAction(wodId: string, input: UpdateWodInput) {
  return run((token) => updateWod(token, wodId, input))
}

export async function cancelWodAction(wodId: string) {
  return run(
    (token) => cancelWod(token, wodId),
    (data) => {
      const result = data as { cancelled_bookings?: number }
      return `Turno cancelado. Se cancelaron ${result.cancelled_bookings ?? 0} reservas.`
    },
  )
}

export async function cancelBookingAction(bookingId: string) {
  return run(
    (token) => removeBooking(token, bookingId),
    (data) => {
      const result = data as { promoted?: boolean }
      return result.promoted
        ? 'Se promovió a la siguiente persona de la lista de espera.'
        : 'La reserva se canceló correctamente.'
    },
  )
}

export async function createMembershipAction(
  input: CreateMembershipInput,
  idempotencyKey: string,
) {
  return run((token) => createMembership(token, input, idempotencyKey))
}

export async function confirmPlanRequestPaymentAction(
  requestId: string,
  input: ConfirmPlanRequestPaymentPayload,
  idempotencyKey: string,
) {
  return run((token) =>
    confirmPlanRequestPayment(token, requestId, input, idempotencyKey),
  )
}

export async function createPlanAction(input: CreatePlanPayload) {
  return run((token) => createPlan(token, input), () => 'Plan creado correctamente.')
}

export async function updatePlanAction(planId: string, input: UpdatePlanPayload) {
  return run((token) => updatePlan(token, planId, input), () => 'Plan actualizado correctamente.')
}

export async function deletePlanAction(planId: string) {
  return run((token) => deletePlan(token, planId), () => 'Plan eliminado correctamente.')
}

export async function updateMembershipStatusAction(
  membershipId: string,
  status: MembershipStatusValue,
) {
  return run((token) => updateMembershipStatus(token, membershipId, status))
}
