import { Link, useLocation, useNavigate } from 'react-router-dom'
import { LogIn, LogOut, ScrollText, Store, UserPlus, UtensilsCrossed } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { ROLE_LABEL, canCreateStall } from '../lib/permissions'
import { btnOutline, btnPrimary } from './ui'

// Menu di tengah navbar: aktif = oranye penuh, tidak aktif = transparan
const menuBase =
  'inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition-colors'
const menuActive = `${menuBase} bg-primary text-white`
const menuIdle = `${menuBase} text-white/80 hover:bg-white/10 hover:text-white`

export default function Navbar() {
  const { user, isReady, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()

  const inStallArea = pathname === '/' || pathname.startsWith('/stalls')
  const inAuditArea = pathname.startsWith('/audit')

  async function handleLogout() {
    await logout()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-30 border-b border-white/10 bg-[#193f35] text-white shadow-sm">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-3 gap-y-2 px-4 py-3 sm:px-6 md:grid md:grid-cols-[1fr_auto_1fr]">
        {/* Kiri: logo */}
        <Link to="/" className="flex items-center gap-2.5 md:col-start-1 md:justify-self-start">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary text-white">
            <Store size={20} aria-hidden="true" />
          </span>
          <span className="leading-tight">
            <span className="block text-base font-bold text-white">Review Kantin</span>
            <span className="block text-xs text-white/65">Temukan warung favoritmu</span>
          </span>
        </Link>

        {/* Tengah: menu utama (di layar kecil turun ke baris kedua) */}
        {isReady && (
          <nav
            aria-label="Menu utama"
            className="order-3 flex w-full items-center justify-center gap-1.5 md:order-none md:col-start-2 md:w-auto"
          >
            <Link
              to="/"
              className={inStallArea ? menuActive : menuIdle}
              aria-current={inStallArea ? 'page' : undefined}
            >
              <UtensilsCrossed size={16} aria-hidden="true" />
              {canCreateStall(user) ? 'Kelola Warung' : 'Daftar Warung'}
            </Link>
            {user?.role === 'admin' && (
              <Link
                to="/audit"
                className={inAuditArea ? menuActive : menuIdle}
                aria-current={inAuditArea ? 'page' : undefined}
              >
                <ScrollText size={16} aria-hidden="true" />
                Audit Log
              </Link>
            )}
          </nav>
        )}

        {/* Kanan: akun */}
        <div className="flex items-center gap-2 md:col-start-3 md:justify-self-end">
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
        </div>
      </div>
    </header>
  )
}