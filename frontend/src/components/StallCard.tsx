import { Link } from 'react-router-dom'
import { Flame, MapPin, Star } from 'lucide-react'
import type { Stall } from '../types/api'
import StallActions from './StallActions'

export default function StallCard({
  stall,
  onDelete,
}: {
  stall: Stall
  onDelete: (stall: Stall) => void
}) {
  return (
    <article className="group flex h-full flex-col rounded-lg border border-border border-t-4 border-t-primary/70 bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex flex-wrap items-center gap-2">
        {stall.category && (
          <span className="rounded-md bg-[#fce9df] px-3 py-1 text-xs font-semibold text-primary">
            {stall.category}
          </span>
        )}
        {stall.isPopular && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            <Flame size={12} aria-hidden="true" />
            Populer
          </span>
        )}
      </div>

      <h2 className="mt-3 text-lg font-bold leading-snug text-text">
        <Link to={`/stalls/${stall.id}`} className="transition-colors group-hover:text-primary">
          {stall.name}
        </Link>
      </h2>

      <p className="mt-2 flex items-center gap-1.5 text-sm text-muted">
        <MapPin size={15} aria-hidden="true" />
        {stall.location ?? 'Lokasi belum diisi'}
      </p>

      <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
        <Star size={15} className="fill-amber-400 text-amber-400" aria-hidden="true" />
        <span className="font-semibold text-text">{stall.avgRating.toFixed(1)}</span>
        <span>({stall.reviewCount} ulasan)</span>
      </p>

      <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-5">
        <Link to={`/stalls/${stall.id}`} className="text-sm font-semibold text-primary hover:underline">
          Lihat detail
        </Link>
        <StallActions stall={stall} onDelete={() => onDelete(stall)} />
      </div>
    </article>
  )
}