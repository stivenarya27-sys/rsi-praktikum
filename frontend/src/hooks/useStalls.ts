import { useCallback, useEffect, useState } from 'react'
import { stallApi } from '../lib/api'
import { getErrorMessage } from '../lib/http'
import type { PageMeta, Stall, StallQuery } from '../types/api'

export function useStalls(query: StallQuery) {
  const [stalls, setStalls] = useState<Stall[]>([])
  const [meta, setMeta] = useState<PageMeta | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [reloadKey, setReloadKey] = useState(0)

  const { search, category, page, limit } = query

  useEffect(() => {
    let cancelled = false
    setIsLoading(true)
    setError(null)

    stallApi
      .list({ search: search || undefined, category: category || undefined, page, limit })
      .then((result) => {
        if (cancelled) return
        setStalls(result.data)
        setMeta(result.meta)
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
  }, [search, category, page, limit, reloadKey])

  const reload = useCallback(() => setReloadKey((key) => key + 1), [])

  return { stalls, meta, isLoading, error, reload }
}