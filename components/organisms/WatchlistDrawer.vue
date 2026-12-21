<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useAuthStore } from '~/stores/auth'
import { useLibrary } from '~/composables/useLibrary'
import { useUiStore } from '~/stores/ui'
import type { UserFilmState } from '~/types'

const uiStore = useUiStore()
const authStore = useAuthStore()
const library = useLibrary()

const isOpen = computed(() => uiStore.activeModal === 'watchlist-drawer')
const items = computed(() => library.watchlist.value)

function close(): void {
  uiStore.closeModal()
}

async function removeItem(item: UserFilmState): Promise<void> {
  await library.toggleWatchlist({
    id: item.filmId,
    title: item.filmTitle,
    year: item.filmYear,
    posterUrl: item.filmPosterUrl,
  })
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && isOpen.value) {
    close()
  }
}

watch(isOpen, (openState) => {
  if (!import.meta.client) return
  if (openState) {
    window.addEventListener('keydown', onKeydown)
  } else {
    window.removeEventListener('keydown', onKeydown)
  }
})

onBeforeUnmount(() => {
  if (import.meta.client) {
    window.removeEventListener('keydown', onKeydown)
  }
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer-slide">
      <div v-if="isOpen" class="drawer-backdrop" @click.self="close">
        <aside
          class="watchlist-drawer"
          role="dialog"
          aria-modal="true"
          aria-labelledby="watchlist-drawer-title"
        >
        <header class="watchlist-drawer__header">
          <div>
            <AppHeading id="watchlist-drawer-title" :level="2" visual-size="md">
              İzleme listem
            </AppHeading>
            <p class="watchlist-drawer__subtitle">
              {{ items.length }} film kayıtlı
            </p>
          </div>
          <button
            type="button"
            class="watchlist-drawer__close"
            aria-label="İzleme listesini kapat"
            @click="close"
          >
            <AppIcon name="close" :size="20" />
          </button>
        </header>

        <div class="watchlist-drawer__body">
          <EmptyState
            v-if="!authStore.isAuthenticated"
            icon="user"
            title="Oturum açman gerekiyor"
            description="İzleme listene film eklemek ve buradan hızlıca erişmek için giriş yap."
            action-label="Giriş yap"
            action-to="/giris"
            @action="close"
          />

          <EmptyState
            v-else-if="items.length === 0"
            icon="bookmark"
            title="İzleme listen henüz boş"
            description="Filmlere göz atıp ilgini çekenleri daha sonra izlemek için listene ekleyebilirsin."
            action-label="Filmlere göz at"
            action-to="/filmler"
            @action="close"
          />

          <ul v-else class="watchlist-drawer__list">
            <li
              v-for="item in items"
              :key="item.filmId"
              class="watchlist-drawer__item"
            >
              <NuxtLink
                :to="`/filmler/${item.filmId}`"
                class="watchlist-drawer__item-link"
                @click="close"
              >
                <div class="watchlist-drawer__poster">
                  <AppPosterImage
                    :src="item.filmPosterUrl"
                    :title="item.filmTitle"
                    :year="item.filmYear"
                    :show-fallback-year="false"
                  />
                </div>
                <div class="watchlist-drawer__info">
                  <span class="watchlist-drawer__title">{{ item.filmTitle }}</span>
                  <span class="watchlist-drawer__year">{{ item.filmYear }}</span>
                </div>
              </NuxtLink>

              <button
                type="button"
                class="watchlist-drawer__remove"
                :aria-label="`${item.filmTitle} filmini izleme listesinden çıkar`"
                @click="removeItem(item)"
              >
                <AppIcon name="trash" :size="16" />
              </button>
            </li>
          </ul>
        </div>

        <footer v-if="authStore.isAuthenticated" class="watchlist-drawer__footer">
          <AppButton to="/hesabim/kutum" variant="primary" block @click="close">
            Tüm listeyi yönet
          </AppButton>
        </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-backdrop {
  position: fixed;
  inset: 0;
  z-index: var(--z-modal);
  display: flex;
  justify-content: flex-end;
  background: rgba(12, 11, 10, 0.78);
  backdrop-filter: blur(10px);
}

.watchlist-drawer {
  width: min(420px, 100vw);
  height: 100%;
  display: flex;
  flex-direction: column;
  border-left: 1px solid var(--line-subtle);
  background: var(--glass-bg-strong);
  backdrop-filter: blur(18px);
  box-shadow: -20px 0 60px -12px rgba(0, 0, 0, 0.78);
}

.watchlist-drawer__header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 20px 24px;
  border-bottom: 1px solid var(--line-subtle);
}

.watchlist-drawer__subtitle {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.watchlist-drawer__close {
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

.watchlist-drawer__close:hover {
  background: var(--surface-raised);
  color: var(--pearl);
}

.watchlist-drawer__body {
  flex: 1 1 auto;
  overflow-y: auto;
  padding: 20px 24px;
}

.watchlist-drawer__list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.watchlist-drawer__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-md);
  background: rgba(18, 17, 16, 0.56);
  transition: background-color var(--motion-fast), border-color var(--motion-fast);
}

.watchlist-drawer__item:hover {
  background: rgba(53, 48, 43, 0.6);
  border-color: var(--line-hover);
}

.watchlist-drawer__item-link {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1 1 auto;
  min-width: 0;
  border-radius: var(--radius-xs);
}

.watchlist-drawer__poster {
  width: 44px;
  flex-shrink: 0;
  border-radius: var(--radius-xs);
  overflow: hidden;
}

.watchlist-drawer__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.watchlist-drawer__title {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 14px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.watchlist-drawer__year {
  color: var(--muted);
  font-size: 12px;
}

.watchlist-drawer__remove {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: var(--touch-secondary);
  min-height: var(--touch-secondary);
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--muted);
  flex-shrink: 0;
  transition: background-color var(--motion-fast), color var(--motion-fast);
}

.watchlist-drawer__remove:hover,
.watchlist-drawer__remove:focus-visible {
  background: var(--danger-bg);
  color: var(--danger-text);
}

.watchlist-drawer__footer {
  padding: 16px 24px 20px;
  border-top: 1px solid var(--line-subtle);
}

.drawer-slide-enter-active,
.drawer-slide-leave-active {
  transition: opacity var(--motion-editorial);
}

.drawer-slide-enter-active .watchlist-drawer,
.drawer-slide-leave-active .watchlist-drawer {
  transition: transform var(--motion-editorial);
}

.drawer-slide-enter-from,
.drawer-slide-leave-to {
  opacity: 0;
}

.drawer-slide-enter-from .watchlist-drawer,
.drawer-slide-leave-to .watchlist-drawer {
  transform: translateX(100%);
}

@media (prefers-reduced-motion: reduce) {
  .watchlist-drawer__close,
  .watchlist-drawer__item,
  .watchlist-drawer__remove,
  .drawer-slide-enter-active,
  .drawer-slide-leave-active,
  .drawer-slide-enter-active .watchlist-drawer,
  .drawer-slide-leave-active .watchlist-drawer {
    transition: none;
  }
}
</style>
