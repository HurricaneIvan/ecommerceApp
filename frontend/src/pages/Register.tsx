import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'

export default function Register() {
  const { register } = useUser()
  const navigate = useNavigate()

  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    password: '',
    street: '',
    city: '',
    state: '',
    country: '',
    zipcode: '',
  })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    try {
      const hasAddress = form.street || form.city || form.state || form.country || form.zipcode
      await register({
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
        password: form.password,
        address: hasAddress
          ? {
              street: form.street,
              city: form.city,
              state: form.state,
              country: form.country,
              zipcode: form.zipcode,
            }
          : null,
      })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth auth--wide">
      <h1 className="auth__title">Create your account.</h1>
      <p className="auth__sub">One account for shopping and checkout.</p>

      <form className="auth__form" onSubmit={onSubmit}>
        <div className="field-row">
          <label className="field">
            <span className="field__label">First name</span>
            <input required value={form.firstName} onChange={set('firstName')} />
          </label>
          <label className="field">
            <span className="field__label">Last name</span>
            <input required value={form.lastName} onChange={set('lastName')} />
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span className="field__label">Email</span>
            <input type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
          </label>
          <label className="field">
            <span className="field__label">Phone</span>
            <input value={form.phone} onChange={set('phone')} />
          </label>
        </div>
        <label className="field">
          <span className="field__label">Password</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            minLength={4}
            value={form.password}
            onChange={set('password')}
          />
        </label>

        <p className="auth__section">Address <span className="auth__optional">(optional)</span></p>
        <label className="field">
          <span className="field__label">Street</span>
          <input value={form.street} onChange={set('street')} />
        </label>
        <div className="field-row">
          <label className="field">
            <span className="field__label">City</span>
            <input value={form.city} onChange={set('city')} />
          </label>
          <label className="field">
            <span className="field__label">State</span>
            <input value={form.state} onChange={set('state')} />
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span className="field__label">Country</span>
            <input value={form.country} onChange={set('country')} />
          </label>
          <label className="field">
            <span className="field__label">Zip code</span>
            <input value={form.zipcode} onChange={set('zipcode')} />
          </label>
        </div>

        {error && <p className="auth__error">{error}</p>}

        <button className="btn" type="submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create Account'}
        </button>
      </form>

      <p className="auth__switch">
        Already have an account? <Link to="/login">Sign in</Link>
      </p>
    </div>
  )
}
