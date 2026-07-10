import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Layout from './components/Layout.jsx'
import Toaster from './components/Toaster.jsx'

import Login from './pages/Login.jsx'
import Register from './pages/Register.jsx'
import UserDashboard from './pages/UserDashboard.jsx'
import JoinQueue from './pages/JoinQueue.jsx'
import QueueStatus from './pages/QueueStatus.jsx'
import History from './pages/History.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ServiceManagement from './pages/ServiceManagement.jsx'
import QueueManagement from './pages/QueueManagement.jsx'

// Sends "/" and unknown paths to the right place for the current session.
function Home() {
  const { currentUser } = useAuth()
  if (!currentUser) return <Navigate to="/login" replace />
  return <Navigate to={currentUser.role === 'admin' ? '/admin' : '/dashboard'} replace />
}

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Authenticated app shell */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          {/* Member */}
          <Route path="/dashboard" element={<ProtectedRoute role="user"><UserDashboard /></ProtectedRoute>} />
          <Route path="/join" element={<ProtectedRoute role="user"><JoinQueue /></ProtectedRoute>} />
          <Route path="/queue" element={<ProtectedRoute role="user"><QueueStatus /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute role="user"><History /></ProtectedRoute>} />
          {/* Administrator */}
          <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
          <Route path="/admin/services" element={<ProtectedRoute role="admin"><ServiceManagement /></ProtectedRoute>} />
          <Route path="/admin/queues" element={<ProtectedRoute role="admin"><QueueManagement /></ProtectedRoute>} />
        </Route>

        <Route path="/" element={<Home />} />
        <Route path="*" element={<Home />} />
      </Routes>
      <Toaster />
    </>
  )
}
