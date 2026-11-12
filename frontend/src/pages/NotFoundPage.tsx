import { Link } from 'react-router-dom'
import { SearchX } from 'lucide-react'
import { btnPrimary } from '../components/ui'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface px-6 py-16 text-center">
      <SearchX size={40} className="text-primary" aria-hidden="true" />
      <h1 className="text-xl font-bold">Halaman tidak ditemukan (404)</h1>
      <p className="max-w-md text-sm text-muted">Alamat yang Anda buka tidak tersedia.</p>
      <Link to="/" className={`${btnPrimary} mt-2`}>Kembali ke beranda</Link>
    </div>
  )
}