import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { email as vEmail, required, runValidators } from '../lib/validation.js'
import AuthShell from '../components/AuthShell.jsx'
import Field from '../components/Field.jsx'

const DEMOS = [
  { role: 'Member', email: 'user@queuesmart.app', password: 'user1234' },
  { role: 'Administrator', email: 'admin@queuesmart.app', password: 'admin1234' },
]

export default function Login() {
  const { login } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    setFormError('')
    const { errors, isValid } = runValidators({
      email: () => vEmail(form.email),
      password: () => required(form.password, 'Password'),
    })
    setErrors(errors)
    if (!isValid) return

    const res = login(form.email, form.password)
    if (!res.ok) { setFormError(res.error); return }
    nav(res.user.role === 'admin' ? '/admin' : '/dashboard')
  }

  return (
    <AuthShell
      headline="Know your place in line, to the minute."
      sub="Join a queue from anywhere, watch your position update live, and get pinged the moment you're up."
    >
      <div className="stack-sm" style={{ marginBottom: 22 }}>
        <div className="eyebrow">Welcome back</div>
        <h2 style={{ fontSize: '1.5rem' }}>Sign in to QueueSmart</h2>
      </div>

      <form className="stack" onSubmit={submit} noValidate>
        <Field
          label="Email" name="email" type="email" inputMode="email"
          placeholder="you@school.edu" autoComplete="username"
          value={form.email} onChange={set('email')} error={errors.email} required
        />
        <Field
          label="Password" name="password" type="password"
          placeholder="Your password" autoComplete="current-password"
          value={form.password} onChange={set('password')} error={errors.password} required
        />

        {formError && (
          <div className="field__error" role="alert" style={{ marginTop: -4 }}>{formError}</div>
        )}

        <button className="btn btn--primary btn--block" type="submit">Sign in</button>
      </form>

      <div className="demo-note">
        <div className="demo-note__title">Demo accounts</div>
        {DEMOS.map((d) => (
          <div className="demo-row" key={d.email}>
            <span><strong>{d.role}</strong> · <code>{d.email}</code></span>
            <button
              type="button"
              className="demo-fill"
              onClick={() => setForm({ email: d.email, password: d.password })}
            >
              Use
            </button>
          </div>
        ))}
      </div>

      <p className="auth__swap">
        New here? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  )
}
