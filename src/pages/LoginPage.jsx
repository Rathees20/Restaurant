import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../services/api'

const destinations = { kitchen: '/kitchen', cashier: '/billing', admin: '/admin/menu' }

export default function LoginPage() {
  const { signIn, user } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  if (user) return <div className="login-wrap"><div className="login-card"><span className="eyebrow">STAFF ACCESS</span><h1>You’re signed in</h1><p>Continue to your {user.role} workspace.</p><button className="button button-primary button-wide" onClick={() => navigate(destinations[user.role])}>Go to workspace →</button></div></div>
  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      const staff = await api.login(email, password)
      signIn(staff)
      navigate(location.state?.from?.pathname || destinations[staff.role], { replace: true })
    } catch (failure) {
      setError(failure.message)
    } finally {
      setBusy(false)
    }
  }
  return <div className="login-wrap"><form className="login-card" onSubmit={submit}><span className="eyebrow">STAFF ACCESS</span><h1>Welcome back</h1><p>Sign in to manage service at Table & Thyme.</p><label className="form-field">Email<input autoComplete="email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="Your staff email" /></label><label className="form-field">Password<div className="password-field"><input autoComplete="current-password" type={showPassword ? 'text' : 'password'} required value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Your password" /><button type="button" onClick={() => setShowPassword(!showPassword)}>{showPassword ? 'Hide' : 'Show'}</button></div></label>{error && <div className="error-banner" role="alert">{error}</div>}<button className="button button-primary button-wide" disabled={busy}>{busy ? 'Signing in…' : 'Sign in →'}</button></form></div>
}
