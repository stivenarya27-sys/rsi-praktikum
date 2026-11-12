import { Link, useNavigate } from 'react-router-dom'
import { LogIn, LogOut, Store, UserPlus } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABEL } from '../lib/permissions'
import { btnOutline, btnPrimary } from './ui'

export default function Navbar() {
  const { user, isReady, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#193f35] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
            <Store size={20} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-white">Review Kantin</span>
            <span className="block text-xs text-white/65">Temukan warung favoritmu</span>
          </span>
        </Link>

        <nav className="flex items-center gap-2">
          {isReady && user && (
            <>
              <div className="hidden text-right leading-tight sm:block">
                <p className="text-sm font-semibold text-white">{user.name}</p>
                <p className="text-xs text-white/65">
                  <span className="rounded-md bg-white/10 px-2 py-0.5 font-semibold text-white">
                    {ROLE_LABEL[user.role]}
                  </span>
                </p>
              </div>
              <button type="button" onClick={handleLogout} className={btnOutline}>
                <LogOut size={16} aria-hidden="true" />
                Keluar
              </button>
            </>
          )}
          {isReady && !user && (
            <>
              <Link to="/login" className={btnOutline}>
                <LogIn size={16} aria-hidden="true" />
                Masuk
              </Link>
              <Link to="/register" className={`${btnPrimary} hidden sm:inline-flex`}>
                <UserPlus size={16} aria-hidden="true" />
                Daftar
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  )
}