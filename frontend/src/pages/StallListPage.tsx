import { useEffect, useState } from 'react'
import { Link, useLocation, useSearchParams } from 'react-router-dom'
import { Beef, Cookie, CupSoda, Plus, Search, Soup, Store, UtensilsCrossed, Wheat } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStalls } from '../hooks/useStalls'
import { stallApi } from '../lib/api'
import { getErrorMessage } from '../lib/http'
import { canCreateStall } from '../lib/permissions'
import type { Stall } from '../types/api'
import StallCard from '../components/StallCard'
import Pagination from '../components/Pagination'
import ConfirmDialog from '../components/ConfirmDialog'
import { Alert, btnOutline, btnPrimary, EmptyPanel, ErrorPanel, inputClass, LoadingPanel } from '../components/ui'

const LIMIT = 9
const categoryShortcuts = [
  { label: 'Semua', value: '', Icon: Store },
  { label: 'Nasi', value: 'Nasi', Icon: Soup },
  { label: 'Bakso', value: 'Bakso', Icon: Beef },
  { label: 'Mie', value: 'Mie', Icon: Wheat },
  { label: 'Minuman', value: 'Minuman', Icon: CupSoda },
  { label: 'Camilan', value: 'Camilan', Icon: Cookie },
]

export default function StallListPage() {
  const { user } = useAuth()
  const location = useLocation()
  const [params, setParams] = useSearchParams()

  const search = params.get('search') ?? ''
  const category = params.get('category') ?? ''
  const page = Number(params.get('page')) || 1

  const [searchInput, setSearchInput] = useState(search)
  const [categoryInput, setCategoryInput] = useState(category)
  const [notice, setNotice] = useState<string | null>(
    (location.state as { notice?: string } | null)?.notice ?? null,
  )
  const [actionError, setActionError] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<Stall | null>(null)
  const [deleting, setDeleting] = useState(false)

  const { stalls, meta, isLoading, error, reload } = useStalls({
    search,
    category,
    page,
    limit: LIMIT,
  })

  // Debounce: kirim pencarian ke URL (dan backend) 400 ms setelah berhenti mengetik
  useEffect(() => {
    const timer = setTimeout(() => {
      const s = searchInput.trim()
      const c = categoryInput.trim()
      if (s === search && c === category) return
      const next = new URLSearchParams()
      if (s) next.set('search', s)
      if (c) next.set('category', c)
      setParams(next, { replace: true })
    }, 400)
    return () => clearTimeout(timer)
  }, [searchInput, categoryInput, search, category, setParams])

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(params)
    next.set('page', String(nextPage))
    setParams(next)
  }

  function resetFilters() {
    setSearchInput('')
    setCategoryInput('')
    setParams({}, { replace: true })
  }

  function selectCategory(value: string) {
    setCategoryInput(value)
    const next = new URLSearchParams(params)
    if (value) next.set('category', value)
    else next.delete('category')
    next.delete('page')
    setParams(next, { replace: true })
  }

  async function handleDelete() {
    if (!toDelete) return
    setDeleting(true)
    setActionError(null)
    try {
      await stallApi.remove(toDelete.id)
      setNotice(`Warung "${toDelete.name}" berhasil dihapus.`)
      setToDelete(null)
      if (stalls.length === 1 && page > 1) goToPage(page - 1)
      else reload()
    } catch (err) {
      setActionError(getErrorMessage(err))
      setToDelete(null)
    } finally {
      setDeleting(false)
    }
  }

  const filtersActive = Boolean(search || category)

  return (
    <div>
      <div className="relative isolate flex flex-wrap items-end justify-between gap-5 overflow-hidden rounded-lg bg-[#193f35] px-6 py-7 text-white sm:px-8 sm:py-9">
        <div className="relative z-10">
          <p className="text-sm font-semibold text-[#f5b38f]">Jelajahi kantin</p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Daftar Warung</h1>
          <p className="mt-2 text-sm text-white/75">
            {meta ? `${meta.total} warung untuk jadi favorit berikutnya` : 'Temukan warung dan lihat ulasannya.'}
          </p>
        </div>
        <UtensilsCrossed className="pointer-events-none absolute -right-2 -top-5 h-40 w-40 -rotate-12 text-white/[0.07] sm:right-8 sm:top-1/2 sm:h-48 sm:w-48 sm:-translate-y-1/2" aria-hidden="true" />
        {canCreateStall(user) && (
          <Link to="/stalls/new" className={`${btnPrimary} relative z-10`}>
            <Plus size={16} aria-hidden="true" />
            Tambah Warung
          </Link>
        )}
      </div>

      <div className="mt-6 grid gap-3 rounded-lg border border-border bg-surface p-3 sm:grid-cols-[1fr_220px_auto] sm:p-4">
        <div className="relative">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" aria-hidden="true" />
          <label htmlFor="search" className="sr-only">Cari warung</label>
          <input
            id="search"
            type="search"
            className={`${inputClass} pl-10`}
            placeholder="Cari nama warung..."
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
          />
        </div>
        <div>
          <label htmlFor="category-filter" className="sr-only">Kategori</label>
          <input
            id="category-filter"
            className={inputClass}
            placeholder="Kategori (mis. Nasi)"
            value={categoryInput}
            onChange={(e) => setCategoryInput(e.target.value)}
          />
        </div>
        {filtersActive && (
          <button type="button" className={btnOutline} onClick={resetFilters}>
            Reset
          </button>
        )}
      </div>

      <section className="mt-5" aria-label="Jelajahi kategori warung">
        <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-text">
          <UtensilsCrossed size={16} className="text-primary" aria-hidden="true" />
          Lagi ingin makan apa?
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {categoryShortcuts.map(({ label, value, Icon }) => {
            const isSelected = category === value
            return (
              <button
                key={label}
                type="button"
                aria-pressed={isSelected}
                onClick={() => selectCategory(value)}
                className={`inline-flex shrink-0 items-center gap-2 rounded-lg border px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                  isSelected
                    ? 'border-[#193f35] bg-[#193f35] text-white'
                    : 'border-border bg-surface text-text hover:border-primary/40 hover:bg-[#fce9df]'
                }`}
              >
                <Icon size={16} aria-hidden="true" />
                {label}
              </button>
            )
          })}
        </div>
      </section>

      <div className="mt-5 space-y-3">
        {notice && <Alert type="success">{notice}</Alert>}
        {actionError && <Alert type="error">{actionError}</Alert>}
      </div>

      <div className="mt-5">
        {isLoading ? (
          <LoadingPanel message="Memuat daftar warung..." />
        ) : error ? (
          <ErrorPanel message={error} onRetry={reload} />
        ) : stalls.length === 0 ? (
          filtersActive ? (
            <EmptyPanel
              title="Warung tidak ditemukan"
              description="Coba kata kunci atau kategori lain."
              action={<button type="button" className={btnPrimary} onClick={resetFilters}>Reset pencarian</button>}
            />
          ) : (
            <EmptyPanel
              title="Belum ada warung"
              description="Data warung akan muncul di sini."
              action={
                canCreateStall(user) ? (
                  <Link to="/stalls/new" className={btnPrimary}>Tambah warung pertama</Link>
                ) : undefined
              }
            />
          )
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {stalls.map((stall) => (
                <StallCard key={stall.id} stall={stall} onDelete={setToDelete} />
              ))}
            </div>
            {meta && <Pagination meta={meta} onChange={goToPage} />}
          </>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Hapus warung?"
        message={`Warung "${toDelete?.name ?? ''}" akan dihapus permanen dari database.`}
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  )
}