import { describe, expect, it } from 'vitest'

import { metaRangeLabel, parseMetaRange, resolveMetaRange, todayIn } from './metaDateRange'

// 23 Dec 2026, 20:00 UTC: already 24 Dec in India.
const NOW = new Date('2026-12-23T20:00:00Z')
const preset = (p: Parameters<typeof resolveMetaRange>[0]): ReturnType<typeof resolveMetaRange> =>
  resolveMetaRange(p, 'Asia/Kolkata', NOW)

describe('meta date range', () => {
  it('uses the account time zone for today', () => {
    expect(todayIn('Asia/Kolkata', NOW)).toBe('2026-12-24')
    expect(todayIn('America/Los_Angeles', NOW)).toBe('2026-12-23')
    expect(todayIn('Not/AZone', NOW)).toBe('2026-12-23')
  })

  it('resolves presets like Meta (last N days end yesterday)', () => {
    expect(preset({ kind: 'preset', preset: 'today' })).toMatchObject({
      since: '2026-12-24',
      until: '2026-12-24',
    })
    expect(preset({ kind: 'preset', preset: 'yesterday' })).toMatchObject({
      since: '2026-12-23',
      until: '2026-12-23',
    })
    expect(preset({ kind: 'preset', preset: 'last_7d' })).toMatchObject({
      since: '2026-12-17',
      until: '2026-12-23',
    })
    expect(preset({ kind: 'preset', preset: 'last_90d' })).toMatchObject({
      since: '2026-09-25',
      until: '2026-12-23',
    })
    expect(preset({ kind: 'preset', preset: 'this_month' })).toMatchObject({
      since: '2026-12-01',
      until: '2026-12-24',
    })
    expect(preset({ kind: 'preset', preset: 'last_month' })).toMatchObject({
      since: '2026-11-01',
      until: '2026-11-30',
    })
  })

  it('parses the URL, swapping reversed custom dates and defaulting to 30 days', () => {
    expect(parseMetaRange({})).toEqual({ kind: 'preset', preset: 'last_30d' })
    expect(parseMetaRange({ range: 'bogus' })).toEqual({ kind: 'preset', preset: 'last_30d' })
    expect(parseMetaRange({ since: '2026-12-10', until: '2026-12-01' })).toEqual({
      kind: 'custom',
      since: '2026-12-01',
      until: '2026-12-10',
    })
    expect(parseMetaRange({ since: '2026-12-1', until: '2026-12-10' }).kind).toBe('preset')
  })

  it('keeps custom ranges within the last 90 days and today', () => {
    const r = preset({ kind: 'custom', since: '2026-01-01', until: '2027-01-05' })
    expect(r).toEqual({ since: '2026-09-25', until: '2026-12-24', clamped: true })
    expect(preset({ kind: 'custom', since: '2026-12-01', until: '2026-12-10' }).clamped).toBe(false)
  })

  it('labels ranges', () => {
    expect(metaRangeLabel({ since: '2026-12-01', until: '2026-12-22' })).toBe('1 Dec – 22 Dec 2026')
    expect(metaRangeLabel({ since: '2026-12-22', until: '2026-12-22' })).toBe('22 Dec 2026')
  })
})
