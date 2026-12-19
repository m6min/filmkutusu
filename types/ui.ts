export type ToastTone = 'info' | 'success' | 'warning' | 'error'

export interface ToastItem {
  id: string
  tone: ToastTone
  title?: string
  message: string
  durationMs: number
}

export type ModalName =
  | 'quick-view'
  | 'login'
  | 'list-editor'
  | 'logout'
  | 'watchlist-drawer'

export interface ModalPayload {
  filmId?: string
  listId?: string
  redirectTo?: string
  reason?: string
}

export interface ModalState {
  activeModal: ModalName | null
  payload: ModalPayload | null
}

export interface BreadcrumbItem {
  label: string
  to?: string
}

export interface SelectOption {
  value: string
  label: string
  disabled?: boolean
}

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'priority'
  | 'danger'
  | 'ghost'

export type ButtonSize = 'compact' | 'default' | 'large'

export type AlertTone = 'info' | 'success' | 'warning' | 'error'

export type IconName =
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up-right'
  | 'bookmark'
  | 'bookmark-filled'
  | 'calendar'
  | 'check'
  | 'chevron-down'
  | 'chevron-left'
  | 'chevron-right'
  | 'close'
  | 'edit'
  | 'eye'
  | 'eye-off'
  | 'film'
  | 'filter'
  | 'heart'
  | 'heart-filled'
  | 'info'
  | 'list'
  | 'logout'
  | 'menu'
  | 'plus'
  | 'search'
  | 'sparkles'
  | 'star'
  | 'star-outline'
  | 'trash'
  | 'user'
  | 'warning'

export type FormValidationErrors<T extends Record<string, unknown>> = Partial<
  Record<keyof T, string>
>
