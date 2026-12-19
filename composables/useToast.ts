import { storeToRefs } from 'pinia'
import type { ToastTone } from '~/types'
import { useUiStore } from '~/stores/ui'

export function useToast() {
  const uiStore = useUiStore()
  const { toasts } = storeToRefs(uiStore)

  function show(message: string, options?: { tone?: ToastTone; title?: string; durationMs?: number }): string {
    return uiStore.addToast({
      message,
      tone: options?.tone ?? 'info',
      title: options?.title,
      durationMs: options?.durationMs,
    })
  }

  function info(message: string, title?: string): string {
    return show(message, { tone: 'info', title })
  }

  function success(message: string, title?: string): string {
    return show(message, { tone: 'success', title })
  }

  function warning(message: string, title?: string): string {
    return show(message, { tone: 'warning', title })
  }

  function error(message: string, title?: string): string {
    return show(message, { tone: 'error', title, durationMs: 5600 })
  }

  function dismiss(id: string): void {
    uiStore.removeToast(id)
  }

  function clear(): void {
    uiStore.clearToasts()
  }

  return {
    toasts,
    show,
    info,
    success,
    warning,
    error,
    dismiss,
    clear,
  }
}
