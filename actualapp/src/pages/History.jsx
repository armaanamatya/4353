import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { formatDate, formatWait, OUTCOME_LABEL } from '../lib/format.js'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'

function OutcomeChip({ outcome }) {
  return <span className={`chip chip--${outcome}`}>{OUTCOME_LABEL[outcome] || outcome}</span>
}

export default function History() {
  const { currentUser } = useAuth()
  const { historyFor } = useData()
  const nav = useNavigate()

  const rows = [...historyFor(currentUser.id)].sort((a, b) => new Date(b.date) - new Date(a.date))
  const served = rows.filter((r) => r.outcome === 'served').length
  const avgWait = rows.length ? Math.round(rows.reduce((s, r) => s + r.waitedMin, 0) / rows.length) : 0

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-title">
          <span className="eyebrow">Your record</span>
          <h1>Queue history</h1>
          <p className="lede">Every service you've lined up for, and how it turned out.</p>
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <span className="stat__label">Total visits</span>
          <span className="stat__num">{rows.length}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Completed</span>
          <span className="stat__num" style={{ color: 'var(--st-served)' }}>{served}</span>
          <span className="stat__foot">Marked served</span>
        </div>
        <div className="stat">
          <span className="stat__label">Average wait</span>
          <span className="stat__num stat__accent">{formatWait(avgWait)}</span>
          <span className="stat__foot">Across all visits</span>
        </div>
      </div>

      <div className="card">
        <div className="card__head">
          <h3 className="card__title">Past queues</h3>
        </div>
        <div className="card__body--flush">
          {rows.length === 0 ? (
            <EmptyState
              icon="history" title="No history yet"
              message="Once you're served or leave a queue, it'll be recorded here."
              action={<button className="btn btn--primary btn--sm" onClick={() => nav('/join')}>Join a queue</button>}
            />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Service</th>
                    <th>Waited</th>
                    <th style={{ textAlign: 'right' }}>Outcome</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td className="mono">{formatDate(r.date)}</td>
                      <td style={{ fontWeight: 500 }}>{r.serviceName}</td>
                      <td className="table__num">{r.outcome === 'noshow' ? '—' : formatWait(r.waitedMin)}</td>
                      <td><div className="row-actions"><OutcomeChip outcome={r.outcome} /></div></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
