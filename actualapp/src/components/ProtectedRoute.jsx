import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

// Guards a route. Redirects unauthenticated users to /login and sends users
// who hit the wrong role's area back to their own home.
export default function ProtectedRoute({ role, children }) {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" replace />
  if (role && currentUser.role !== role) {
    return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/dashboard'} replace />
  }
  return children
}
