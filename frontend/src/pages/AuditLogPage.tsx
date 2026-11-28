import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Eye, ScrollText } from 'lucide-react'
import { auditApi } from '../lib/api'
import { getErrorMessage } from '../lib/http'
import type { AuditListResult } from '../types/api'
import AuditDetailModal, { formatDateTime } from '../components/AuditDetailModal'
import Pagination from '../components/Pagination'
import {
  btnOutline,
  btnPrimary,
  EmptyPanel,
  ErrorPanel,
  inputClass,
  LoadingPanel,
} from '../components/ui'

const PAGE_SIZE = 10

// Hanya bilangan bulat positif yang dikirim ke backend sebagai filter
function toPositiveInt(value: string): number | undefined {
  return /^[1-9]\d*$/.test(value) ? Number(value) : undefined
}

function actionBadge(action: string): string {
  if (action === 'LOGIN') return 'bg-green-100 text-green-800'
  if (action === 'LOGOUT') return 'bg-amber-100 text-amber-800'
  return 'bg-slate-100 text-slate-700'
}

export default function AuditLogPage() {
  const [params, setParams] = useSearchParams()

  const targetId = params.get('targetId') ?? ''
  const userId = params.get('userId') ?? ''
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)

  const [targetIdInput, setTargetIdInput] = useState(targetId)
  const [userIdInput, setUserIdInput] = useState(userId)
  const [filterErrors, setFilterErrors] = useState<{ targetId?: string; userId?: string }>({})

  const [result, setResult] = useState<AuditListResult | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)
  const [selectedId, setSelectedId] = useState<number | null>(null)

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)

    auditApi
      .list({
        page,
        pageSize: PAGE_SIZE,
        targetId: toPositiveInt(targetId),
        userId: toPositiveInt(userId),
      })
      .then((data) => {
        if (!cancelled) setResult(data)
      })
      .catch((err: unknown) => {
        if (!cancelled) setError(getErrorMessage(err))
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [page, targetId, userId, reloadKey])

  function handleFilter(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const t = targetIdInput.trim()
    const u = userIdInput.trim()

    const errors: { targetId?: string; userId?: string } = {}
    if (t && !toPositiveInt(t)) errors.targetId = 'Harus bilangan bulat positif'
    if (u && !toPositiveInt(u)) errors.userId = 'Harus bilangan bulat positif'
    setFilterErrors(errors)
    if (Object.keys(errors).length > 0) return

    const next = new URLSearchParams()
    if (t) next.set('targetId', t)
    if (u) next.set('userId', u)
    setParams(next)
  }

  function handleReset() {
    setTargetIdInput('')
    setUserIdInput('')
    setFilterErrors({})
    setParams({})
  }

  function goToPage(nextPage: number) {
    const next = new URLSearchParams(params)
    next.set('page', String(nextPage))
    setParams(next)
  }

  const filtersActive = Boolean(targetId || userId)

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-5 rounded-lg bg-[#193f35] px-6 py-7 text-white sm:px-8 sm:py-9">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold text-[#f5b38f]">
            <ScrollText size={16} aria-hidden="true" />
            Khusus admin
          </p>
          <h1 className="mt-1 text-3xl font-bold sm:text-4xl">Audit Log</h1>
          <p className="mt-2 text-sm text-white/75">
            {result
              ? `${result.pagination.total} catatan aktivitas`
              : 'Riwayat aktivitas pengguna pada sistem.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleFilter}
        noValidate
        className="mt-6 grid gap-3 rounded-lg border border-border bg-surface p-3 sm:grid-cols-[1fr_1fr_auto] sm:items-start sm:p-4"
      >
        <div>
          <label htmlFor="targetId" className="mb-1.5 block text-sm font-semibold text-text">
            ID Target (targetId)
          </label>
          <input
            id="targetId"
            inputMode="numeric"
            className={inputClass}
            placeholder="Contoh: 1"
            value={targetIdInput}
            onChange={(e) => setTargetIdInput(e.target.value)}
          />
          {filterErrors.targetId && (
            <p className="mt-1 text-xs font-medium text-red-600">{filterErrors.targetId}</p>
          )}
        </div>
        <div>
          <label htmlFor="userId" className="mb-1.5 block text-sm font-semibold text-text">
            ID Pengguna (userId)
          </label>
          <input
            id="userId"
            inputMode="numeric"
            className={inputClass}
            placeholder="Contoh: 2"
            value={userIdInput}
            onChange={(e) => setUserIdInput(e.target.value)}
          />
          {filterErrors.userId && (
            <p className="mt-1 text-xs font-medium text-red-600">{filterErrors.userId}</p>
          )}
        </div>
        <div className="flex gap-2 sm:mt-[26px]">
          <button type="submit" className={btnPrimary}>
            Terapkan
          </button>
          {(filtersActive || targetIdInput || userIdInput) && (
            <button type="button" className={btnOutline} onClick={handleReset}>
              Reset
            </button>
          )}
        </div>
      </form>

      <div className="mt-5">
        {isLoading ? (
          <LoadingPanel message="Memuat audit log..." />
        ) : error ? (
          <ErrorPanel message={error} onRetry={() => setReloadKey((key) => key + 1)} />
        ) : !result || result.items.length === 0 ? (
          <EmptyPanel
            title={filtersActive ? 'Audit log tidak ditemukan' : 'Belum ada audit log'}
            description={
              filtersActive
                ? 'Tidak ada catatan yang cocok dengan filter ini.'
                : 'Catatan akan muncul setelah ada aktivitas login atau logout.'
            }
            action={
              filtersActive ? (
                <button type="button" className={btnPrimary} onClick={handleReset}>
                  Reset filter
                </button>
              ) : undefined
            }
          />
        ) : (
          <>
            <div className="overflow-x-auto rounded-lg border border-border bg-surface">
              <table className="w-full min-w-[760px] text-left text-sm">
                <thead className="border-b border-border bg-page text-xs uppercase tracking-wide text-muted">
                  <tr>
                    <th className="px-4 py-3 font-semibold">ID</th>
                    <th className="px-4 py-3 font-semibold">Waktu</th>
                    <th className="px-4 py-3 font-semibold">Pengguna</th>
                    <th className="px-4 py-3 font-semibold">Aksi</th>
                    <th className="px-4 py-3 font-semibold">Target</th>
                    <th className="px-4 py-3 font-semibold">Hasil</th>
                    <th className="px-4 py-3 text-right font-semibold">Detail</th>
                  </tr>
                </thead>
                <tbody>
                  {result.items.map((item) => {
                    const outcome = item.metadata?.result
                    return (
                      <tr key={item.id} className="border-b border-border last:border-b-0">
                        <td className="px-4 py-3 font-semibold text-text">#{item.id}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-muted">
                          {formatDateTime(item.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-text">{item.userName}</span>
                          <span className="block text-xs text-muted">{item.userEmail}</span>
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2 py-1 text-xs font-semibold ${actionBadge(item.action)}`}
                          >
                            {item.action}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-muted">
                          {item.targetTable} #{item.targetId}
                        </td>
                        <td className="px-4 py-3">
                          {outcome ? (
                            <span
                              className={`rounded-md px-2 py-1 text-xs font-semibold ${
                                outcome === 'success'
                                  ? 'bg-green-100 text-green-800'
                                  : 'bg-red-100 text-red-800'
                              }`}
                            >
                              {outcome}
                            </span>
                          ) : (
                            <span className="text-muted">-</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            className={btnOutline}
                            onClick={() => setSelectedId(item.id)}
                          >
                            <Eye size={15} aria-hidden="true" />
                            Detail
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            <Pagination
              meta={{
                page: result.pagination.page,
                limit: result.pagination.pageSize,
                total: result.pagination.total,
              }}
              onChange={goToPage}
            />
          </>
        )}
      </div>

      <AuditDetailModal auditId={selectedId} onClose={() => setSelectedId(null)} />
    </div>
  )
}