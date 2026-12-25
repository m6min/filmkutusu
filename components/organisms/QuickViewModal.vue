<script setup lang="ts">
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import AppSpinner from '~/components/atoms/AppSpinner.vue'
import AppTag from '~/components/atoms/AppTag.vue'
import { useApiClient } from '~/composables/useApiClient'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { Film } from '~/types'

const uiStore = useUiStore()
const library = useLibrary()
const { apiGet } = useApiClient()

const film = ref<Film | null>(null)
const loading = ref(false)
const error = ref<string | null>(null)
let requestSeq = 0

const isOpen = computed(() => uiStore.activeModal === 'quick-view')
const filmId = computed(() => uiStore.modalPayload?.filmId ?? '')

const filmState = computed(() => (film.value ? library.getFilmState(film.value.id) : null))
const inWatchlist = computed(() => Boolean(filmState.value?.inWatchlist))
const watched = computed(() => Boolean(filmState.value?.watched))

function close(): void {
  uiStore.closeModal()
}

async function fetchFilm(id: string): Promise<void> {
  if (!id) return
  const seq = ++requestSeq
  loading.value = true
  error.value = null
  film.value = null
  try {
    const result = await apiGet<Film>(`/films/${encodeURIComponent(id)}`)
    if (seq !== requestSeq || !isOpen.value) return
    film.value = result
  } catch (err) {
    if (seq !== requestSeq || !isOpen.value) return
    error.value = err instanceof Error ? err.message : 'Film bilgileri yüklenemedi.'
  } finally {
    if (seq === requestSeq) {
      loading.value = false
    }
  }
}

async function handleToggleWatchlist(): Promise<void> {
  if (!film.value) return
  await library.toggleWatchlist(film.value)
}

async function handleToggleWatched(): Promise<void> {
  if (!film.value) return
  await library.toggleWatched(film.value)
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

watch(
  [isOpen, filmId],
  ([openState, id]) => {
    if (!import.meta.client) return
    if (openState) {
      window.addEventListener('keydown', onKeydown)
      if (id) void fetchFilm(id)
    } else {
      requestSeq += 1
      loading.value = false
      window.removeEventListener('keydown', onKeydown)
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="modal-fade">
      <div v-if="isOpen" class="modal-backdrop" @click.self="close">
        <div
          class="quick-view-modal"
          role="dialog"
          aria-modal="true"
          aria-labelledby="quick-view-title"
        >
        <button
          type="button"
          class="quick-view-modal__close"
          aria-label="Hızlı önizlemeyi kapat"
          @click="close"
        >
          <AppIcon name="close" :size="20" />
        </button>

        <div v-if="loading" class="quick-view-modal__state">
          <AppSpinner size="lg" />
          <p>Film bilgileri yükleniyor...</p>
        </div>

        <div v-else-if="error" class="quick-view-modal__state">
          <AppAlert tone="error" title="Yüklenemedi" :message="error" />
          <AppButton variant="secondary" @click="fetchFilm(filmId)">
            Tekrar dene
          </AppButton>
        </div>

        <div v-else-if="film" class="quick-view-modal__layout">
          <div class="quick-view-modal__poster">
            <AppPosterImage
              :src="film.posterUrl"
              :title="film.title"
              :year="film.year"
            />
          </div>

          <div class="quick-view-modal__content">
            <div class="quick-view-modal__meta">
              <span class="quick-view-modal__meta-pill">{{ film.year }}</span>
              <template v-if="film.runtime">
                <span class="quick-view-modal__meta-dot" aria-hidden="true"></span>
                <span class="quick-view-modal__meta-pill">{{ film.runtime }} dk</span>
              </template>
              <span class="quick-view-modal__meta-dot" aria-hidden="true"></span>
              <span class="quick-view-modal__meta-pill quick-view-modal__meta-pill--rating">
                <AppRatingValue :value="film.rating" size="sm" />
              </span>
            </div>

            <AppHeading id="quick-view-title" :level="2" visual-size="lg">
              {{ film.title }}
            </AppHeading>

            <p v-if="film.director" class="quick-view-modal__director">
              Yönetmen: {{ film.director }}
            </p>

            <div v-if="film.genres.length > 0" class="quick-view-modal__tags">
              <AppTag v-for="genre in film.genres.slice(0, 4)" :key="genre" :label="genre" />
            </div>

            <p class="quick-view-modal__overview">
              {{ film.overview || 'Bu film için özet bilgisi henüz eklenmemiş.' }}
            </p>

            <div class="quick-view-modal__actions">
              <AppButton :to="`/filmler/${film.id}`" variant="primary" @click="close">
                Detay sayfasına git
              </AppButton>

              <AppButton
                :variant="inWatchlist ? 'priority' : 'secondary'"
                @click="handleToggleWatchlist"
              >
                <AppIcon :name="inWatchlist ? 'bookmark-filled' : 'bookmark'" :size="16" />
                <span>{{ inWatchlist ? 'Listede' : 'İzleme listem' }}</span>
              </AppButton>

              <AppButton
                :variant="watched ? 'secondary' : 'ghost'"
                @click="handleToggleWatched"
              >
                <AppIcon :name="watched ? 'check' : 'eye'" :size="16" />
                <span>{{ watched ? 'İzlendi' : 'İzledim' }}</span>
              </AppButton>
            </div>
          </div>
        </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  background: rgba(12, 11, 10, 0.78);
  backdrop-filter: blur(10px);
}

.quick-view-modal {
  position: relative;
  width: min(760px, 100%);
  max-height: 90vh;
  overflow-y: auto;
  padding: 28px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background:
    radial-gradient(circle at 14% 12%, rgba(var(--accent-rgb), 0.14), transparent 44%),
    radial-gradient(circle at 82% 8%, rgba(255, 210, 122, 0.08), transparent 40%),
    var(--glass-bg-strong);
  box-shadow: var(--shadow-modal);
}

.quick-view-modal__close {
  position: absolute;
  top: 14px;
  right: 14px;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--muted);
  transition: background-color var(--motion-fast), color var(--motion-fast);
}

.quick-view-modal__close:hover:not(:disabled) {
  background: var(--surface-raised);
  color: var(--pearl);
}

.quick-view-modal__state {
  min-height: 220px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
  color: var(--muted);
  text-align: center;
}

.quick-view-modal__layout {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}

.quick-view-modal__poster {
  width: 100%;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-float);
  border: 1px solid var(--line-subtle);
}

.quick-view-modal__content {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding-right: 32px;
}

.quick-view-modal__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  color: var(--muted);
  font-size: 12px;
  font-weight: 500;
}

