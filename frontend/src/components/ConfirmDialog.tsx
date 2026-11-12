import { btnDanger, btnOutline, Spinner } from './ui'

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Ya, hapus',
  loading = false,
  onConfirm,
  onCancel,
}: {
  open: boolean
  title: string
  message: string
  confirmLabel?: string
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md rounded-2xl bg-surface p-6 shadow-xl"
      >
        <h2 id="confirm-title" className="text-lg font-bold text-text">
          {title}
        </h2>
        <p className="mt-2 text-sm text-muted">{message}</p>
        <div className="mt-6 flex justify-end gap-2">
          <button type="button" className={btnOutline} onClick={onCancel} disabled={loading}>
            Batal
          </button>
          <button type="button" className={btnDanger} onClick={onConfirm} disabled={loading}>
            {loading && <Spinner size={16} />}
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}