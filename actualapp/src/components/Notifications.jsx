import { useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { timeAgo } from '../lib/format.js'
import Icon from './Icon.jsx'
import EmptyState from './EmptyState.jsx'

// Bell + dropdown popover of in-app notifications for the current user.
export default function Notifications({ open, onToggle, onClose }) {
  const { currentUser } = useAuth()
  const { notificationsFor, unreadCount, markNotificationsRead } = useData()
  const ref = useRef(null)

  const list = notificationsFor(currentUser)
  const unread = unreadCount(currentUser)

  // Mark read shortly after opening.
  useEffect(() => {
    if (!open) return
    const t = setTimeout(() => markNotificationsRead(currentUser), 700)
    return () => clearTimeout(t)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // Close on outside click.
  useEffect(() => {
    if (!open) return
    const onDoc = (e) => { if (ref.current && !ref.current.contains(e.target)) onClose() }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open, onClose])

  return (
    <div className="bell" ref={ref} style={{ position: 'relative' }}>
      <button
        className="btn btn--ghost btn--icon"
        onClick={onToggle}
        aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}
        aria-expanded={open}
      >
        <Icon name="bell" size={19} />
        {unread > 0 && <span className="bell__count badge-count">{unread}</span>}
      </button>

      {open && (
        <div className="notif-pop" role="menu">
          <div className="notif-pop__head">
            <strong style={{ fontFamily: 'var(--font-display)' }}>Notifications</strong>
            <span className="eyebrow">{unread} new</span>
          </div>
          <div className="notif-list">
            {list.length === 0 ? (
              <EmptyState icon="bell" title="You're all caught up" message="Queue updates and status changes show up here." />
            ) : (
              list.map((n) => (
                <div key={n.id} className={`notif ${n.read ? 'is-read' : 'is-unread'}`}>
                  <span className="notif__dot" />
                  <div>
                    <div className="notif__title">{n.title}</div>
                    <div className="notif__msg">{n.message}</div>
                    <div className="notif__time mono">{timeAgo(n.createdAt)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
