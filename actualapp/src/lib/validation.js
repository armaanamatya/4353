// Client-side validators. Each returns an error string, or '' when valid.
// Kept framework-agnostic so forms can compose them.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function required(value, label = 'This field') {
  return String(value ?? '').trim() ? '' : `${label} is required.`
}

export function email(value) {
  const v = String(value ?? '').trim()
  if (!v) return 'Email is required.'
  return EMAIL_RE.test(v) ? '' : 'Enter a valid email address.'
}

export function minLen(value, n, label = 'This field') {
  const v = String(value ?? '')
  if (!v) return `${label} is required.`
  return v.length >= n ? '' : `${label} must be at least ${n} characters.`
}

export function maxLen(value, n, label = 'This field') {
  return String(value ?? '').length <= n ? '' : `${label} must be ${n} characters or fewer.`
}

export function matches(a, b, label = 'Passwords') {
  return a === b ? '' : `${label} do not match.`
}

// Whole-number minutes within a sensible range.
export function duration(value, { min = 1, max = 480 } = {}) {
  const v = String(value ?? '').trim()
  if (!v) return 'Expected duration is required.'
  if (!/^\d+$/.test(v)) return 'Enter a whole number of minutes.'
  const n = Number(v)
  if (n < min) return `Duration must be at least ${min} minute.`
  if (n > max) return `Duration must be ${max} minutes or fewer.`
  return ''
}

// Run a map of { field: () => error } and return { errors, isValid }.
export function runValidators(validators) {
  const errors = {}
  for (const key of Object.keys(validators)) {
    const err = validators[key]()
    if (err) errors[key] = err
  }
  return { errors, isValid: Object.keys(errors).length === 0 }
}
