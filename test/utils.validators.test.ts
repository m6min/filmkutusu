import { describe, expect, it } from 'vitest'
import {
  isValidDateString,
  isValidEmail,
  isValidFilmId,
  isValidFilmRating,
  isValidPassword,
  isValidUsername,
  validateEmailField,
  validateListDraftFields,
  validatePasswordField,
  validateRequiredText,
  validateReviewDraftFields,
  validateUsernameField,
} from '~/utils/validators'

describe('utils/validators', () => {
  it('eposta dogrulaması dogru calisir', () => {
    expect(isValidEmail('ornek@filmkutusu.dev')).toBe(true)
    expect(isValidEmail('gecersiz-eposta')).toBe(false)
    expect(validateEmailField('')).toBe('E-posta adresi zorunludur.')
    expect(validateEmailField('abc')).toBe('Geçerli bir e-posta adresi girin.')
    expect(validateEmailField('a@b.co')).toBeUndefined()
  })

  it('sifre dogrulamasi sinirlari kontrol eder', () => {
    expect(isValidPassword('123456')).toBe(true)
    expect(isValidPassword('12345')).toBe(false)
    expect(validatePasswordField('   ')).toBe('Şifre zorunludur.')
    expect(validatePasswordField('123')).toBe('Şifre en az 6 karakter olmalıdır.')
    expect(validatePasswordField('guclu-sifre')).toBeUndefined()
  })

  it('kullanici adi dogrulamasi izinli karakterleri kontrol eder', () => {
    expect(isValidUsername('deniz.kaya_99')).toBe(true)
    expect(isValidUsername('ab')).toBe(false)
    expect(isValidUsername('bosluk var')).toBe(false)
    expect(validateUsernameField('')).toBe('Kullanıcı adı zorunludur.')
    expect(validateUsernameField('sinefil-1')).toBeUndefined()
  })

  it('film puani 0.5-5 araligi ve yarim adimlari dogrular', () => {
    expect(isValidFilmRating(0.5)).toBe(true)
    expect(isValidFilmRating(3.5)).toBe(true)
    expect(isValidFilmRating(5)).toBe(true)
    expect(isValidFilmRating(0)).toBe(false)
    expect(isValidFilmRating(5.5)).toBe(false)
    expect(isValidFilmRating(3.3)).toBe(false)
    expect(isValidFilmRating('4')).toBe(false)
  })

  it('tarih ve film kimligi dogrulamasi calisir', () => {
    expect(isValidDateString('2026-12-21')).toBe(true)
    expect(isValidDateString('21-12-2026')).toBe(false)
    expect(isValidDateString('2026-99-99')).toBe(false)
    expect(isValidFilmId('tmdb-278')).toBe(true)
    expect(isValidFilmId('../gizli')).toBe(false)
    expect(isValidFilmId('')).toBe(false)
  })

  it('metin, yorum ve liste taslak dogrulamalari hata doner', () => {
    expect(validateRequiredText('', 'Başlık')).toBe('Başlık zorunludur.')
    expect(validateRequiredText('a', 'Başlık', 2, 10)).toBe('Başlık en az 2 karakter olmalıdır.')
    expect(validateRequiredText('12345678901', 'Başlık', 2, 10)).toBe('Başlık en fazla 10 karakter olabilir.')
    expect(validateRequiredText('Dune', 'Başlık', 2, 10)).toBeUndefined()

    const reviewErrors = validateReviewDraftFields({ title: 'a'.repeat(121), body: 'kisa' })
    expect(reviewErrors.title).toBeDefined()
    expect(reviewErrors.body).toBeDefined()
    expect(validateReviewDraftFields({ title: 'Harika', body: 'Sinematografisi cok etkileyici bir filmdi.' })).toEqual({})

    const listErrors = validateListDraftFields({ title: 'a', description: 'b'.repeat(501) })
    expect(listErrors.title).toBeDefined()
    expect(listErrors.description).toBeDefined()
    expect(validateListDraftFields({ title: 'Bilim Kurgu', description: 'Favoriler' })).toEqual({})
  })
})
