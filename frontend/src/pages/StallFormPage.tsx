import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { stallApi } from '../lib/api'
import { getErrorMessage, getStatus } from '../lib/http'
import { canEditStall } from '../lib/permissions'
import type { Stall, StallInput } from '../types/api'
import StallForm from '../components/StallForm'
import { btnOutline, ErrorPanel, LoadingPanel } from '../components/ui'

export default function StallFormPage() {
  const { user } = useAuth()
  const { id } = useParams()
  const isEdit = id !== undefined
  const stallId = Number(id)
  const navigate = useNavigate()

  const [stall, setStall] = useState<Stall | null>(null)
  const [isLoading, setIsLoading] = useState(isEdit)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (!isEdit) return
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
  }, [isEdit, stallId, reloadKey])

  if (isEdit && !isLoading && !error && stall && !canEditStall(user, stall)) {
    return <Navigate to="/forbidden" replace />
  }

  async function handleSubmit(payload: StallInput) {
    if (isEdit) {
      await stallApi.update(stallId, payload)
      navigate(`/stalls/${stallId}`, { state: { notice: 'Data warung berhasil diperbarui.' } })
    } else {
      const created = await stallApi.create(payload)
      navigate(`/stalls/${created.id}`, { state: { notice: 'Warung berhasil ditambahkan.' } })
    }
  }

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-5 text-2xl font-extrabold tracking-tight">
        {isEdit ? 'Ubah Warung' : 'Tambah Warung'}
      </h1>

      {isEdit && isLoading ? (
        <LoadingPanel message="Memuat data warung..." />
      ) : isEdit && (error || !stall) ? (
        <ErrorPanel
          message={error ?? 'Warung tidak ditemukan.'}
          onRetry={() => setReloadKey((k) => k + 1)}
          action={<Link to="/" className={btnOutline}>Kembali</Link>}
        />
      ) : (
        <StallForm
          initial={stall ?? undefined}
          submitLabel={isEdit ? 'Simpan perubahan' : 'Tambah warung'}
          cancelTo={isEdit ? `/stalls/${stallId}` : '/'}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  )
}