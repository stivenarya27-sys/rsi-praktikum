import { http } from './http'
import type {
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