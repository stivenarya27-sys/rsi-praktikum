import { Link } from 'react-router-dom'
import { ShieldAlert } from 'lucide-react'
import { btnPrimary } from '../components/ui'

export default function ForbiddenPage() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
      <ShieldAlert size={40} className="text-primary" aria-hidden="true" />
      <h1 className="text-xl font-bold">Akses ditolak (403)</h1>
      <p className="max-w-md text-sm text-muted">
        Akun Anda tidak memiliki izin untuk membuka halaman ini.
      </p>
      <Link to="/" className={`${btnPrimary} mt-2`}>Kembali ke beranda</Link>
    </div>
  )
}