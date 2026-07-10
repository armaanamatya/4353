import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { formatWait } from '../lib/format.js'
import Icon from '../components/Icon.jsx'
import Field from '../components/Field.jsx'
import { PriorityChip, OpenChip } from '../components/Chips.jsx'
import EmptyState from '../components/EmptyState.jsx'

export default function JoinQueue() {
  const { currentUser } = useAuth()
  const { services, queueLength, joinQueue, leaveQueue, userActiveEntries } = useData()
  const nav = useNavigate()
  const [q, setQ] = useState('')

  const myEntries = userActiveEntries(currentUser.id)
  const myServiceIds = new Set(myEntries.map((e) => e.serviceId))

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase()
    if (!t) return services
    return services.filter((s) => (s.name + ' ' + s.description).toLowerCase().includes(t))
  }, [services, q])

  const join = (id) => { if (joinQueue(currentUser, id).ok) nav('/queue') }
  const leave = (serviceId) => {
    const entry = myEntries.find((e) => e.serviceId === serviceId)
    if (entry) leaveQueue(entry.id)
  }

  return (
    <div className="page">
      <div className="page-head">
        <div className="page-title">
          <span className="eyebrow">Find a service</span>
          <h1>Join a queue</h1>
          <p className="lede">Pick a service to line up for. You'll get a live position and an estimated wait based on the average service time.</p>
        </div>
      </div>

      <div style={{ maxWidth: 380 }}>
        <Field
          label="Search services" name="search" placeholder="Try 'financial' or 'IT'"
          value={q} onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {shown.length === 0 ? (
        <div className="card"><EmptyState icon="search" title="No services match" message="Try a different search term." /></div>
      ) : (
        <div className="grid-2">
          {shown.map((s) => {
            const joined = myServiceIds.has(s.id)
            const len = queueLength(s.id)
            return (
              <div key={s.id} className={`svc ${s.isOpen ? 'svc--interactive' : 'svc--closed'}`}>
                <div className="svc__top">
                  <div className="cluster" style={{ gap: 12 }}>
                    <div className="svc__icon"><Icon name={s.icon} size={20} /></div>
                    <div>
                      <div className="svc__name">{s.name}</div>
                      <div className="cluster" style={{ gap: 8, marginTop: 4 }}>
                        <OpenChip open={s.isOpen} />
                        <PriorityChip priority={s.priority} />
                      </div>
                    </div>
                  </div>
                </div>

                <p className="svc__desc">{s.description}</p>

                <div className="svc__meta">
                  <div className="svc__metric">
                    <span className="svc__metric-num">{len}</span>
                    <span className="svc__metric-label">In line</span>
                  </div>
                  <div className="svc__metric">
                    <span className="svc__metric-num">{formatWait(len * s.duration)}</span>
                    <span className="svc__metric-label">Est. wait</span>
                  </div>
                  <div className="svc__metric">
                    <span className="svc__metric-num">{s.duration}m</span>
                    <span className="svc__metric-label">Avg. visit</span>
                  </div>
                </div>

                <div className="svc__foot">
                  {joined ? (
                    <>
                      <span className="chip chip--almost">You're in line</span>
                      <button className="btn btn--danger btn--sm" onClick={() => leave(s.id)}>Leave queue</button>
                    </>
                  ) : s.isOpen ? (
                    <>
                      <span className="muted" style={{ fontSize: '0.82rem' }}>Ready when you are</span>
                      <button className="btn btn--amber btn--sm" onClick={() => join(s.id)}>
                        <Icon name="join" size={16} /> Join queue
                      </button>
                    </>
                  ) : (
                    <>
                      <span className="muted" style={{ fontSize: '0.82rem' }}>Currently closed</span>
                      <button className="btn btn--ghost btn--sm" disabled>Unavailable</button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
