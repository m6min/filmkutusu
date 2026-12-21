import { getCurrentScope, onScopeDispose, ref, watch, type Ref } from 'vue'

export function useDebounce<T>(source: Ref<T>, delayMs = 300): Ref<T> {
  const debounced = ref(source.value) as Ref<T>
  let timer: ReturnType<typeof setTimeout> | null = null

  function clearTimer(): void {
    if (timer !== null) {
      clearTimeout(timer)
      timer = null
    }
  }

  watch(
    source,
    (nextValue) => {
      clearTimer()
      if (import.meta.server === true) {
        debounced.value = nextValue
        return
      }
      timer = setTimeout(() => {
        debounced.value = nextValue
        timer = null
      }, delayMs)
    },
    { flush: 'post' },
  )

  if (getCurrentScope()) {
    onScopeDispose(() => {
      clearTimer()
    })
  }

  return debounced
}
