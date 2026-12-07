import { describe, expect, it } from 'vitest'
import { estimatePlanPrice, getPlanDurationLabel } from './plans'

describe('plans presentation helpers', () => {
  it('uses the discount through its inclusive validity date', () => {
    expect(estimatePlanPrice(100.05, 10, '2026-11-15', '2026-11-15')).toBe(90.05)
    expect(estimatePlanPrice(100.05, 10, '2026-11-14', '2026-11-15')).toBe(100.05)
  })

  it('maps plan duration to the labels used by the catalog', () => {
    expect(getPlanDurationLabel('BIWEEKLY')).toBe('Quincenal')
  })
})
