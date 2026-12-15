const int = new Intl.NumberFormat('en-US')
const one = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 })
const floor1 = (n: number) => Math.floor(n * 10) / 10

/** 9,999 → 10.5K → 1.2M, like the English app. */
export function count(n: number): string {
  if (n < 10_000) return int.format(n)
  if (n < 1_000_000) return `${one.format(floor1(n / 1000))}K`
  return `${one.format(floor1(n / 1_000_000))}M`
}

export function postDate(iso: string): string {
  if (!iso) return ''
  const d = new Date(`${iso}T00:00:00`)
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  const days = Math.round((today.getTime() - d.getTime()) / 86_400_000)
  if (days === 0) return 'Today'
  if (days > 0 && days < 7) return `${days} day${days > 1 ? 's' : ''} ago`
  return d.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'long',
    year: d.getFullYear() === now.getFullYear() ? undefined : 'numeric',
  })
}

export const cleanUsername = (s: string) =>
  s.normalize('NFD').toLowerCase().replace(/\s+/g, '_').replace(/[^a-z0-9._]/g, '').slice(0, 30)
