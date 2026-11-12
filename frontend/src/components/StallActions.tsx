import { Link } from 'react-router-dom'
import { Pencil, Trash2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { canDeleteStall, canEditStall } from '../lib/permissions'
import type { Stall } from '../types/api'
import { btnDanger, btnOutline } from './ui'

export default function StallActions({
  stall,
  onDelete,
}: {
  stall: Stall
  onDelete: () => void
}) {
  const { user } = useAuth()
  const showEdit = canEditStall(user, stall)
  const showDelete = canDeleteStall(user)

  if (!showEdit && !showDelete) return null

  return (
    <div className="flex flex-wrap gap-2">
      {showEdit && (
        <Link to={`/stalls/${stall.id}/edit`} className={btnOutline}>
          <Pencil size={15} aria-hidden="true" />
          Ubah
        </Link>
      )}
      {showDelete && (
        <button type="button" onClick={onDelete} className={btnDanger}>
          <Trash2 size={15} aria-hidden="true" />
          Hapus
        </button>
      )}
    </div>
  )
}