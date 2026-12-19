import type { FilmRatingValue } from '~/types'

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[a-zA-Z0-9._-]{3,24}$/
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test(value.trim())
}

export function isValidPassword(value: string, minLength = 6): boolean {
  return value.trim().length >= minLength
}

export function isValidUsername(value: string): boolean {
  return USERNAME_PATTERN.test(value.trim())
}

export function isValidFilmRating(value: unknown): value is FilmRatingValue {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return false
  }
  return value >= 0.5 && value <= 5 && Math.round(value * 2) === value * 2
}

export function isValidDateString(value: string): boolean {
  if (!DATE_PATTERN.test(value.trim())) {
    return false
  }
  const date = new Date(`${value.trim()}T00:00:00Z`)
  return !Number.isNaN(date.getTime())
}

export function isValidFilmId(value: string): boolean {
  const trimmed = value.trim()
  return trimmed.length > 0 && trimmed.length <= 80 && /^[a-zA-Z0-9_-]+$/.test(trimmed)
}

export function validateEmailField(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'E-posta adresi zorunludur.'
  }
  if (!isValidEmail(trimmed)) {
    return 'Geçerli bir e-posta adresi girin.'
  }
  return undefined
}

export function validatePasswordField(value: string, minLength = 6): string | undefined {
  if (!value.trim()) {
    return 'Şifre zorunludur.'
  }
  if (value.trim().length < minLength) {
    return `Şifre en az ${minLength} karakter olmalıdır.`
  }
  return undefined
}

export function validateRequiredText(
  value: string,
  label: string,
  minLength = 1,
  maxLength = 2000,
): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return `${label} zorunludur.`
  }
  if (trimmed.length < minLength) {
    return `${label} en az ${minLength} karakter olmalıdır.`
  }
  if (trimmed.length > maxLength) {
    return `${label} en fazla ${maxLength} karakter olabilir.`
  }
  return undefined
}

export function validateUsernameField(value: string): string | undefined {
  const trimmed = value.trim()
  if (!trimmed) {
    return 'Kullanıcı adı zorunludur.'
  }
  if (!isValidUsername(trimmed)) {
    return 'Kullanıcı adı 3-24 karakter olmalı ve yalnızca harf, rakam, nokta, alt çizgi veya tire içermelidir.'
  }
  return undefined
}

export function validateReviewDraftFields(input: {
  title: string
  body: string
}): { title?: string; body?: string } {
  const errors: { title?: string; body?: string } = {}
  const trimmedTitle = input.title.trim()
  if (trimmedTitle.length > 120) {
    errors.title = 'Yorum başlığı en fazla 120 karakter olabilir.'
  }
  const bodyError = validateRequiredText(input.body, 'Yorum metni', 10, 4000)
  if (bodyError) {
    errors.body = bodyError
  }
  return errors
}

export function validateListDraftFields(input: {
  title: string
  description: string
}): { title?: string; description?: string } {
  const errors: { title?: string; description?: string } = {}
  const titleError = validateRequiredText(input.title, 'Liste adı', 2, 80)
  if (titleError) {
    errors.title = titleError
  }
  if (input.description.trim().length > 500) {
    errors.description = 'Liste açıklaması en fazla 500 karakter olabilir.'
  }
  return errors
}
