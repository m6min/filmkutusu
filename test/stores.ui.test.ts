import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useUiStore } from '~/stores/ui'

describe('stores/ui', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('bildirimleri ekler, en fazla 4 tane tutar ve temizler', () => {
    const ui = useUiStore()

    const firstId = ui.addToast({ message: 'Mesaj 1', durationMs: 0 })
    ui.addToast({ message: 'Mesaj 2', durationMs: 0 })
    ui.addToast({ message: 'Mesaj 3', durationMs: 0 })
    ui.addToast({ message: 'Mesaj 4', durationMs: 0 })
    ui.addToast({ message: 'Mesaj 5', durationMs: 0 })

    expect(ui.toasts).toHaveLength(4)
    expect(ui.toasts.some((item) => item.id === firstId)).toBe(false)
    expect(ui.hasToasts).toBe(true)

    const targetId = ui.toasts[0]?.id ?? ''
    ui.removeToast(targetId)
    expect(ui.toasts).toHaveLength(3)

    ui.clearToasts()
    expect(ui.toasts).toHaveLength(0)
    expect(ui.hasToasts).toBe(false)
  })

  it('modal, mobil menu, arama ve yuklenme durumlarini yonetir', () => {
    const ui = useUiStore()

    ui.setMobileMenuOpen(true)
    expect(ui.mobileMenuOpen).toBe(true)

    ui.openModal('quick-view', { filmId: 'tmdb-278' })
    expect(ui.hasModal).toBe(true)
    expect(ui.activeModal).toBe('quick-view')
    expect(ui.modalPayload).toEqual({ filmId: 'tmdb-278' })
    expect(ui.mobileMenuOpen).toBe(false)

    ui.closeModal()
    expect(ui.hasModal).toBe(false)
    expect(ui.modalPayload).toBeNull()

    ui.toggleMobileMenu()
    expect(ui.mobileMenuOpen).toBe(true)
    ui.setSearchOpen(true)
    expect(ui.searchOpen).toBe(true)
    ui.setGlobalLoading(true)
    expect(ui.globalLoading).toBe(true)
  })
})
