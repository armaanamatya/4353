import { useState } from 'react'
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { initials, formatClock } from '../lib/format.js'
import { useEffect } from 'react'
import Logo from './Logo.jsx'
import Icon from './Icon.jsx'
import Notifications from './Notifications.jsx'

const USER_NAV = [
  { to: '/dashboard', icon: 'dashboard', label: 'Dashboard' },
  { to: '/join', icon: 'join', label: 'Join a Queue' },
  { to: '/queue', icon: 'status', label: 'Queue Status' },
  { to: '/history', icon: 'history', label: 'History' },
]
const ADMIN_NAV = [
  { to: '/admin', icon: 'dashboard', label: 'Dashboard', end: true },
  { to: '/admin/services', icon: 'services', label: 'Services' },
  { to: '/admin/queues', icon: 'queue', label: 'Queue Management' },
]

const META = {
  '/dashboard': ['Your day', 'Dashboard'],
  '/join': ['Find a service', 'Join a Queue'],
  '/queue': ['Live', 'Queue Status'],
  '/history': ['Your record', 'Queue History'],
  '/admin': ['Operations', 'Admin Dashboard'],
  '/admin/services': ['Configure', 'Service Management'],
  '/admin/queues': ['Live control', 'Queue Management'],
}

function useClock() {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 20_000)
    return () => clearInterval(t)
  }, [])
  return now
}

export default function Layout() {
  const { currentUser, logout } = useAuth()
  const { unreadCount } = useData()
  const nav = useNavigate()
  const loc = useLocation()
  const now = useClock()

  const [mobileOpen, setMobileOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)

  const isAdmin = currentUser?.role === 'admin'
  const items = isAdmin ? ADMIN_NAV : USER_NAV
  const [eyebrow, title] = META[loc.pathname] || ['', 'QueueSmart']

  useEffect(() => { setMobileOpen(false) }, [loc.pathname])

  const doLogout = () => { logout(); nav('/login') }

  return (
    <div className="app-shell">
      {mobileOpen && <div className="scrim" onClick={() => setMobileOpen(false)} />}

      <aside className={`sidebar${mobileOpen ? ' is-open' : ''}`}>
        <div className="sidebar__brand"><Logo size={26} /></div>
        <div className="sidebar__role">{isAdmin ? 'Administrator' : 'Member'} workspace</div>
        <nav className="sidebar__nav">
          {items.map((it) => (
            <NavLink
              key={it.to}
              to={it.to}
              end={it.end}
              className={({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`}
            >
              <Icon name={it.icon} size={19} className="nav-item__icon" />
              {it.label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__foot">
          <div className="user-chip">
            <div className="user-chip__avatar">{initials(currentUser?.name)}</div>
            <div className="user-chip__meta">
              <div className="user-chip__name">{currentUser?.name}</div>
              <div className="user-chip__mail">{currentUser?.email}</div>
            </div>
          </div>
          <button className="nav-item" style={{ width: '100%', marginTop: 4 }} onClick={doLogout}>
            <Icon name="logout" size={18} className="nav-item__icon" /> Sign out
          </button>
        </div>
      </aside>

      <div className="main">
        <header className="topbar">
          <div className="cluster" style={{ gap: 12 }}>
            <button
              className="btn btn--ghost btn--icon topbar__menu"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
            >
              <Icon name="menu" size={20} />
            </button>
            <div className="page-title">
              <span className="eyebrow">{eyebrow}</span>
              <span className="topbar__title">{title}</span>
            </div>
          </div>

          <div className="topbar__actions">
            <span className="clock">
              <span className="clock__dot" /> {formatClock(now)}
            </span>
            <Notifications
              open={notifOpen}
              onToggle={() => setNotifOpen((v) => !v)}
              onClose={() => setNotifOpen(false)}
            />
          </div>
        </header>

        <main>
          <Outlet />
        </main>
      </div>
    </div>
  )
}
