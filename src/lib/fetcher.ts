'use client'

/**
 * FAREWELL — fetcher API dengan penanganan 401 (sesi basi → kembali ke login).
 */

import { useApp } from '@/lib/store'

export async function apiFetch<T>(input: string, init?: RequestInit): Promise<T> {
  const res = await fetch(input, {
    ...init,
    headers: { 'Content-Type': 'application/json', ...(init?.headers ?? {}) },
  })
  if (res.status === 401) {
    useApp.getState().exitToLogin()
    throw new ApiError(401, 'UNAUTHORIZED', 'Sesi berakhir. Silakan masuk kembali.')
  }
  const body = await res.json().catch(() => null)
  if (!res.ok) {
    throw new ApiError(res.status, body?.error ?? 'UNKNOWN', body?.message ?? 'Terjadi kesalahan.')
  }
  return body as T
}

export class ApiError extends Error {
  status: number
  code: string
  constructor(status: number, code: string, message: string) {
    super(message)
    this.status = status
    this.code = code
  }
}
