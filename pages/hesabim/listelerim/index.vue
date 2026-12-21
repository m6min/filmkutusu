<script setup lang="ts">
import { ref } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useListsStore } from '~/stores/lists'
import { useToast } from '~/composables/useToast'
import { useUiStore } from '~/stores/ui'
import type { FilmList } from '~/types'

useHead({
  title: 'Listelerim — filmkutusu',
})

const listsStore = useListsStore()
const uiStore = useUiStore()
const toast = useToast()

const deletingId = ref<string | null>(null)

function openCreateModal(): void {
  uiStore.openModal('list-editor')
}

function openEditModal(list: FilmList): void {
  uiStore.openModal('list-editor', { listId: list.id })
}

async function handleDelete(list: FilmList): Promise<void> {
  deletingId.value = list.id
  try {
    const ok = await listsStore.deleteList(list.id)
    if (ok) {
      toast.success(`"${list.title}" listesi silindi.`)
    } else {
      toast.error(listsStore.error || 'Liste silinemedi.')
    }
  } finally {
    deletingId.value = null
  }
}
</script>

<template>
  <div class="lists-page">
    <header class="lists-page__header">
      <div class="lists-page__title-wrap">
        <AppHeading :level="1" visual-size="lg">Listelerim</AppHeading>
        <p class="lists-page__subtitle">
          Tematik seçkilerini oluştur, düzenle ve filmlerini grupla.
        </p>
      </div>

      <AppButton variant="primary" @click="openCreateModal">
        <AppIcon name="plus" :size="18" />
        <span>Yeni liste oluştur</span>
      </AppButton>
    </header>

    <AppAlert
      v-if="listsStore.error"
      tone="error"
      :message="listsStore.error"
    />

    <div
      v-if="listsStore.loading"
      class="lists-page__grid"
      aria-busy="true"
      aria-label="Listeler yükleniyor"
    >
      <AppSkeleton v-for="n in 3" :key="n" variant="rect" height="168px" />
    </div>

    <EmptyState
      v-else-if="listsStore.lists.length === 0"
      icon="list"
      title="Henüz listen yok"
      description="Favori türlerin, yönetmenlerin veya ruh hallerin için kendi film listelerini oluşturabilirsin."
      action-label="İlk listeni oluştur"
      @action="openCreateModal"
    />

    <div v-else class="lists-page__grid">
      <article
        v-for="list in listsStore.lists"
        :key="list.id"
        class="list-card"
      >
        <NuxtLink
          :to="`/hesabim/listelerim/${list.id}`"
          class="list-card__collage"
          :aria-label="`${list.title} listesini aç`"
        >
          <div
            v-for="slot in 4"
            :key="slot"
            class="list-card__slot"
          >
            <AppPosterImage
              v-if="list.items[slot - 1]"
              :src="list.items[slot - 1]?.filmPosterUrl"
              :title="list.items[slot - 1]?.filmTitle ?? ''"
              :year="list.items[slot - 1]?.filmYear"
              aspect-ratio="2 / 3"
            />
            <div v-else class="list-card__slot-empty" aria-hidden="true" />
          </div>
        </NuxtLink>

        <div class="list-card__top">
          <AppBadge :tone="list.isPublic ? 'info' : 'neutral'" size="sm">
            {{ list.isPublic ? 'Herkese açık' : 'Gizli' }}
          </AppBadge>
          <span class="list-card__count">{{ list.items.length }} film</span>
        </div>

        <div class="list-card__content">
          <NuxtLink :to="`/hesabim/listelerim/${list.id}`" class="list-card__title">
            {{ list.title }}
          </NuxtLink>
          <p v-if="list.description" class="list-card__desc">
            {{ list.description }}
          </p>
          <p v-else class="list-card__desc list-card__desc--empty">
            Açıklama eklenmemiş.
          </p>
        </div>

        <div class="list-card__actions">
          <AppButton
            variant="secondary"
            size="compact"
            :to="`/hesabim/listelerim/${list.id}`"
          >
            Detaya git
          </AppButton>
          <AppButton
            variant="ghost"
            size="compact"
            :aria-label="`${list.title} listesini düzenle`"
            @click="openEditModal(list)"
          >
            <AppIcon name="edit" :size="15" />
            <span>Düzenle</span>
          </AppButton>
          <AppButton
            variant="danger"
            size="compact"
            :disabled="deletingId === list.id"
            :aria-label="`${list.title} listesini sil`"
            @click="handleDelete(list)"
          >
            <AppIcon name="trash" :size="15" />
            <span>Sil</span>
          </AppButton>
        </div>
      </article>
    </div>
  </div>
</template>

<style scoped>
.lists-page {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.lists-page__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
}

.lists-page__title-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.lists-page__subtitle {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.5;
}

.lists-page__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.list-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 16px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  min-width: 0;
  transition: border-color var(--motion-fast);
}

@media (hover: hover) and (pointer: fine) {
  .list-card:hover {
    border-color: var(--line-hover);
  }
}

.list-card__collage {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
  border-radius: var(--radius-md);
  overflow: hidden;
}

.list-card__collage:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.list-card__slot {
  aspect-ratio: 2 / 3;
  border-radius: var(--radius-sm);
  overflow: hidden;
  background: var(--surface-input);
  border: 1px solid var(--line-subtle);
}

.list-card__slot-empty {
  width: 100%;
  height: 100%;
  background: linear-gradient(155deg, rgba(255, 247, 237, 0.04) 0%, rgba(18, 17, 16, 0.45) 100%);
}

.list-card__top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.list-card__count {
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.list-card__content {
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex: 1 0 auto;
}

.list-card__title {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 18px;
  font-weight: 600;
  line-height: 1.25;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.list-card__title:hover {
  color: var(--accent-soft);
}

.list-card__desc {
  margin: 0;
  color: var(--text-soft);
  font-size: 13px;
  line-height: 1.5;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.list-card__desc--empty {
  color: var(--muted);
}

.list-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding-top: 12px;
  border-top: 1px solid var(--line-subtle);
}

@media (prefers-reduced-motion: reduce) {
  .list-card {
    transition: none;
  }
}
</style>
