import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { email as vEmail, required, minLen, matches, runValidators } from '../lib/validation.js'
import AuthShell from '../components/AuthShell.jsx'
import Field from '../components/Field.jsx'

export default function Register() {
  const { register } = useAuth()
  const nav = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'user' })
  const [errors, setErrors] = useState({})
  const [formError, setFormError] = useState('')

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = (e) => {
    e.preventDefault()
    setFormError('')
    const { errors, isValid } = runValidators({
      name: () => required(form.name, 'Full name'),
      email: () => vEmail(form.email),
      password: () => minLen(form.password, 8, 'Password'),
      confirm: () => matches(form.password, form.confirm, 'Passwords'),
    })
    setErrors(errors)
    if (!isValid) return

    const res = register(form)
    if (!res.ok) { setFormError(res.error); return }
    nav(res.user.role === 'admin' ? '/admin' : '/dashboard')
  }

  return (
    <AuthShell
      headline="Skip the standing around."
      sub="Create your QueueSmart account to join services, track your spot, and keep a history of every visit."
    >
      <div className="stack-sm" style={{ marginBottom: 22 }}>
        <div className="eyebrow">Get started</div>
        <h2 style={{ fontSize: '1.5rem' }}>Create your account</h2>
      </div>

      <form className="stack" onSubmit={submit} noValidate>
        <Field
          label="Full name" name="name" placeholder="Alex Rivera" autoComplete="name"
          value={form.name} onChange={set('name')} error={errors.name} required
        />
        <Field
          label="Email" name="email" type="email" inputMode="email"
          placeholder="you@school.edu" autoComplete="email"
          value={form.email} onChange={set('email')} error={errors.email} required
        />
        <Field
          label="Password" name="password" type="password"
          placeholder="At least 8 characters" autoComplete="new-password"
          value={form.password} onChange={set('password')} error={errors.password}
          hint="Use 8 or more characters." required
        />
        <Field
          label="Confirm password" name="confirm" type="password"
          placeholder="Re-enter password" autoComplete="new-password"
          value={form.confirm} onChange={set('confirm')} error={errors.confirm} required
        />

        <div className="field">
          <span className="field__label"><span>I'm signing up as</span></span>
          <div className="segmented" role="group" aria-label="Account type">
            <button type="button" className="segmented__opt" aria-pressed={form.role === 'user'}
              onClick={() => setForm((f) => ({ ...f, role: 'user' }))}>Member</button>
            <button type="button" className="segmented__opt" aria-pressed={form.role === 'admin'}
              onClick={() => setForm((f) => ({ ...f, role: 'admin' }))}>Administrator</button>
          </div>
          <span className="field__hint">Members join queues; administrators manage services and queues.</span>
        </div>

        {formError && <div className="field__error" role="alert">{formError}</div>}

        <button className="btn btn--primary btn--block" type="submit">Create account</button>
      </form>

      <p className="auth__swap">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </AuthShell>
  )
}
