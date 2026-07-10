import { useEffect } from 'react'
import { useData } from '../context/DataContext.jsx'
import Icon from './Icon.jsx'

const ICON = { success: 'check', info: 'bell', warn: 'clock' }

function Toast({ toast, onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 4200)
    return () => clearTimeout(t)
  }, [onDone])
  return (
    <div className={`toast toast--${toast.type}`} role="status">
      <span className="toast__icon"><Icon name={ICON[toast.type] || 'bell'} size={18} /></span>
      <div>
        <div className="toast__title">{toast.title}</div>
        {toast.message && <div className="toast__msg">{toast.message}</div>}
      </div>
    </div>
  )
}

// Global toast stack (bottom-right). Fed by DataContext.pushToast.
export default function Toaster() {
  const { toasts, dismissToast } = useData()
  if (!toasts.length) return null
  return (
    <div className="toaster" aria-live="polite">
      {toasts.map((t) => (
        <Toast key={t.id} toast={t} onDone={() => dismissToast(t.id)} />
      ))}
    </div>
  )
}
