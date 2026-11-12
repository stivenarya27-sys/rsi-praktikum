import { Link, Outlet } from 'react-router-dom'
import { X } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import Navbar from './Navbar'
import { Alert } from './ui'

export default function Layout() {
  const { sessionExpired, dismissSessionExpired } = useAuth()

  return (
    <div className="flex min-h-screen flex-col bg-page text-text">
      <Navbar />

      {sessionExpired && (
        <div className="mx-auto w-full max-w-6xl px-4 pt-4 sm:px-6">
          <Alert type="info">
            <div className="flex items-center justify-between gap-3">
              <span>
                Sesi login Anda berakhir. Silakan{' '}
                <Link to="/login" className="font-semibold underline">
                  masuk kembali
                </Link>
                .
              </span>
              <button type="button" onClick={dismissSessionExpired} aria-label="Tutup pesan">
                <X size={16} />
              </button>
            </div>
          </Alert>
        </div>
      )}

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-border bg-surface/70 py-5 text-center text-xs text-muted">
        Sistem Review Kantin · Praktikum RSI
      </footer>
    </div>
  )
}