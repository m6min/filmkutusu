import { describe, expect, it } from 'vitest'
import {
  extractInitials,
  formatCompactCount,
  formatDateInputValue,
  formatDateTr,
  formatRating,
  formatRuntime,
  slugifyTr,
  truncateText,
} from '~/utils/format'

describe('utils/format', () => {
  it('formatRating puanlari Turkce ondalikla bicimlendirir', () => {
    expect(formatRating(4.5)).toBe('4,5')
    expect(formatRating(3)).toBe('3,0')
    expect(formatRating(null)).toBe('—')
    expect(formatRating(undefined)).toBe('—')
    expect(formatRating(Number.NaN)).toBe('—')
  })

  it('formatRuntime dakikalari saat ve dakika olarak cevirir', () => {
    expect(formatRuntime(45)).toBe('45 dk')
    expect(formatRuntime(120)).toBe('2 sa')
    expect(formatRuntime(148)).toBe('2 sa 28 dk')
    expect(formatRuntime(0)).toBe('Süre bilinmiyor')
    expect(formatRuntime(null)).toBe('Süre bilinmiyor')
  })

  it('formatDateTr gecerli tarihleri Turkce metne donusturur', () => {
    expect(formatDateTr(new Date(2026, 11, 20))).toBe('20 Aralık 2026')
    expect(formatDateTr('')).toBe('')
    expect(formatDateTr('gecersiz-tarih')).toBe('')
  })

  it('formatDateInputValue YYYY-MM-DD bicimini korur ve yerel gun doner', () => {
    expect(formatDateInputValue('2026-05-09')).toBe('2026-05-09')
    expect(formatDateInputValue(new Date(2026, 0, 5))).toBe('2026-01-05')
    expect(formatDateInputValue(null)).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(formatDateInputValue('gecersiz')).toBe('')
  })

  it('formatCompactCount sayilari kisaltir', () => {
    expect(formatCompactCount(42)).toBe('42')
    expect(formatCompactCount(1500)).toBe('1,5 B')
    expect(formatCompactCount(2_300_000)).toBe('2,3 Mn')
    expect(formatCompactCount(-5)).toBe('0')
  })

  it('slugifyTr Turkce karakterleri ASCII slug degerine cevirir', () => {
    expect(slugifyTr('Bilim Kurgu ve Fantastik!')).toBe('bilim-kurgu-ve-fantastik')
    expect(slugifyTr('Çağrı / Şehir Öyküleri')).toBe('cagri-sehir-oykuleri')
    expect(slugifyTr('  ---  ')).toBe('')
  })

  it('extractInitials iki harfli kisaltma uretir', () => {
    expect(extractInitials('Deniz Kaya')).toBe('DK')
    expect(extractInitials('ayse')).toBe('AY')
    expect(extractInitials('   ')).toBe('FK')
  })

  it('truncateText uzun metinleri ucleme ile kirpar', () => {
    expect(truncateText('Kisa metin', 20)).toBe('Kisa metin')
    expect(truncateText('Bu oldukca uzun bir sinema yorumudur', 12)).toBe('Bu oldukca…')
  })
})
