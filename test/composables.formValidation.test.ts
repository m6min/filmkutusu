import { afterEach, describe, expect, it, vi } from 'vitest'
import { effectScope, nextTick, ref } from 'vue'
import { useDebounce } from '~/composables/useDebounce'
import { useFormValidation } from '~/composables/useFormValidation'

describe('composables/useFormValidation', () => {
  it('alan bazli ve toplu dogrulamayi yonetir', () => {
    const form = ref({ email: '', password: '123' })
    const { errors, touched, isValid, validateField, validateAll, clearFieldError, setFieldError, resetValidation } =
      useFormValidation(form, {
        email: (val) => (val.includes('@') ? undefined : 'Gecersiz e-posta'),
        password: (val) => (val.length >= 6 ? undefined : 'En az 6 karakter'),
      })

    expect(isValid.value).toBe(true)
    expect(validateField('email')).toBe(false)
    expect(touched.value.email).toBe(true)
    expect(errors.value.email).toBe('Gecersiz e-posta')
    expect(isValid.value).toBe(false)

    form.value.email = 'test@example.com'
    clearFieldError('email')
    expect(errors.value.email).toBeUndefined()

    expect(validateAll()).toBe(false)
    expect(errors.value.password).toBe('En az 6 karakter')

    setFieldError('email', 'Sunucu hatasi')
    expect(errors.value.email).toBe('Sunucu hatasi')

    resetValidation()
    expect(errors.value).toEqual({})
    expect(touched.value).toEqual({})
    expect(isValid.value).toBe(true)
  })
})

describe('composables/useDebounce', () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it('degeri belirtilen sure sonunda gunceller ve scope kapaninca temizler', async () => {
    vi.useFakeTimers()
    const scope = effectScope()
    const query = ref('ilk')

    let debounced = ref('')
    scope.run(() => {
      debounced = useDebounce(query, 200)
    })

    expect(debounced.value).toBe('ilk')

    query.value = 'd'
    await nextTick()
    vi.advanceTimersByTime(100)
    query.value = 'dune'
    await nextTick()
    vi.advanceTimersByTime(150)
    expect(debounced.value).toBe('ilk')

    vi.advanceTimersByTime(50)
    expect(debounced.value).toBe('dune')

    query.value = 'son'
    await nextTick()
    scope.stop()
    vi.advanceTimersByTime(500)
    expect(debounced.value).toBe('dune')
  })
})
