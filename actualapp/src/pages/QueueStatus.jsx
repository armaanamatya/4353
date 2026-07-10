import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { initials, formatWait, ticketCode, STATUS_LABEL } from '../lib/format.js'
import QueueBoard from '../components/QueueBoard.jsx'
import { StatusChip } from '../components/Chips.jsx'
import EmptyState from '../components/EmptyState.jsx'
import Icon from '../components/Icon.jsx'

const STEPS = [
  { key: 'waiting', label: 'Waiting' },
  { key: 'almost', label: 'Almost ready' },
  { key: 'serving', label: 'Being served' },
  { key: 'served', label: 'Served' },
]

function Timeline({ status }) {
  const idx = STEPS.findIndex((s) => s.key === status)
  return (
    <div className="timeline">
      {STEPS.map((s, i) => {
        const state = i < idx ? 'is-done' : i === idx ? 'is-current' : ''
        return (
          <div key={s.key} className={`tl-step ${state}`}>
            <div className="tl-step__bar" />
            <div className="tl-step__dot" />
            <span className={`tl-step__label ${i > idx ? 'is-muted' : ''}`}>{s.label}</span>
          </div>
        )
      })}
    </div>
  )
}

export default function QueueStatus() {
  const { currentUser } = useAuth()
  const { services, userActiveEntries, activeQueue, positionOf, waitFor, queueLength, leaveQueue } = useData()
  const nav = useNavigate()

  const active = userActiveEntries(currentUser.id)
  const [selectedId, setSelectedId] = useState(active[0]?.id)

  // Keep selection valid as queues change.
  useEffect(() => {
    if (!active.some((e) => e.id === selectedId)) setSelectedId(active[0]?.id)
  }, [active, selectedId])

  if (active.length === 0) {
    return (
      <div className="page">
        <div className="card">
          <EmptyState
            icon="status"
            title="You're not in any queue"
            message="Once you join a service, your live position, wait time, and status updates show here."
            action={<button className="btn btn--primary" onClick={() => nav('/join')}><Icon name="join" size={17} /> Join a queue</button>}
          />
        </div>
      </div>
    )
  }

  const entry = active.find((e) => e.id === selectedId) || active[0]
  const svc = services.find((s) => s.id === entry.serviceId)
  const queue = activeQueue(entry.serviceId)

  return (
    <div className="page">
      {active.length > 1 && (
        <div className="queue-picker">
          {active.map((e) => {
            const s = services.find((x) => x.id === e.serviceId)
            return (
              <button
                key={e.id}
                className={`queue-tab${e.id === entry.id ? ' is-active' : ''}`}
                onClick={() => setSelectedId(e.id)}
              >
                {s.name} <span className="queue-tab__count mono">#{positionOf(e)}</span>
              </button>
            )
          })}
        </div>
      )}

      <QueueBoard
        service={svc}
        position={positionOf(entry)}
        total={queueLength(entry.serviceId)}
        waitMins={waitFor(entry)}
        status={entry.status}
        ticket={ticketCode(svc, entry)}
      />

      <div className="split-2">
        <div className="card">
          <div className="card__head">
            <h3 className="card__title">Line ahead of you</h3>
            <span className="eyebrow">{queue.length} in queue</span>
          </div>
          <div className="card__body">
            <div className="rail">
              {queue.map((e) => {
                const pos = positionOf(e)
                const me = e.userId === currentUser.id
                return (
                  <div key={e.id} className={`rail__item${me ? ' is-me' : ''}${e.status === 'serving' ? ' is-serving' : ''}`}>
                    <span className="rail__pos mono">{pos}</span>
                    <span className="rail__avatar">{initials(e.userName)}</span>
                    <span className="rail__name">{me ? 'You' : e.userName}</span>
                    <span className="rail__tag"><StatusChip status={e.status} /></span>
                  </div>
                )
              })}
            </div>
          </div>
        </div>

        <div className="stack">
          <div className="card card--pad">
            <h3 className="card__title" style={{ marginBottom: 16 }}>Status</h3>
            <Timeline status={entry.status} />
            <p className="muted" style={{ fontSize: '0.86rem', marginTop: 18 }}>
              {entry.status === 'serving'
                ? "It's your turn — head to the counter."
                : entry.status === 'almost'
                ? "You're next up. Stay close by."
                : `We'll move you up as people ahead are served. Currently ${STATUS_LABEL[entry.status].toLowerCase()}.`}
            </p>
          </div>

          <div className="card card--pad">
            <div className="between" style={{ marginBottom: 4 }}>
              <div>
                <div className="eyebrow">Ticket {ticketCode(svc, entry)}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontWeight: 600, marginTop: 4 }}>{svc.name}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="stat__num" style={{ fontSize: '1.5rem' }}>{formatWait(waitFor(entry))}</div>
                <div className="eyebrow">Est. wait</div>
              </div>
            </div>
            <button className="btn btn--danger btn--block" style={{ marginTop: 14 }} onClick={() => leaveQueue(entry.id)}>
              <Icon name="close" size={16} /> Leave this queue
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
