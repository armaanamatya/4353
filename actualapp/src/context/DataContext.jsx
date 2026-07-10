import { createContext, useContext, useState, useRef, useCallback } from 'react'
import { createSeed } from '../data/mockData.js'
import { ACTIVE_STATUSES } from '../lib/format.js'

// Holds services / queue entries / notifications / history and every mutation.
// Queue statuses are derived by position (a small state machine) so the UI
// stays consistent after joins, reorders, and "serve next".
const DataContext = createContext(null)

const minsSince = (iso) => Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60_000))

// Re-derive statuses for one service from queue order:
//   at counter -> serving (set explicitly) ; front of line -> almost ; rest -> waiting.
function normalizeService(entries, serviceId) {
  let linePos = 0
  return entries.map((e) => {
    if (e.serviceId !== serviceId || !ACTIVE_STATUSES.includes(e.status)) return e
    if (e.status === 'serving') return e
    const status = linePos === 0 ? 'almost' : 'waiting'
    linePos += 1
    return e.status === status ? e : { ...e, status }
  })
}

export function DataProvider({ children }) {
  const seed = useRef(null)
  if (!seed.current) seed.current = createSeed()

  const [services, setServices] = useState(seed.current.services)
  const [entries, setEntries] = useState(() =>
    // normalize every service once so seed statuses obey the rule
    seed.current.services.reduce((acc, s) => normalizeService(acc, s.id), seed.current.entries)
  )
  const [notifications, setNotifications] = useState(seed.current.notifications)
  const [history, setHistory] = useState(seed.current.history)
  const [toasts, setToasts] = useState([])

  const idRef = useRef(5000)
  const nextId = (p) => `${p}-${++idRef.current}`

  // --- Toasts --------------------------------------------------------------
  const pushToast = useCallback((toast) => {
    const t = { id: nextId('t'), type: 'info', ...toast }
    setToasts((prev) => [...prev, t])
    return t.id
  }, [])
  const dismissToast = useCallback((id) => setToasts((prev) => prev.filter((t) => t.id !== id)), [])

  // --- Notifications -------------------------------------------------------
  const addNotification = useCallback((n) => {
    setNotifications((prev) => [
      { id: nextId('n'), createdAt: new Date().toISOString(), read: false, ...n },
      ...prev,
    ])
  }, [])
  const markNotificationsRead = useCallback((forUser) => {
    setNotifications((prev) =>
      prev.map((n) => (isForUser(n, forUser) ? { ...n, read: true } : n))
    )
  }, [])

  // --- Selectors -----------------------------------------------------------
  const getService = useCallback((id) => services.find((s) => s.id === id), [services])

  const activeQueue = useCallback(
    (serviceId) => entries.filter((e) => e.serviceId === serviceId && ACTIVE_STATUSES.includes(e.status)),
    [entries]
  )
  const queueLength = useCallback((serviceId) => activeQueue(serviceId).length, [activeQueue])

  const userActiveEntries = useCallback(
    (userId) => entries.filter((e) => e.userId === userId && ACTIVE_STATUSES.includes(e.status)),
    [entries]
  )

  const positionOf = useCallback(
    (entry) => {
      if (!entry) return 0
      const q = activeQueue(entry.serviceId)
      return q.findIndex((e) => e.id === entry.id) + 1
    },
    [activeQueue]
  )

  const waitFor = useCallback(
    (entry) => {
      const svc = getService(entry?.serviceId)
      if (!svc) return 0
      const ahead = Math.max(0, positionOf(entry) - 1)
      return ahead * svc.duration
    },
    [getService, positionOf]
  )

  const notificationsFor = useCallback(
    (user) => notifications.filter((n) => isForUser(n, user)),
    [notifications]
  )
  const unreadCount = useCallback(
    (user) => notificationsFor(user).filter((n) => !n.read).length,
    [notificationsFor]
  )
  const historyFor = useCallback((userId) => history.filter((h) => h.userId === userId), [history])

  // --- User actions --------------------------------------------------------
  const joinQueue = useCallback(
    (user, serviceId) => {
      const svc = services.find((s) => s.id === serviceId)
      if (!svc) return { ok: false }
      if (!svc.isOpen) {
        pushToast({ type: 'warn', title: 'Queue closed', message: `${svc.name} is not accepting people right now.` })
        return { ok: false }
      }
      if (entries.some((e) => e.serviceId === serviceId && e.userId === user.id && ACTIVE_STATUSES.includes(e.status))) {
        pushToast({ type: 'info', title: 'Already in line', message: `You are already queued for ${svc.name}.` })
        const existing = entries.find((e) => e.serviceId === serviceId && e.userId === user.id && ACTIVE_STATUSES.includes(e.status))
        return { ok: true, entryId: existing.id }
      }
      const entry = {
        id: nextId('e'),
        serviceId,
        userId: user.id,
        userName: user.name,
        priority: 'medium',
        status: 'waiting',
        joinedAt: new Date().toISOString(),
      }
      setEntries((prev) => normalizeService([...prev, entry], serviceId))
      addNotification({ userId: user.id, type: 'info', title: 'You joined a queue', message: `You are in line for ${svc.name}.` })
      pushToast({ type: 'success', title: 'Joined queue', message: `You're in line for ${svc.name}.` })
      return { ok: true, entryId: entry.id }
    },
    [services, entries, addNotification, pushToast]
  )

  const leaveQueue = useCallback(
    (entryId) => {
      const entry = entries.find((e) => e.id === entryId)
      if (!entry) return
      const svc = services.find((s) => s.id === entry.serviceId)
      setEntries((prev) =>
        normalizeService(prev.map((e) => (e.id === entryId ? { ...e, status: 'left' } : e)), entry.serviceId)
      )
      setHistory((prev) => [
        { id: nextId('h'), userId: entry.userId, serviceName: svc?.name || 'Service', date: new Date().toISOString(), outcome: 'left', waitedMin: minsSince(entry.joinedAt) },
        ...prev,
      ])
      addNotification({ userId: entry.userId, type: 'info', title: 'You left a queue', message: `You left the line for ${svc?.name}.` })
      pushToast({ type: 'info', title: 'Left queue', message: `You left ${svc?.name}.` })
    },
    [entries, services, addNotification, pushToast]
  )

  // --- Admin actions -------------------------------------------------------
  const serveNext = useCallback(
    (serviceId) => {
      const svc = services.find((s) => s.id === serviceId)
      const q = activeQueue(serviceId)
      const serving = q.find((e) => e.status === 'serving')
      const nextInLine = q.find((e) => e.status !== 'serving')
      if (!serving && !nextInLine) {
        pushToast({ type: 'warn', title: 'Queue empty', message: `No one is waiting for ${svc?.name}.` })
        return
      }
      let updated = entries.map((e) => {
        if (serving && e.id === serving.id) return { ...e, status: 'served' }
        if (nextInLine && e.id === nextInLine.id) return { ...e, status: 'serving' }
        return e
      })
      updated = normalizeService(updated, serviceId)
      setEntries(updated)

      if (serving) {
        setHistory((prev) => [
          { id: nextId('h'), userId: serving.userId, serviceName: svc?.name || 'Service', date: new Date().toISOString(), outcome: 'served', waitedMin: minsSince(serving.joinedAt) },
          ...prev,
        ])
        addNotification({ userId: serving.userId, type: 'success', title: 'Visit complete', message: `Your ${svc?.name} visit was marked served.` })
      }
      if (nextInLine) {
        addNotification({ userId: nextInLine.userId, type: 'success', title: "It's your turn", message: `Please proceed to ${svc?.name}.` })
      }
      const newAlmost = updated.find((e) => e.serviceId === serviceId && e.status === 'almost')
      if (newAlmost) {
        addNotification({ userId: newAlmost.userId, type: 'info', title: 'Almost ready', message: `You're next in line for ${svc?.name}.` })
      }
      pushToast({ type: 'success', title: 'Served next', message: serving ? `${serving.userName} served · ${nextInLine?.userName || '—'} now up.` : `${nextInLine.userName} is now being served.` })
    },
    [services, entries, activeQueue, addNotification, pushToast]
  )

  const reorderEntry = useCallback(
    (entryId, dir) => {
      const entry = entries.find((e) => e.id === entryId)
      if (!entry) return
      // Swap with the neighbour in the *active queue*, not the raw array —
      // active entries may be non-contiguous once people are removed or join
      // several queues, so raw-index swapping would silently no-op.
      const q = activeQueue(entry.serviceId)
      const qi = q.findIndex((e) => e.id === entryId)
      const targetQi = dir === 'up' ? qi - 1 : qi + 1
      if (targetQi < 0 || targetQi >= q.length) return
      const neighbor = q[targetQi]
      const copy = [...entries]
      const a = copy.findIndex((e) => e.id === entry.id)
      const b = copy.findIndex((e) => e.id === neighbor.id)
      ;[copy[a], copy[b]] = [copy[b], copy[a]]
      setEntries(normalizeService(copy, entry.serviceId))
      pushToast({ type: 'info', title: 'Queue reordered', message: `${entry.userName} moved ${dir}.` })
    },
    [entries, activeQueue, pushToast]
  )

  const removeEntry = useCallback(
    (entryId) => {
      const entry = entries.find((e) => e.id === entryId)
      if (!entry) return
      const svc = services.find((s) => s.id === entry.serviceId)
      setEntries((prev) => normalizeService(prev.map((e) => (e.id === entryId ? { ...e, status: 'left' } : e)), entry.serviceId))
      addNotification({ userId: entry.userId, type: 'warn', title: 'Removed from queue', message: `You were removed from ${svc?.name} by staff.` })
      pushToast({ type: 'info', title: 'Removed', message: `${entry.userName} removed from ${svc?.name}.` })
    },
    [entries, services, addNotification, pushToast]
  )

  // --- Service management --------------------------------------------------
  const addService = useCallback(
    (data) => {
      const svc = { id: nextId('s'), isOpen: true, icon: 'services', ...data }
      setServices((prev) => [...prev, svc])
      addNotification({ role: 'admin', type: 'info', title: 'Service created', message: `${svc.name} is now available.` })
      pushToast({ type: 'success', title: 'Service created', message: `${svc.name} added.` })
      return svc
    },
    [addNotification, pushToast]
  )
  const updateService = useCallback(
    (id, patch) => {
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)))
      pushToast({ type: 'success', title: 'Service updated', message: `${patch.name || 'Service'} saved.` })
    },
    [pushToast]
  )
  const toggleServiceOpen = useCallback(
    (id) => {
      const svc = services.find((s) => s.id === id)
      if (!svc) return
      const nowOpen = !svc.isOpen
      setServices((prev) => prev.map((s) => (s.id === id ? { ...s, isOpen: nowOpen } : s)))
      addNotification({ role: 'admin', type: nowOpen ? 'success' : 'warn', title: nowOpen ? 'Queue opened' : 'Queue closed', message: `${svc.name} is now ${nowOpen ? 'open' : 'closed'}.` })
      pushToast({ type: nowOpen ? 'success' : 'info', title: nowOpen ? 'Queue opened' : 'Queue closed', message: `${svc.name} is now ${nowOpen ? 'open' : 'closed'}.` })
    },
    [services, addNotification, pushToast]
  )

  const value = {
    services, entries, notifications, history, toasts,
    getService, activeQueue, queueLength, userActiveEntries, positionOf, waitFor,
    notificationsFor, unreadCount, historyFor,
    joinQueue, leaveQueue, serveNext, reorderEntry, removeEntry,
    addService, updateService, toggleServiceOpen,
    addNotification, markNotificationsRead, pushToast, dismissToast,
  }

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

function isForUser(n, user) {
  if (!user) return false
  if (n.userId) return n.userId === user.id
  if (n.role) return n.role === user.role
  return false
}

export const useData = () => useContext(DataContext)
