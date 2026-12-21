import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import type { ModalName, ModalPayload, ToastItem, ToastTone } from '~/types'

interface AddToastInput {
  tone?: ToastTone
  title?: string
  message: string
  durationMs?: number
}

const DEFAULT_TOAST_DURATION_MS = 4200
let toastCounter = 0

export const useUiStore = defineStore('ui', () => {
  const toasts = ref<ToastItem[]>([])
  const activeModal = ref<ModalName | null>(null)
  const modalPayload = ref<ModalPayload | null>(null)
  const mobileMenuOpen = ref(false)
  const searchOpen = ref(false)
  const globalLoading = ref(false)

  const toastTimers = new Map<string, ReturnType<typeof setTimeout>>()
  let previousFocusEl: HTMLElement | null = null
  let previousBodyOverflow = ''
  let bodyScrollLocked = false

  const hasModal = computed(() => activeModal.value !== null)
  const hasToasts = computed(() => toasts.value.length > 0)

  function clearToastTimer(id: string): void {
    const timer = toastTimers.get(id)
    if (timer) {
      clearTimeout(timer)
      toastTimers.delete(id)
    }
  }

  function removeToast(id: string): void {
    clearToastTimer(id)
    toasts.value = toasts.value.filter((item) => item.id !== id)
  }

  function addToast(input: AddToastInput): string {
    toastCounter += 1
    const id = `toast-${Date.now()}-${toastCounter}`
    const durationMs = input.durationMs ?? DEFAULT_TOAST_DURATION_MS

    const item: ToastItem = {
      id,
      tone: input.tone ?? 'info',
      title: input.title,
      message: input.message,
      durationMs,
    }

    if (toasts.value.length >= 4) {
      const dropped = toasts.value.slice(0, toasts.value.length - 3)
      for (const oldItem of dropped) {
        clearToastTimer(oldItem.id)
      }
    }
    toasts.value = [...toasts.value.slice(-3), item]

    if (import.meta.client && durationMs > 0) {
      const timer = setTimeout(() => {
        removeToast(id)
      }, durationMs)
      toastTimers.set(id, timer)
    }

    return id
  }

  function clearToasts(): void {
    for (const id of toastTimers.keys()) {
      clearToastTimer(id)
    }
    toasts.value = []
  }

  function openModal(name: ModalName, payload: ModalPayload | null = null): void {
    if (typeof document !== 'undefined' && !bodyScrollLocked) {
      previousFocusEl =
        document.activeElement instanceof HTMLElement ? document.activeElement : null
      previousBodyOverflow = document.body.style.overflow
      document.body.style.overflow = 'hidden'
      bodyScrollLocked = true
    }
    activeModal.value = name
    modalPayload.value = payload
    mobileMenuOpen.value = false
  }

  function closeModal(): void {
    activeModal.value = null
    modalPayload.value = null
    if (typeof document !== 'undefined' && bodyScrollLocked) {
      document.body.style.overflow = previousBodyOverflow
      bodyScrollLocked = false
      if (previousFocusEl?.isConnected) {
        previousFocusEl.focus()
      }
      previousFocusEl = null
    }
  }

  function setMobileMenuOpen(open: boolean): void {
    mobileMenuOpen.value = open
  }

  function toggleMobileMenu(): void {
    mobileMenuOpen.value = !mobileMenuOpen.value
  }

  function setSearchOpen(open: boolean): void {
    searchOpen.value = open
  }

  function setGlobalLoading(loading: boolean): void {
    globalLoading.value = loading
  }

  return {
    toasts,
    activeModal,
    modalPayload,
    mobileMenuOpen,
    searchOpen,
    globalLoading,
    hasModal,
    hasToasts,
    addToast,
    removeToast,
    clearToasts,
    openModal,
    closeModal,
    setMobileMenuOpen,
    toggleMobileMenu,
    setSearchOpen,
    setGlobalLoading,
  }
})
