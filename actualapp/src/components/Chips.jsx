import { STATUS_LABEL, PRIORITY_LABEL } from '../lib/format.js'

// Status chip — the visible face of the queue state machine.
export function StatusChip({ status }) {
  return <span className={`chip chip--${status}`}>{STATUS_LABEL[status] || status}</span>
}

export function PriorityChip({ priority }) {
  return (
    <span className={`chip chip--nodot chip--pri-${priority}`}>{PRIORITY_LABEL[priority] || priority}</span>
  )
}

export function OpenChip({ open }) {
  return (
    <span className={`chip ${open ? 'chip--open' : 'chip--closed'}`}>{open ? 'Open' : 'Closed'}</span>
  )
}
