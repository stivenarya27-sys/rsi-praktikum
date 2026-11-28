import { useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { X } from 'lucide-react'
import { auditApi } from '../lib/api'
import { getErrorMessage, getStatus } from '../lib/http'
import type { AuditLog } from '../types/api'
import { btnOutline, ErrorPanel, LoadingPanel } from './ui'

export function formatDateTime(value: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return date.toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'medium' })
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid gap-1 border-b border-border py-3 last:border-b-0 sm:grid-cols-[150px_1fr] sm:gap-4">
      <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
      <dd className="min-w-0 break-words text-sm text-text">{children}</dd>
    </div>
  )
}

// Modal detail: memanggil GET /audit-logs/:id lalu menampilkan metadata,
// ip_address, dan user_agent.
export default function AuditDetailModal({
  auditId,
  onClose,
}: {
  auditId: number | null
  onClose: () => void
}) {
  const [audit, setAudit] = useState<AuditLog | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    if (auditId === null) return
    let cancelled = false
    setAudit(null)
    setError(null)
    setIsLoading(true)

    auditApi
      .detail(auditId)
      .then((data) => {
        if (!cancelled) setAudit(data)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        setError(
          getStatus(err) === 404 ? 'Catatan audit tidak ditemukan.' : getErrorMessage(err),
        )
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [auditId, reloadKey])

  useEffect(() => {
    if (auditId === null) return
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [auditId, onClose])

  if (auditId === null) return null

  const meta = audit?.metadata && typeof audit.metadata === 'object' ? audit.metadata : null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="audit-detail-title"
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-surface p-6 shadow-xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="audit-detail-title" className="text-lg font-bold text-text">
              Detail Audit Log #{auditId}
            </h2>
            <p className="mt-0.5 text-sm text-muted">Diambil dari GET /audit-logs/{auditId}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="rounded-lg p-1.5 text-muted transition-colors hover:bg-page hover:text-text"
          >
            <X size={18} aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">
          {isLoading ? (
            <LoadingPanel message="Memuat detail audit..." />
          ) : error ? (
            <ErrorPanel message={error} onRetry={() => setReloadKey((key) => key + 1)} />
          ) : audit ? (
            <>
              <dl>
                <Row label="Waktu">{formatDateTime(audit.createdAt)}</Row>
                <Row label="Pengguna">
                  <span className="font-semibold">{audit.userName}</span>
                  <span className="block text-muted">{audit.userEmail}</span>
                </Row>
                <Row label="ID Pengguna">{audit.userId}</Row>
                <Row label="Aksi">{audit.action}</Row>
                <Row label="Target">
                  {audit.targetTable} #{audit.targetId}
                </Row>
                <Row label="Role">{meta?.role ?? '-'}</Row>
                <Row label="Hasil">{meta?.result ?? '-'}</Row>
                <Row label="IP Address">{meta?.ip_address ?? '-'}</Row>
                <Row label="User Agent">{meta?.user_agent ?? '-'}</Row>
              </dl>

              <div className="mt-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  Metadata (JSON)
                </p>
                <pre className="mt-2 max-h-56 overflow-auto rounded-lg border border-border bg-page p-3 text-xs leading-relaxed text-text">
                  {audit.metadata === null ? 'null' : JSON.stringify(audit.metadata, null, 2)}
                </pre>
              </div>
            </>
          ) : null}
        </div>

        <div className="mt-5 flex justify-end">
          <button type="button" className={btnOutline} onClick={onClose}>
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}