import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { createSeed } from '../data/mockData.js'

// Auth owns accounts + the signed-in user. Persisted to localStorage so a
// registration survives a refresh. In A3 this is swapped for a real auth API.
const AuthContext = createContext(null)

const USERS_KEY = 'qs_users'
const UID_KEY = 'qs_uid'

function loadUsers() {
  try {
    const raw = localStorage.getItem(USERS_KEY)
    if (raw) return JSON.parse(raw)
  } catch { /* ignore */ }
  return createSeed().users
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(loadUsers)
  const [uid, setUid] = useState(() => localStorage.getItem(UID_KEY) || null)

  useEffect(() => {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(users)) } catch { /* ignore */ }
  }, [users])

  useEffect(() => {
    if (uid) localStorage.setItem(UID_KEY, uid)
    else localStorage.removeItem(UID_KEY)
  }, [uid])

  const currentUser = users.find((u) => u.id === uid) || null

  const login = useCallback((email, password) => {
    const found = users.find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    )
    if (!found) return { ok: false, error: 'Email or password is incorrect.' }
    setUid(found.id)
    return { ok: true, user: found }
  }, [users])

  const register = useCallback(({ name, email, password, role }) => {
    const exists = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())
    if (exists) return { ok: false, error: 'An account with this email already exists.' }
    const user = {
      id: `u-${Date.now().toString(36)}`,
      name: name.trim(),
      email: email.trim(),
      password,
      role: role || 'user',
    }
    setUsers((prev) => [...prev, user])
    setUid(user.id)
    return { ok: true, user }
  }, [users])

  const logout = useCallback(() => setUid(null), [])

  return (
    <AuthContext.Provider value={{ currentUser, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
