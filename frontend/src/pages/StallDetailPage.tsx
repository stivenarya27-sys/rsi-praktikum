import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Flame, MapPin, Star } from 'lucide-react'
import { stallApi } from '../lib/api'
import { getErrorMessage, getStatus } from '../lib/http'
import type { Stall } from '../types/api'
import StallActions from '../components/StallActions'
import ConfirmDialog from '../components/ConfirmDialog'
import { Alert, btnOutline, ErrorPanel, LoadingPanel } from '../components/ui'

export default function StallDetailPage() {
  const { id } = useParams()
  const stallId = Number(id)
  const navigate = useNavigate()
  const location = useLocation()
  const notice = (location.state as { notice?: string } | null)?.notice

  const [stall, setStall] = useState<Stall | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [actionError, setActionError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)
    stallApi
      .detail(stallId)
      .then((data) => {
        if (!cancelled) setStall(data)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        const status = getStatus(err)
        setError(status === 404 || status === 400 ? 'Warung tidak ditemukan.' : getErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [stallId, reloadKey])

  async function handleDelete() {
    if (!stall) return
    setDeleting(true)
    setActionError(null)
    try {
      await stallApi.remove(stall.id)
      navigate('/', { state: { notice: `Warung "${stall.name}" berhasil dihapus.` } })
    } catch (err) {
      setActionError(getErrorMessage(err))
      setConfirmOpen(false)
    } finally {
      setDeleting(false)
    }
  }

  const back = (
    <Link to="/" className={btnOutline}>
      <ArrowLeft size={16} aria-hidden="true" />
      Kembali ke daftar
    </Link>
  )

  if (isLoading) return <LoadingPanel message="Memuat detail warung..." />
  if (error || !stall) {
    return <ErrorPanel message={error ?? 'Warung tidak ditemukan.'} onRetry={() => setReloadKey((k) => k + 1)} action={back} />
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft size={16} aria-hidden="true" />
        Kembali ke daftar
      </Link>

      {notice && <Alert type="success">{notice}</Alert>}
      {actionError && <Alert type="error">{actionError}</Alert>}

      <article className="rounded-2xl border border-border bg-surface p-6 shadow-sm">
        <div className="flex flex-wrap items-center gap-2">
          {stall.category && (
            <span className="rounded-full bg-page px-3 py-1 text-xs font-semibold text-primary">{stall.category}</span>
          )}
          {stall.isPopular && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
              <Flame size={12} aria-hidden="true" />
              Populer
            </span>
          )}
        </div>

        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">{stall.name}</h1>

        <dl className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Rating</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm">
              <Star size={16} className="fill-amber-400 text-amber-400" aria-hidden="true" />
              <span className="font-semibold">{stall.avgRating.toFixed(1)}</span>
              <span className="text-muted">({stall.reviewCount} ulasan)</span>
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">Lokasi</dt>
            <dd className="mt-1 flex items-center gap-1.5 text-sm">
              <MapPin size={16} className="text-muted" aria-hidden="true" />
              {stall.location ?? '-'}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-semibold uppercase tracking-wide text-muted">ID Warung / Pemilik</dt>
            <dd className="mt-1 text-sm">#{stall.id} / user #{stall.ownerId}</dd>
          </div>
        </dl>

        <div className="mt-6 border-t border-border pt-5">
          <h2 className="text-sm font-semibold text-text">Deskripsi</h2>
          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
            {stall.description || 'Belum ada deskripsi.'}
          </p>
        </div>

        <div className="mt-6 border-t border-border pt-5">
          <StallActions stall={stall} onDelete={() => setConfirmOpen(true)} />
        </div>
      </article>

      <ConfirmDialog
        open={confirmOpen}
        title="Hapus warung?"
        message={`Warung "${stall.name}" akan dihapus permanen dari database.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  )
}