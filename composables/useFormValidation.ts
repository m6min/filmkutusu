import { computed, ref, type Ref } from 'vue'
import type { FormValidationErrors } from '~/types'

export type FieldValidator<T extends Record<string, unknown>, K extends keyof T> = (
  value: T[K],
  values: T,
) => string | undefined

export type ValidationSchema<T extends Record<string, unknown>> = {
  [K in keyof T]?: FieldValidator<T, K>
}

export function useFormValidation<T extends Record<string, unknown>>(
  values: Ref<T>,
  schema: ValidationSchema<T>,
) {
  const errors = ref({}) as Ref<FormValidationErrors<T>>
  const touched = ref({}) as Ref<Partial<Record<keyof T, boolean>>>

  const isValid = computed(() =>
    Object.values(errors.value).every((msg) => !msg),
  )

  function validateField<K extends keyof T>(field: K): boolean {
    touched.value = {
      ...touched.value,
      [field]: true,
    }
    const validator = schema[field]
    if (!validator) {
      return true
    }
    const message = validator(values.value[field], values.value)
    const nextErrors: FormValidationErrors<T> = { ...errors.value }
    if (message) {
      nextErrors[field] = message
    } else {
      delete nextErrors[field]
    }
    errors.value = nextErrors
    return !message
  }

  function validateAll(): boolean {
    const nextErrors: FormValidationErrors<T> = {}
    const nextTouched: Partial<Record<keyof T, boolean>> = { ...touched.value }
    let valid = true

    const keys = Object.keys(schema) as Array<keyof T>
    for (const key of keys) {
      nextTouched[key] = true
      const validator = schema[key]
      if (!validator) {
        continue
      }
      const message = validator(values.value[key], values.value)
      if (message) {
        nextErrors[key] = message
        valid = false
      }
    }

    touched.value = nextTouched
    errors.value = nextErrors
    return valid
  }

  function clearFieldError<K extends keyof T>(field: K): void {
    if (!(field in errors.value)) {
      return
    }
    const nextErrors: FormValidationErrors<T> = { ...errors.value }
    delete nextErrors[field]
    errors.value = nextErrors
  }

  function setFieldError<K extends keyof T>(field: K, message: string): void {
    errors.value = {
      ...errors.value,
      [field]: message,
    }
  }

  function resetValidation(): void {
    errors.value = {}
    touched.value = {}
  }

  return {
    errors,
    touched,
    isValid,
    validateField,
    validateAll,
    clearFieldError,
    setFieldError,
    resetValidation,
  }
}
