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

export interface AuditMetadata {
  role?: string
  ip_address?: string | null
  user_agent?: string | null
  result?: string
  [key: string]: unknown
}

export interface AuditLog {
  id: number
  userId: number
  userName: string
  userEmail: string
  action: string
  targetTable: string
  targetId: number
  metadata: AuditMetadata | null
  createdAt: string | null
}

export interface AuditPagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface AuditListResult {
  items: AuditLog[]
  pagination: AuditPagination
}

export interface AuditQuery {
  page?: number
  pageSize?: number
  targetId?: number
  userId?: number
}