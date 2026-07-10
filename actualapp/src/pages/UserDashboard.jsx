import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { formatWait, timeAgo, ticketCode } from '../lib/format.js'
import Icon from '../components/Icon.jsx'
import QueueBoard from '../components/QueueBoard.jsx'
import EmptyState from '../components/EmptyState.jsx'
import { PriorityChip } from '../components/Chips.jsx'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 18) return 'Good afternoon'
  return 'Good evening'
}

export default function UserDashboard() {
  const { currentUser } = useAuth()
  const { services, userActiveEntries, positionOf, waitFor, queueLength, notificationsFor, joinQueue } = useData()
  const nav = useNavigate()

  const active = userActiveEntries(currentUser.id)
  const primary = active[0]
  const primarySvc = primary && services.find((s) => s.id === primary.serviceId)
  const openServices = services.filter((s) => s.isOpen)
  const recent = notificationsFor(currentUser).slice(0, 4)

  const bestPos = active.length ? Math.min(...active.map((e) => positionOf(e))) : null
  const soonestWait = active.length ? Math.min(...active.map((e) => waitFor(e))) : null

  const handleJoin = (id) => {
    const res = joinQueue(currentUser, id)
    if (res.ok) nav('/queue')
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-title">
          <span className="eyebrow">{new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}</span>
          <h1>{greeting()}, {currentUser.name.split(' ')[0]}.</h1>
        </div>
        <button className="btn btn--primary" onClick={() => nav('/join')}>
          <Icon name="join" size={18} /> Join a queue
        </button>
      </div>

      {/* At-a-glance */}
      <div className="stat-grid">
        <div className="stat">
          <span className="stat__label">Active queues</span>
          <span className="stat__num">{active.length}</span>
          <span className="stat__foot">{active.length ? 'You are currently in line' : 'Not in any line right now'}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Best position</span>
          <span className="stat__num">{bestPos ? `#${bestPos}` : '—'}</span>
          <span className="stat__foot">{primarySvc ? primarySvc.name : 'Join a service to get a spot'}</span>
        </div>
        <div className="stat">
          <span className="stat__label">Soonest wait</span>
          <span className="stat__num stat__accent">{soonestWait != null ? formatWait(soonestWait) : '—'}</span>
          <span className="stat__foot">Estimated from average service time</span>
        </div>
        <div className="stat">
          <span className="stat__label">Services open</span>
          <span className="stat__num">{openServices.length}</span>
          <span className="stat__foot">of {services.length} total services</span>
        </div>
      </div>

      <div className="split-2">
        {/* Current queue status */}
        <div className="stack">
          <div className="between">
            <h2>Current queue</h2>
            {primary && <button className="btn btn--ghost btn--sm" onClick={() => nav('/queue')}>Open status <Icon name="chevron" size={15} /></button>}
          </div>

          {primary ? (
            <>
              <QueueBoard
                service={primarySvc}
                position={positionOf(primary)}
                total={queueLength(primary.serviceId)}
                waitMins={waitFor(primary)}
                status={primary.status}
                ticket={ticketCode(primarySvc, primary)}
              />
              {active.length > 1 && (
                <p className="muted" style={{ fontSize: '0.86rem' }}>
                  You're also in {active.length - 1} other {active.length - 1 === 1 ? 'queue' : 'queues'}. See all on the Queue Status screen.
                </p>
              )}
            </>
          ) : (
            <div className="card">
              <EmptyState
                icon="status"
                title="You're not in any queue"
                message="Pick a service to join and your live position will show up here."
                action={<button className="btn btn--primary btn--sm" onClick={() => nav('/join')}>Browse services</button>}
              />
            </div>
          )}
        </div>

        {/* Notifications summary */}
        <div className="card">
          <div className="card__head">
            <h3 className="card__title">Notifications</h3>
            <span className="eyebrow">Recent</span>
          </div>
          <div className="card__body--flush">
            {recent.length ? (
              recent.map((n) => (
                <div key={n.id} className={`notif ${n.read ? 'is-read' : 'is-unread'}`}>
                  <span className="notif__dot" />
                  <div>
                    <div className="notif__title">{n.title}</div>
                    <div className="notif__msg">{n.message}</div>
                    <div className="notif__time mono">{timeAgo(n.createdAt)}</div>
                  </div>
                </div>
              ))
            ) : (
              <EmptyState icon="bell" title="Nothing yet" message="Queue updates appear here." />
            )}
          </div>
        </div>
      </div>

      {/* Available services */}
      <div className="stack">
        <div className="between">
          <h2>Active services</h2>
          <button className="btn btn--ghost btn--sm" onClick={() => nav('/join')}>See all</button>
        </div>
        <div className="grid-3">
          {openServices.slice(0, 3).map((s) => (
            <div key={s.id} className="svc">
              <div className="svc__top">
                <div className="svc__icon"><Icon name={s.icon} size={20} /></div>
                <PriorityChip priority={s.priority} />
              </div>
              <div>
                <div className="svc__name">{s.name}</div>
                <div className="svc__meta">
                  <div className="svc__metric">
                    <span className="svc__metric-num">{queueLength(s.id)}</span>
                    <span className="svc__metric-label">In line</span>
                  </div>
                  <div className="svc__metric">
                    <span className="svc__metric-num">{formatWait(queueLength(s.id) * s.duration)}</span>
                    <span className="svc__metric-label">Est. wait</span>
                  </div>
                </div>
              </div>
              <button className="btn btn--amber btn--sm btn--block" onClick={() => handleJoin(s.id)}>Join queue</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
