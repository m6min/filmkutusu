import { describe, expect, it } from 'vitest'
import { getFirebaseErrorCode, mapFirebaseError } from '~/utils/firebaseErrors'

describe('utils/firebaseErrors', () => {
  it('getFirebaseErrorCode yalnizca string kod alanini dondurur', () => {
    expect(getFirebaseErrorCode({ code: 'auth/invalid-email' })).toBe('auth/invalid-email')
    expect(getFirebaseErrorCode({ code: 404 })).toBe('')
    expect(getFirebaseErrorCode(null)).toBe('')
  })

  it('bilinen Auth ve Firestore hata kodlarini Turkce mesaja cevirir', () => {
    expect(mapFirebaseError({ code: 'auth/invalid-credential' })).toBe('E-posta veya şifre hatalı.')
    expect(mapFirebaseError({ code: 'permission-denied' })).toBe('Bu işlem için yetkiniz bulunmuyor.')
    expect(mapFirebaseError({ code: 'unavailable' })).toContain('geçici olarak')
  })

  it('bilinmeyen hatalarda Error mesaji, duz metin veya fallback dondurur', () => {
    expect(mapFirebaseError(new Error('Ozel hata'))).toBe('Ozel hata')
    expect(mapFirebaseError('  Duz metin hata  ')).toBe('Duz metin hata')
    expect(mapFirebaseError({}, 'Yedek mesaj')).toBe('Yedek mesaj')
  })
})
