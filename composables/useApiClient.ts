import type { ApiError, ApiErrorResponse, ApiResponse } from '~/types'

export type ApiQueryValue = string | number | boolean | null | undefined
export type ApiQueryParams = Record<string, ApiQueryValue>

export class ApiClientError extends Error {
  readonly code: ApiError['code']
  readonly statusCode: number
  readonly details?: Record<string, string>

  constructor(error: ApiError) {
    super(error.message)
    this.name = 'ApiClientError'
    this.code = error.code
    this.statusCode = error.statusCode
    this.details = error.details
  }
}

function isApiErrorResponse(value: unknown): value is ApiErrorResponse {
  return (
    typeof value === 'object'
    && value !== null
    && 'ok' in value
    && (value as { ok?: unknown }).ok === false
    && 'error' in value
  )
}

function isApiSuccessResponse<T>(value: unknown): value is ApiResponse<T> {
  return (
    typeof value === 'object'
    && value !== null
    && 'ok' in value
    && (value as { ok?: unknown }).ok === true
    && 'data' in value
  )
}

function buildCleanQuery(query?: ApiQueryParams): Record<string, string | number | boolean> {
  if (!query) {
    return {}
  }
  const result: Record<string, string | number | boolean> = {}
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      result[key] = value
    }
  }
  return result
}

function normalizeFetchError(err: unknown): ApiClientError {
  if (err instanceof ApiClientError) {
    return err
  }
  if (typeof err === 'object' && err !== null) {
    const data = 'data' in err ? (err as { data?: unknown }).data : undefined
    if (isApiErrorResponse(data)) {
      return new ApiClientError(data.error)
    }
    const statusCode =
      'statusCode' in err && typeof (err as { statusCode?: unknown }).statusCode === 'number'
        ? (err as { statusCode: number }).statusCode
        : 0
    const message =
      err instanceof Error && err.message
        ? err.message
        : 'Sunucuya bağlanırken bir hata oluştu.'

    return new ApiClientError({
      code: statusCode === 404 ? 'NOT_FOUND' : statusCode >= 500 ? 'INTERNAL_ERROR' : 'NETWORK_ERROR',
      message:
        statusCode === 0
          ? 'Katalog sunucusuna ulaşılamadı. Lütfen tekrar deneyin.'
          : message,
      statusCode,
    })
  }

  return new ApiClientError({
    code: 'NETWORK_ERROR',
    message: 'Katalog sunucusuna ulaşılamadı. Lütfen tekrar deneyin.',
    statusCode: 0,
  })
}

export function useApiClient() {
  const config = useRuntimeConfig()
  const baseUrl = String(config.public.apiBase || 'http://localhost:3001/api').replace(/\/+$/, '')

  function resolveUrl(path: string): string {
    const normalizedPath = path.startsWith('/') ? path : `/${path}`
    return `${baseUrl}${normalizedPath}`
  }

  async function apiGet<T>(path: string, query?: ApiQueryParams): Promise<T> {
    try {
      const response = await $fetch<ApiResponse<T> | ApiErrorResponse>(resolveUrl(path), {
        method: 'GET',
        query: buildCleanQuery(query),
      })

      if (isApiErrorResponse(response)) {
        throw new ApiClientError(response.error)
      }
      if (isApiSuccessResponse<T>(response)) {
        return response.data
      }

      throw new ApiClientError({
        code: 'INTERNAL_ERROR',
        message: 'Beklenmeyen yanıt biçimi alındı.',
        statusCode: 500,
      })
    } catch (err) {
      throw normalizeFetchError(err)
    }
  }

  return {
    baseUrl,
    resolveUrl,
    apiGet,
  }
}
