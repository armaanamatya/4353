import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { initials, timeAgo, formatWait } from '../lib/format.js'
import Icon from '../components/Icon.jsx'
import { StatusChip, PriorityChip, OpenChip } from '../components/Chips.jsx'
import EmptyState from '../components/EmptyState.jsx'

export default function QueueManagement() {
  const { services, activeQueue, queueLength, serveNext, reorderEntry, removeEntry, toggleServiceOpen } = useData()
  const loc = useLocation()

  const [serviceId, setServiceId] = useState(
    loc.state?.serviceId || services.find((s) => s.isOpen)?.id || services[0]?.id
  )
  const svc = services.find((s) => s.id === serviceId)
  const queue = activeQueue(serviceId)
  const total = queue.length

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-title">
          <span className="eyebrow">Live control</span>
          <h1>Queue management</h1>
          <p className="lede">Pick a service to see who's in line. Reorder, remove, or serve the next person.</p>
        </div>
      </div>

      {/* Service picker */}
      <div className="queue-picker">
        {services.map((s) => (
          <button
            key={s.id}
            className={`queue-tab${s.id === serviceId ? ' is-active' : ''}`}
            onClick={() => setServiceId(s.id)}
          >
            {s.name} <span className="queue-tab__count mono">{queueLength(s.id)}</span>
          </button>
        ))}
      </div>

      <div className="card">
        <div className="card__head">
          <div className="cluster" style={{ gap: 12 }}>
            <div className="svc__icon"><Icon name={svc.icon} size={20} /></div>
            <div>
              <div className="cluster" style={{ gap: 8 }}>
                <h3 className="card__title">{svc.name}</h3>
                <OpenChip open={svc.isOpen} />
                <PriorityChip priority={svc.priority} />
              </div>
              <div className="muted" style={{ fontSize: '0.84rem', marginTop: 2 }}>
                {total} in line · avg {svc.duration} min · est. clear {formatWait(total * svc.duration)}
              </div>
            </div>
          </div>
          <div className="cluster">
            <button className="btn btn--ghost btn--sm" onClick={() => toggleServiceOpen(serviceId)}>
              <Icon name="power" size={15} /> {svc.isOpen ? 'Close' : 'Open'}
            </button>
            <button className="btn btn--amber" onClick={() => serveNext(serviceId)} disabled={total === 0}>
              <Icon name="serve" size={16} /> Serve next
            </button>
          </div>
        </div>

        <div className="card__body--flush">
          {total === 0 ? (
            <EmptyState icon="queue" title="No one in this queue" message="When people join, they'll line up here in order." />
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th style={{ width: 56 }}>#</th>
                    <th>Person</th>
                    <th>Priority</th>
                    <th>Waiting</th>
                    <th>Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((e, i) => (
                    <tr key={e.id} style={e.status === 'serving' ? { background: 'var(--st-serving-bg)' } : undefined}>
                      <td className="table__num" style={{ fontWeight: 700 }}>{i + 1}</td>
                      <td>
                        <div className="cluster" style={{ gap: 10 }}>
                          <span className="rail__avatar">{initials(e.userName)}</span>
                          <span style={{ fontWeight: 500 }}>{e.userName}</span>
                        </div>
                      </td>
                      <td><PriorityChip priority={e.priority} /></td>
                      <td className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-2)' }}>{timeAgo(e.joinedAt)}</td>
                      <td><StatusChip status={e.status} /></td>
                      <td>
                        <div className="row-actions">
                          <button className="btn btn--ghost btn--icon btn--sm" aria-label="Move up"
                            disabled={i === 0} onClick={() => reorderEntry(e.id, 'up')}>
                            <Icon name="up" size={15} />
                          </button>
                          <button className="btn btn--ghost btn--icon btn--sm" aria-label="Move down"
                            disabled={i === total - 1} onClick={() => reorderEntry(e.id, 'down')}>
                            <Icon name="down" size={15} />
                          </button>
                          <button className="btn btn--danger btn--icon btn--sm" aria-label="Remove from queue"
                            onClick={() => removeEntry(e.id)}>
                            <Icon name="trash" size={15} />
                          </button>
                        </div>
                      </td>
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
