import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage, getFieldErrors } from '../lib/http'
import { Alert, btnPrimary, inputClass, Spinner } from '../components/ui'

type Errors = Partial<Record<'name' | 'email' | 'password' | 'confirm', string>>

export default function RegisterPage() {
  const { user, register, login } = useAuth()
  const navigate = useNavigate()

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to="/" replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const next: Errors = {}
    if (name.trim().length < 3) next.name = 'Nama minimal 3 karakter'
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Format email tidak valid'
    if (password.length < 8) next.password = 'Password minimal 8 karakter'
    else if (password.length > 72) next.password = 'Password maksimal 72 karakter'
    if (confirm !== password) next.confirm = 'Konfirmasi password tidak sama'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await register({ name: name.trim(), email: email.trim(), password })
    } catch (err) {
      const mapped: Errors = {}
      for (const item of getFieldErrors(err)) {
        if (item.field === 'name' || item.field === 'email' || item.field === 'password') {
          mapped[item.field] = item.message
        }
      }
      setErrors(mapped)
      setFormError(getErrorMessage(err))
      setSubmitting(false)
      return
    }

    // Pendaftaran berhasil -> langsung masuk
    try {
      await login({ email: email.trim(), password })
      navigate('/', { replace: true })
    } catch {
      navigate('/login', { replace: true })
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-text">Daftar akun</h1>
        <p className="mt-1 text-sm text-muted">Akun baru otomatis berperan sebagai pelanggan.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {formError && <Alert type="error">{formError}</Alert>}

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-semibold">Nama lengkap</label>
            <input id="name" className={inputClass} value={name} onChange={(e) => setName(e.target.value)} disabled={submitting} />
            {errors.name && <p className="mt-1 text-xs font-medium text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
            <input id="email" type="email" autoComplete="email" className={inputClass} value={email} onChange={(e) => setEmail(e.target.value)} disabled={submitting} />
            {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
            <input id="password" type="password" autoComplete="new-password" className={inputClass} value={password} onChange={(e) => setPassword(e.target.value)} disabled={submitting} />
            {errors.password ? (
              <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>
            ) : (
              <p className="mt-1 text-xs text-muted">Minimal 8 karakter.</p>
            )}
          </div>

          <div>
            <label htmlFor="confirm" className="mb-1.5 block text-sm font-semibold">Ulangi password</label>
            <input id="confirm" type="password" autoComplete="new-password" className={inputClass} value={confirm} onChange={(e) => setConfirm(e.target.value)} disabled={submitting} />
            {errors.confirm && <p className="mt-1 text-xs font-medium text-red-600">{errors.confirm}</p>}
          </div>

          <button type="submit" className={`${btnPrimary} w-full`} disabled={submitting}>
            {submitting ? <Spinner size={16} /> : <UserPlus size={16} aria-hidden="true" />}
            {submitting ? 'Memproses...' : 'Daftar'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          Sudah punya akun?{' '}
          <Link to="/login" className="font-semibold text-primary hover:underline">
            Masuk
          </Link>
        </p>
      </div>
    </div>
  )
}