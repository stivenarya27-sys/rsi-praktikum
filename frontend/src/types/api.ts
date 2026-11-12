export type UserRole = 'admin' | 'owner' | 'customer'

export interface User {
  id: number
  name: string
  email: string
  role: UserRole
  createdAt?: string | null
}

export interface Stall {
  id: number
  ownerId: number
  name: string
  category: string | null
  location: string | null
  description: string | null
  avgRating: number
  reviewCount: number
  isPopular: boolean
}

// Body untuk POST/PUT warung. Field opsional tidak boleh null (ditolak zod di backend).
export interface StallInput {
  name: string
  category?: string
  location?: string
  description?: string
}

export interface StallQuery {
  search?: string
  category?: string
  page?: number
  limit?: number
}

export interface PageMeta {
  page: number
  limit: number
  total: number
}

export interface StallListResult {
  data: Stall[]
  meta: PageMeta
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  name: string
  email: string
  password: string
}

export interface LoginResult {
  user: User
  token: string
}

// Bentuk error validasi (400) dari backend
export interface FieldError {
  field: string
  message: string
}