.quick-view-modal__meta-pill {
  display: inline-flex;
  align-items: center;
  padding: 4px 10px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-pill);
  background: rgba(18, 17, 16, 0.48);
  color: var(--text-soft);
}

.quick-view-modal__meta-pill--rating {
  border-color: rgba(255, 210, 122, 0.22);
  background: rgba(255, 210, 122, 0.08);
}

.quick-view-modal__meta-dot {
  width: 3px;
  height: 3px;
  border-radius: var(--radius-pill);
  background: var(--line-hover);
}

.quick-view-modal__director {
  margin: 0;
  color: var(--accent-soft);
  font-size: 13px;
  font-weight: 500;
}

.quick-view-modal__tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.quick-view-modal__overview {
  margin: 4px 0 0;
  color: var(--text-soft);
  font-size: 14px;
  line-height: 1.65;
}

.quick-view-modal__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: 8px;
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: opacity var(--motion-editorial);
}

.modal-fade-enter-active .quick-view-modal,
.modal-fade-leave-active .quick-view-modal {
  transition: transform var(--motion-editorial), opacity var(--motion-editorial);
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
}

.modal-fade-enter-from .quick-view-modal,
.modal-fade-leave-to .quick-view-modal {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}

@media (max-width: 680px) {
  .quick-view-modal {
    padding: 20px;
  }

  .quick-view-modal__layout {
    grid-template-columns: 1fr;
  }

  .quick-view-modal__poster {
    max-width: 180px;
  }

  .quick-view-modal__content {
    padding-right: 0;
  }
}

@media (prefers-reduced-motion: reduce) {
  .quick-view-modal__close,
  .modal-fade-enter-active,
  .modal-fade-leave-active,
  .modal-fade-enter-active .quick-view-modal,
  .modal-fade-leave-active .quick-view-modal {
    transition: none;
  }
}
</style>
