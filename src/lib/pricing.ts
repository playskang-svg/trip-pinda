// Deal dates are calendar days in Korea: a deal ending 2026-12-31 is gone
// from 2027-01-01 00:00 KST, not 09:00 KST (UTC midnight).
const dayStartKST = (value: string): Date => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return new Date(value)
  return new Date(Date.UTC(+match[1], +match[2] - 1, +match[3] - 1, 15, 0, 0, 0))
}

const dayEndKST = (value: string): Date => {
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value)
  if (!match) return new Date(value)
  return new Date(Date.UTC(+match[1], +match[2] - 1, +match[3], 14, 59, 59, 999))
}

export const isActiveDeal = (
  deal: { startsAt?: string | null; endsAt?: string | null },
  now: Date,
): boolean => {
  if (deal.startsAt && dayStartKST(deal.startsAt) > now) return false
  if (!deal.endsAt) return true
  return dayEndKST(deal.endsAt) >= now
}

export const formatDate = (value: string | null | undefined): string => {
  if (!value) return ''
  return new Intl.DateTimeFormat('ko-KR', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(value))
}
