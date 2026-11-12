import type { Stall, User, UserRole } from '../types/api'

export const ROLE_LABEL: Record<UserRole, string> = {
  admin: 'Admin',
  owner: 'Pemilik',
  customer: 'Pelanggan',
}

export function canCreateStall(user: User | null): boolean {
  return user?.role === 'admin' || user?.role === 'owner'
}

export function canEditStall(user: User | null, stall: Stall): boolean {
  if (!user) return false
  return user.role === 'admin' || (user.role === 'owner' && stall.ownerId === user.id)
}

export function canDeleteStall(user: User | null): boolean {
  return user?.role === 'admin'
}