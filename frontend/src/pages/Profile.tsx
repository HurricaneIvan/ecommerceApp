import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useUser } from '../context/UserContext'
import { getUser, updateUser } from '../api/users'

export default function Profile() {
  const { user, userId, isAuthenticated, logout, updateCurrentUser } = useUser()
  const navigate = useNavigate()

  const [editing, setEditing] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [saved, setSaved] = useState(false)

  const [form, setForm] = useState(() => ({
    firstName: user?.firstName ?? '',
    lastName: user?.lastName ?? '',
    email: user?.email ?? '',
    phone: user?.phone ?? '',
    street: user?.address?.street ?? '',
    city: user?.address?.city ?? '',
    state: user?.address?.state ?? '',
    country: user?.address?.country ?? '',
    zipcode: user?.address?.zipcode ?? '',
  }))

  if (!isAuthenticated || !user || !userId) {
    return (
      <div className="auth">
        <h1 className="auth__title">You’re signed out.</h1>
        <p className="auth__sub">Sign in to view your profile.</p>
        <Link to="/login" className="btn">
          Sign In
        </Link>
      </div>
    )
  }

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }))

  const onSave = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError(null)
    setSaved(false)
    try {
      const hasAddress = form.street || form.city || form.state || form.country || form.zipcode
      await updateUser(userId, {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email,
        phone: form.phone,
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
      const fresh = await getUser(userId)
      updateCurrentUser(fresh)
      setEditing(false)
      setSaved(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save profile')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="profile">
      <div className="profile__head">
        <div>
          <h1 className="profile__name">
            {user.firstName} {user.lastName}
          </h1>
          <p className="profile__role">{user.role}</p>
        </div>
        <button
          className="btn btn--secondary"
          onClick={() => {
            logout()
            navigate('/')
          }}
        >
          Log Out
        </button>
      </div>

      {saved && <p className="profile__saved">Profile updated.</p>}

      {!editing ? (
        <div className="profile__card">
          <dl className="profile__list">
            <div>
              <dt>Email</dt>
              <dd>{user.email}</dd>
            </div>
            <div>
              <dt>Phone</dt>
              <dd>{user.phone || '—'}</dd>
            </div>
            <div>
              <dt>Address</dt>
              <dd>
                {user.address
                  ? [
                      user.address.street,
                      user.address.city,
                      user.address.state,
                      user.address.zipcode,
                      user.address.country,
                    ]
                      .filter(Boolean)
                      .join(', ')
                  : '— none on file —'}
              </dd>
            </div>
          </dl>
          <button className="btn" onClick={() => setEditing(true)}>
            Edit Profile
          </button>
        </div>
      ) : (
        <form className="auth__form profile__form" onSubmit={onSave}>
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
              <input type="email" required value={form.email} onChange={set('email')} />
            </label>
            <label className="field">
              <span className="field__label">Phone</span>
              <input value={form.phone} onChange={set('phone')} />
            </label>
          </div>

          <p className="auth__section">Address</p>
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

          <div className="profile__actions">
            <button className="btn" type="submit" disabled={busy}>
              {busy ? 'Saving…' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => setEditing(false)}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
