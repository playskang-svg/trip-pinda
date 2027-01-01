import { describe, expect, it } from 'vitest'

import { isActiveDeal } from './pricing'

describe('isActiveDeal', () => {
  const now = new Date('2026-11-01T00:00:00Z')
  it('keeps deals with no end date', () => expect(isActiveDeal({}, now)).toBe(true))
  it('removes ended deals', () => expect(isActiveDeal({ endsAt: '2026-10-31' }, now)).toBe(false))
  it('hides deals that have not started', () =>
    expect(isActiveDeal({ startsAt: '2026-11-10' }, now)).toBe(false))
  it('keeps a deal through its final day in Korea time', () =>
    // 2026-11-01T14:00Z is 23:00 KST on the final day.
    expect(isActiveDeal({ endsAt: '2026-11-01' }, new Date('2026-11-01T14:00:00Z'))).toBe(true))
  it('removes a deal from Korea midnight after its final day', () =>
    // 2026-11-01T15:30Z is 00:30 KST on 2026-11-02.
    expect(isActiveDeal({ endsAt: '2026-11-01' }, new Date('2026-11-01T15:30:00Z'))).toBe(false))
})
