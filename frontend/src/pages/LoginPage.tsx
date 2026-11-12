import { useState } from 'react'
import type { FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { LogIn } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { getErrorMessage, getFieldErrors } from '../lib/http'
import { Alert, btnPrimary, inputClass, Spinner } from '../components/ui'

function safeRedirect(value: string | null): string {
  return value && value.startsWith('/') && !value.startsWith('//') ? value : '/'
}

export default function LoginPage() {
  const { user, login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const redirect = safeRedirect(params.get('redirect'))

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)

  if (user) return <Navigate to={redirect} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFormError(null)

    const next: { email?: string; password?: string } = {}
    if (!/^\S+@\S+\.\S+$/.test(email.trim())) next.email = 'Format email tidak valid'
    if (!password) next.password = 'Password wajib diisi'
    setErrors(next)
    if (Object.keys(next).length > 0) return

    setSubmitting(true)
    try {
      await login({ email: email.trim(), password })
      navigate(redirect, { replace: true })
    } catch (err) {
      const mapped: { email?: string; password?: string } = {}
      for (const item of getFieldErrors(err)) {
        if (item.field === 'email' || item.field === 'password') mapped[item.field] = item.message
      }
      setErrors(mapped)
      setFormError(getErrorMessage(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <div className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-text">Masuk</h1>
        <p className="mt-1 text-sm text-muted">Masuk untuk mengelola warung atau memberi ulasan.</p>

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
          {formError && <Alert type="error">{formError}</Alert>}

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-semibold">Email</label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={submitting}
            />
            {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-semibold">Password</label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              className={inputClass}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={submitting}
            />
            {errors.password && <p className="mt-1 text-xs font-medium text-red-600">{errors.password}</p>}
          </div>

          <button type="submit" className={`${btnPrimary} w-full`} disabled={submitting}>
            {submitting ? <Spinner size={16} /> : <LogIn size={16} aria-hidden="true" />}
            {submitting ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="mt-5 text-center text-sm text-muted">
          Belum punya akun?{' '}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Daftar
          </Link>
        </p>
      </div>
    </div>
  )
}