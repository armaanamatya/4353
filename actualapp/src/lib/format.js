// Pure display formatters — no state, safe to unit test later.

export function initials(name = '') {
  const parts = name.trim().split(/\s+/)
  if (!parts[0]) return '?'
  return (parts[0][0] + (parts[1]?.[0] || '')).toUpperCase()
}

// "0 min" | "12 min" | "1 hr 5 min"
export function formatWait(mins) {
  const m = Math.max(0, Math.round(mins))
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  const r = m % 60
  return r ? `${h} hr ${r} min` : `${h} hr`
}

// "just now" | "9 min ago" | "2 hr ago" | "3 days ago"
export function timeAgo(iso) {
  const diff = Date.now() - new Date(iso).getTime()
  const mins = Math.floor(diff / 60_000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins} min ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs} hr ago`
  const days = Math.floor(hrs / 24)
  return `${days} day${days > 1 ? 's' : ''} ago`
}

// "Jun 30, 2026"
export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
}

export function formatClock(date = new Date()) {
  return date.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })
}

// Printed-ticket code, e.g. "FIN-003" — reinforces the take-a-number motif.
export function ticketCode(service, entry) {
  const p = (service?.name || 'QS').replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
  const n = String(entry?.id || '000').split('-').pop().slice(-3).padStart(3, '0')
  return `${p}-${n}`
}

// Human labels for the queue-status state machine.
export const STATUS_LABEL = {
  waiting: 'Waiting',
  almost: 'Almost ready',
  serving: 'Being served',
  served: 'Served',
  left: 'Left queue',
  noshow: 'No-show',
}

export const OUTCOME_LABEL = {
  served: 'Served',
  left: 'Left',
  noshow: 'No-show',
}

export const PRIORITY_LABEL = { low: 'Low', medium: 'Medium', high: 'High' }

// Active statuses are the ones that occupy a spot in line.
export const ACTIVE_STATUSES = ['serving', 'almost', 'waiting']
