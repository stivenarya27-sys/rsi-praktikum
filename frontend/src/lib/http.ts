import axios from 'axios'
import type { FieldError } from '../types/api'

export const TOKEN_KEY = 'kantin_token'
export const UNAUTHORIZED_EVENT = 'auth:unauthorized'

const baseURL: string = import.meta.env.DEV
  ? '/api/v1'
  : import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000/api/v1'

export const http = axios.create({
  baseURL,
  headers: { Accept: 'application/json' },
  timeout: 15000,
})

// Tempelkan token JWT ke setiap request
http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY)
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

const SKIP_PATHS = ['/auth/login', '/auth/register', '/auth/me', '/auth/logout']

// Jika backend membalas 401 saat user punya token, beri tahu seluruh aplikasi
http.interceptors.response.use(
  (response) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const url = error.config?.url ?? ''
      const skip = SKIP_PATHS.some((path) => url.endsWith(path))
      if (!skip && localStorage.getItem(TOKEN_KEY)) {
        window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
      }
    }
    return Promise.reject(error)
  },
)

interface ApiErrorBody {
  status?: string
  message?: string
  errors?: FieldError[]
}

export function getStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (error.code === 'ECONNABORTED') {
      return 'Permintaan terlalu lama. Silakan coba lagi.'
    }
    if (!error.response) {
      return 'Tidak dapat terhubung ke server. Pastikan backend berjalan.'
    }
    return (
      error.response.data?.message ??
      `Terjadi kesalahan (kode ${error.response.status}).`
    )
  }
  return 'Terjadi kesalahan tak terduga.'
}

export function getFieldErrors(error: unknown): FieldError[] {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return error.response?.data?.errors ?? []
  }
  return []
}