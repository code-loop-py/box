import type { PlanDuration } from '@/types/api'
import { BOX_TIME_ZONE } from '@/lib/constants'

export const PLAN_DURATION_OPTIONS = [
  { value: 'MONTHLY', label: 'Mensual · 30 días' },
  { value: 'BIWEEKLY', label: 'Quincenal · 15 días' },
  { value: 'WEEKLY', label: 'Semanal · 7 días' },
  { value: 'DAILY', label: 'Por día · 1 día' },
] as const

const DURATION_LABELS: Record<PlanDuration, string> = {
  DAILY: 'Por día',
  WEEKLY: 'Semanal',
  BIWEEKLY: 'Quincenal',
  MONTHLY: 'Mensual',
}

export function getPlanDurationLabel(duration: PlanDuration): string {
  return DURATION_LABELS[duration]
}

export function getBoxToday(): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BOX_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date())
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((part) => part.type === type)?.value ?? ''
  return `${get('year')}-${get('month')}-${get('day')}`
}

export function estimatePlanPrice(
  basePrice: number,
  discountPercentage?: number,
  validUntil?: string,
  today = getBoxToday(),
): number {
  if (
    discountPercentage === undefined ||
    !validUntil ||
    validUntil < today ||
    !Number.isFinite(basePrice) ||
    !Number.isFinite(discountPercentage)
  ) {
    return basePrice
  }
  const discountedPrice = (basePrice * (100 - discountPercentage)) / 100
  return Math.round((discountedPrice + Number.EPSILON) * 100) / 100
}
