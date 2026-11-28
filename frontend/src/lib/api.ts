import { http } from './http'
import type {
  AuditListResult,
  AuditLog,
  AuditQuery,
  LoginInput,
  LoginResult,
  RegisterInput,
  Stall,
  StallInput,
  StallListResult,
  StallQuery,
  User,
} from '../types/api'

export const authApi = {
  register: (input: RegisterInput) =>
    http.post<{ data: User }>('/auth/register', input).then((res) => res.data.data),
  login: (input: LoginInput) =>
    http.post<{ data: LoginResult }>('/auth/login', input).then((res) => res.data.data),
  me: () => http.get<{ data: User }>('/auth/me').then((res) => res.data.data),
  logout: () => http.post('/auth/logout', undefined, { timeout: 5000 }).then(() => undefined),
}


export const stallApi = {
  list: (params?: StallQuery) =>
    http.get<StallListResult>('/stalls', { params }).then((res) => res.data),
  detail: (id: number) =>
    http.get<{ data: Stall }>(`/stalls/${id}`).then((res) => res.data.data),
  create: (input: StallInput) =>
    http.post<{ data: Stall }>('/stalls', input).then((res) => res.data.data),
  update: (id: number, input: Partial<StallInput>) =>
    http.put<{ data: Stall }>(`/stalls/${id}`, input).then((res) => res.data.data),
  remove: (id: number) =>
    http.delete<{ data: Stall }>(`/stalls/${id}`).then((res) => res.data.data),
}

export const auditApi = {
  list: (params?: AuditQuery) =>
    http
      .get<{ data: AuditListResult }>('/audit-logs', { params })
      .then((res) => res.data.data),
  detail: (id: number) =>
    http.get<{ data: AuditLog }>(`/audit-logs/${id}`).then((res) => res.data.data),
}