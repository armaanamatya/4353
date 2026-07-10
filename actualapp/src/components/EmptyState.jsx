import Icon from './Icon.jsx'

export default function EmptyState({ icon = 'inbox', title, message, action }) {
  return (
    <div className="empty">
      <div className="empty__icon"><Icon name={icon} size={24} /></div>
      <div className="empty__title">{title}</div>
      {message && <div className="empty__msg">{message}</div>}
      {action}
    </div>
  )
}
