import { AlertCircle, CheckCircle2, Inbox, Info, Loader2 } from 'lucide-react'
import type { ReactNode } from 'react'

export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-60'
export const btnOutline =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-page disabled:cursor-not-allowed disabled:opacity-60'
export const btnDanger =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60'
export const inputClass =
  'w-full rounded-lg border border-border bg-surface px-3.5 py-2.5 text-sm text-text outline-none transition-colors placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20'

export function Spinner({ size = 18 }: { size?: number }) {
  return <Loader2 size={size} className="animate-spin" aria-hidden="true" />
}

export function LoadingPanel({ message = 'Memuat data...' }: { message?: string }) {
  return (
    <div
      role="status"
      className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-16 text-muted"
    >
      <span className="text-primary">
        <Spinner size={32} />
      </span>
      <p className="text-sm">{message}</p>
    </div>
  )
}

export function ErrorPanel({
  message,
  onRetry,
  action,
}: {
  message: string
  onRetry?: () => void
  action?: ReactNode
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border border-red-200 bg-red-50 px-6 py-14 text-center"
    >
      <AlertCircle size={36} className="text-red-600" aria-hidden="true" />
      <p className="font-semibold text-red-800">Terjadi masalah</p>
      <p className="max-w-md text-sm text-red-700">{message}</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {onRetry && (
          <button type="button" onClick={onRetry} className={btnPrimary}>
            Coba lagi
          </button>
        )}
        {action}
      </div>
    </div>
  )
}

export function EmptyPanel({
  title,
  description,
  action,
}: {
  title: string
  description?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-lg border border-border bg-surface px-6 py-16 text-center">
      <Inbox size={36} className="text-muted" aria-hidden="true" />
      <p className="font-semibold text-text">{title}</p>
      {description && <p className="max-w-md text-sm text-muted">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  )
}

const alertStyles = {
  success: 'border-green-200 bg-green-50 text-green-800',
  error: 'border-red-200 bg-red-50 text-red-800',
  info: 'border-amber-200 bg-amber-50 text-amber-900',
} as const

export function Alert({
  type,
  children,
}: {
  type: keyof typeof alertStyles
  children: ReactNode
}) {
  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? AlertCircle : Info
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${alertStyles[type]}`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}