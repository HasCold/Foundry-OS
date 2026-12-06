import type { SearchableOption } from '@/components/ui/searchable-select'

export const DEFAULT_TIME_ZONE = 'Asia/Karachi'

function offsetOf(zone: string, at: Date): string {
  const part = new Intl.DateTimeFormat('en-US', { timeZone: zone, timeZoneName: 'longOffset' })
    .formatToParts(at)
    .find((p) => p.type === 'timeZoneName')?.value
  // longOffset writes zero offsets as plain "GMT".
  return !part || part === 'GMT' ? '+00:00' : part.replace('GMT', '')
}

function buildTimeZones(): SearchableOption[] {
  const now = new Date()
  const zones = Intl.supportedValuesOf('timeZone').filter((z) => z !== 'UTC' && z !== 'GMT')
  const byOffset = zones
    .map((zone) => ({ zone, offset: offsetOf(zone, now) }))
    .sort((a, b) => toMinutes(a.offset) - toMinutes(b.offset) || a.zone.localeCompare(b.zone))
    .map(({ zone, offset }) => ({ value: zone, label: `(UTC${offset}) ${zone.replaceAll('_', ' ')}` }))

  return [
    { value: 'UTC', label: 'UTC — Coordinated Universal Time' },
    { value: 'GMT', label: 'GMT — Greenwich Mean Time' },
    ...byOffset,
  ]
}

function toMinutes(offset: string): number {
  const [h, m] = offset.slice(1).split(':').map(Number)
  return (offset.startsWith('-') ? -1 : 1) * (h * 60 + m)
}

/** IANA zones with their current UTC offset, sorted west to east. */
export const TIME_ZONES: readonly SearchableOption[] = buildTimeZones()
