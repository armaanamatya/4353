import { useNavigate } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { formatWait } from '../lib/format.js'
import Icon from '../components/Icon.jsx'
import { PriorityChip, OpenChip } from '../components/Chips.jsx'

export default function AdminDashboard() {
  const { services, entries, queueLength, toggleServiceOpen } = useData()
  const nav = useNavigate()

  const openCount = services.filter((s) => s.isOpen).length
  const waiting = services.reduce((sum, s) => sum + queueLength(s.id), 0)
  const serving = entries.filter((e) => e.status === 'serving').length
  const busiest = [...services].sort((a, b) => queueLength(b.id) - queueLength(a.id))[0]

  const manage = (serviceId) => nav('/admin/queues', { state: { serviceId } })

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-title">
          <span className="eyebrow">Operations</span>
          <h1>Admin dashboard</h1>
          <p className="lede">Watch every queue at a glance and open or close services on the fly.</p>
        </div>
        <button className="btn btn--primary" onClick={() => nav('/admin/services')}>
          <Icon name="plus" size={18} /> New service
        </button>
      </div>

      <div className="stat-grid">
        <div className="stat">
          <span className="stat__label">Open services</span>
          <span className="stat__num">{openCount}<span className="muted" style={{ fontSize: '1rem' }}> / {services.length}</span></span>
        </div>
        <div className="stat">
          <span className="stat__label">People waiting</span>
          <span className="stat__num stat__accent">{waiting}</span>
          <span className="stat__foot">Across all queues</span>
        </div>
        <div className="stat">
          <span className="stat__label">Being served</span>
          <span className="stat__num" style={{ color: 'var(--st-serving)' }}>{serving}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Busiest queue</span>
          <span className="stat__num" style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)' }}>{busiest ? busiest.name : '—'}</span>
          <span className="stat__foot">{busiest ? `${queueLength(busiest.id)} in line` : ''}</span>
        </div>
      </div>

      <div className="card">
        <div className="card__head">
          <h3 className="card__title">Services</h3>
          <span className="eyebrow">Quick actions</span>
        </div>
        <div className="card__body--flush">
          <div style={{ overflowX: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Service</th>
                  <th>Priority</th>
                  <th>In line</th>
                  <th>Est. clear</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {services.map((s) => {
                  const len = queueLength(s.id)
                  return (
                    <tr key={s.id}>
                      <td>
                        <div className="cluster" style={{ gap: 10 }}>
                          <div className="svc__icon" style={{ width: 34, height: 34 }}><Icon name={s.icon} size={17} /></div>
                          <span style={{ fontWeight: 600 }}>{s.name}</span>
                        </div>
                      </td>
                      <td><PriorityChip priority={s.priority} /></td>
                      <td className="table__num">{len}</td>
                      <td className="table__num">{formatWait(len * s.duration)}</td>
                      <td><OpenChip open={s.isOpen} /></td>
                      <td>
                        <div className="row-actions">
                          <button
                            className={`btn btn--sm ${s.isOpen ? 'btn--danger' : 'btn--ghost'}`}
                            onClick={() => toggleServiceOpen(s.id)}
                          >
                            <Icon name="power" size={15} /> {s.isOpen ? 'Close' : 'Open'}
                          </button>
                          <button className="btn btn--ghost btn--sm" onClick={() => manage(s.id)}>
                            Manage <Icon name="chevron" size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}
