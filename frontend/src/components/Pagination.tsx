import { ChevronLeft, ChevronRight } from 'lucide-react'
import type { PageMeta } from '../types/api'
import { btnOutline } from './ui'

export default function Pagination({
  meta,
  onChange,
}: {
  meta: PageMeta
  onChange: (page: number) => void
}) {
  const totalPages = Math.max(1, Math.ceil(meta.total / meta.limit))
  if (totalPages <= 1) return null

  return (
    <nav aria-label="Navigasi halaman" className="mt-8 flex items-center justify-center gap-3">
      <button
        type="button"
        className={btnOutline}
        disabled={meta.page <= 1}
        onClick={() => onChange(meta.page - 1)}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        Sebelumnya
      </button>
      <span className="text-sm text-muted">
        Halaman <strong className="text-text">{meta.page}</strong> dari {totalPages}
      </span>
      <button
        type="button"
        className={btnOutline}
        disabled={meta.page >= totalPages}
        onClick={() => onChange(meta.page + 1)}
      >
        Berikutnya
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  )
}