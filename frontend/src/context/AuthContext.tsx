import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { authApi } from '../lib/api'
import { TOKEN_KEY, UNAUTHORIZED_EVENT, getStatus } from '../lib/http'
import type { LoginInput, RegisterInput, User } from '../types/api'

interface AuthContextValue {
  user: User | null
  isReady: boolean
  sessionExpired: boolean
  dismissSessionExpired: () => void
  login: (input: LoginInput) => Promise<User>
  register: (input: RegisterInput) => Promise<User>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isReady, setIsReady] = useState(false)
  const [sessionExpired, setSessionExpired] = useState(false)

  // Saat aplikasi dibuka: jika ada token, tanya backend siapa pemiliknya (GET /auth/me)
  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY)
    if (!token) {
      setIsReady(true)
      return
    }
    let cancelled = false
    authApi
      .me()
      .then((me) => {
        if (!cancelled) setUser(me)
      })
      .catch((error: unknown) => {
        if (getStatus(error) === 401) localStorage.removeItem(TOKEN_KEY)
      })
      .finally(() => {
        if (!cancelled) setIsReady(true)
      })
    return () => {
      cancelled = true
    }
  }, [])

  // Dipicu interceptor Axios saat backend membalas 401 (token kedaluwarsa/tidak valid)
  useEffect(() => {
    function handleUnauthorized() {
      localStorage.removeItem(TOKEN_KEY)
      setUser(null)
      setSessionExpired(true)
    }
    window.addEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, handleUnauthorized)
  }, [])

  const login = useCallback(async (input: LoginInput) => {
    const result = await authApi.login(input)
    localStorage.setItem(TOKEN_KEY, result.token)
    setUser(result.user)
    setSessionExpired(false)
    return result.user
  }, [])

  const register = useCallback((input: RegisterInput) => authApi.register(input), [])

  // Backend tidak punya endpoint logout, jadi logout = hapus token di client
  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } catch {
      // diabaikan
    }
    localStorage.removeItem(TOKEN_KEY)
    setUser(null)
  }, [])

  const dismissSessionExpired = useCallback(() => setSessionExpired(false), [])

  const value = useMemo(
    () => ({ user, isReady, sessionExpired, dismissSessionExpired, login, register, logout }),
    [user, isReady, sessionExpired, dismissSessionExpired, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return ctx
}