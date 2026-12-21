<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppSkeleton from '~/components/atoms/AppSkeleton.vue'
import BreadcrumbNav from '~/components/molecules/BreadcrumbNav.vue'
import EmptyState from '~/components/molecules/EmptyState.vue'
import { useDebounce } from '~/composables/useDebounce'
import { useFilms } from '~/composables/useFilms'
import { useToast } from '~/composables/useToast'
import { useListsStore } from '~/stores/lists'
import { useUiStore } from '~/stores/ui'
import type { BreadcrumbItem, FilmSummary } from '~/types'

const route = useRoute()
const listsStore = useListsStore()
const uiStore = useUiStore()
const toast = useToast()
const { getFilms } = useFilms()

const listId = computed(() => String(route.params.id ?? ''))
const list = computed(() =>
  listsStore.getListById(listId.value) ??
  (listsStore.activeList?.id === listId.value ? listsStore.activeList : null),
)

useHead(() => ({
  title: list.value ? `${list.value.title} — filmkutusu` : 'Liste detayı — filmkutusu',
}))

const breadcrumbs = computed<BreadcrumbItem[]>(() => [
  { label: 'Hesabım', to: '/hesabim' },
  { label: 'Listelerim', to: '/hesabim/listelerim' },
  { label: list.value?.title ?? 'Liste' },
])

const searchQuery = ref('')
const debouncedQuery = useDebounce(searchQuery, 300)
const searchResults = ref<FilmSummary[]>([])
const searchLoading = ref(false)
const searchError = ref<string | null>(null)
const pendingFilmId = ref<string | null>(null)
const deletingList = ref(false)

const existingFilmIds = computed(() => new Set((list.value?.items ?? []).map((item) => item.filmId)))

onMounted(async () => {
  if (listId.value) {
    await listsStore.fetchListById(listId.value)
  }
})

watch(listId, async (nextId) => {
  if (nextId) {
    await listsStore.fetchListById(nextId)
  }
})

watch(debouncedQuery, async (query) => {
  const trimmed = query.trim()
  if (trimmed.length < 2) {
    searchResults.value = []
    searchError.value = null
    return
  }

  searchLoading.value = true
  searchError.value = null
  try {
    const response = await getFilms({ q: trimmed, pageSize: 6 })
    searchResults.value = response.items
  } catch {
    searchError.value = 'Film araması yapılırken bir hata oluştu.'
    searchResults.value = []
  } finally {
    searchLoading.value = false
  }
})

function openEditModal(): void {
  if (!list.value) return
  uiStore.openModal('list-editor', { listId: list.value.id })
}

async function handleDeleteList(): Promise<void> {
  if (!list.value) return
  deletingList.value = true
  try {
    const ok = await listsStore.deleteList(list.value.id)
    if (ok) {
      toast.success('Liste silindi.')
      await navigateTo('/hesabim/listelerim')
    } else {
      toast.error(listsStore.error || 'Liste silinemedi.')
    }
  } finally {
    deletingList.value = false
  }
}

async function handleAddFilm(film: FilmSummary): Promise<void> {
  if (!list.value || existingFilmIds.value.has(film.id)) return
  pendingFilmId.value = film.id
  try {
    const ok = await listsStore.addFilmToList(list.value.id, film)
    if (ok) {
      toast.success(`${film.title} listeye eklendi.`)
    } else {
      toast.error(listsStore.error || 'Film listeye eklenemedi.')
    }
  } finally {
    pendingFilmId.value = null
  }
}

async function handleRemoveFilm(filmId: string, filmTitle: string): Promise<void> {
  if (!list.value) return
  pendingFilmId.value = filmId
  try {
    const ok = await listsStore.removeFilmFromList(list.value.id, filmId)
    if (ok) {
      toast.success(`${filmTitle} listeden çıkarıldı.`)
    } else {
      toast.error(listsStore.error || 'Film listeden çıkarılamadı.')
    }
  } finally {
    pendingFilmId.value = null
  }
}
</script>

<template>
  <div class="list-detail">
    <BreadcrumbNav :items="breadcrumbs" />

    <AppAlert
      v-if="listsStore.error"
      tone="error"
      :message="listsStore.error"
    />

    <div v-if="listsStore.loading && !list" class="list-detail__skeleton">
      <AppSkeleton variant="rect" height="120px" />
      <AppSkeleton variant="rect" height="220px" />
    </div>

    <EmptyState
      v-else-if="!list"
      icon="list"
      title="Liste bulunamadı"
      description="Aradığın liste silinmiş ya da erişim yetkin olmayabilir."
      action-label="Listelerime dön"
      action-to="/hesabim/listelerim"
    />

    <template v-else>
      <header class="list-detail__header">
        <div class="list-detail__info">
          <div class="list-detail__badges">
            <AppBadge :tone="list.isPublic ? 'info' : 'neutral'" size="sm">
              {{ list.isPublic ? 'Herkese açık' : 'Gizli' }}
            </AppBadge>
            <span class="list-detail__count">{{ list.items.length }} film</span>
          </div>

          <AppHeading :level="1" visual-size="lg">{{ list.title }}</AppHeading>
          <p v-if="list.description" class="list-detail__desc">{{ list.description }}</p>
        </div>

        <div class="list-detail__actions">
          <AppButton variant="secondary" @click="openEditModal">
            <AppIcon name="edit" :size="16" />
            <span>Düzenle</span>
          </AppButton>
          <AppButton variant="danger" :loading="deletingList" @click="handleDeleteList">
            <AppIcon name="trash" :size="16" />
            <span>Listeyi sil</span>
          </AppButton>
        </div>
      </header>

      <section class="list-detail__search-panel" aria-labelledby="add-film-heading">
        <AppHeading id="add-film-heading" :level="2" visual-size="sm">
          Listeye film ekle
        </AppHeading>
        <AppInput
          v-model="searchQuery"
          type="search"
          placeholder="Film adı yazarak ara (en az 2 karakter)..."
          aria-label="Listeye eklemek için film ara"
        />

        <AppAlert v-if="searchError" tone="error" :message="searchError" />

        <div v-if="searchLoading" class="list-detail__search-results" aria-busy="true">
          <AppSkeleton v-for="n in 3" :key="n" variant="rect" height="58px" />
        </div>

        <ul v-else-if="searchResults.length > 0" class="list-detail__search-results">
          <li
            v-for="film in searchResults"
            :key="film.id"
            class="search-result-row"
          >
            <div class="search-result-row__left">
              <div class="search-result-row__poster">
                <AppPosterImage
                  :src="film.posterUrl"
                  :title="film.title"
                  :year="film.year"
                  aspect-ratio="2 / 3"
                />
              </div>
              <div class="search-result-row__meta">
                <span class="search-result-row__title">{{ film.title }}</span>
                <span class="search-result-row__sub">{{ film.year }} — {{ film.director }}</span>
              </div>
            </div>

            <AppButton
              v-if="existingFilmIds.has(film.id)"
              variant="ghost"
              size="compact"
              disabled
            >
              Listede
            </AppButton>
            <AppButton
              v-else
              variant="primary"
              size="compact"
              :disabled="pendingFilmId === film.id"
              @click="handleAddFilm(film)"
            >
              <AppIcon name="plus" :size="15" />
              <span>Ekle</span>
            </AppButton>
          </li>
        </ul>

        <p
          v-else-if="debouncedQuery.trim().length >= 2"
          class="list-detail__search-empty"
        >
          Aramana uygun film bulunamadı.
        </p>
      </section>

      <section class="list-detail__items" aria-labelledby="list-films-heading">
        <AppHeading id="list-films-heading" :level="2" visual-size="md">
          Listedeki filmler
        </AppHeading>

        <EmptyState
          v-if="list.items.length === 0"
          icon="film"
          title="Bu listede henüz film yok"
          description="Yukarıdaki arama kutusunu kullanarak listene ilk filmini ekleyebilirsin."
        />

        <div v-else class="list-detail__grid">
          <article
            v-for="item in list.items"
            :key="item.filmId"
            class="list-item-card"
          >
            <NuxtLink :to="`/filmler/${item.filmId}`" class="list-item-card__poster">
              <AppPosterImage
                :src="item.filmPosterUrl"
                :title="item.filmTitle"
                :year="item.filmYear"
                aspect-ratio="2 / 3"
              />
            </NuxtLink>

            <div class="list-item-card__body">
              <div class="list-item-card__meta">
                <NuxtLink :to="`/filmler/${item.filmId}`" class="list-item-card__title">
                  {{ item.filmTitle }}
                </NuxtLink>
                <span class="list-item-card__sub">{{ item.filmYear }} — {{ item.filmDirector }}</span>
              </div>

              <div class="list-item-card__actions">
                <AppButton
                  variant="danger"
                  size="compact"
                  :disabled="pendingFilmId === item.filmId"
                  @click="handleRemoveFilm(item.filmId, item.filmTitle)"
                >
                  <AppIcon name="trash" :size="15" />
                  <span>Listeden çıkar</span>
                </AppButton>
              </div>
            </div>
          </article>
        </div>
      </section>
    </template>
  </div>
</template>

<style scoped>
.list-detail {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.list-detail__skeleton {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.list-detail__header {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  padding: 22px 24px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-xl);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.list-detail__info {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 0;
  flex: 1 1 280px;
}

.list-detail__badges {
  display: flex;
  align-items: center;
  gap: 10px;
}

.list-detail__count {
  color: var(--muted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
}

.list-detail__desc {
  margin: 0;
  color: var(--text-soft);
  font-size: 14px;
  line-height: 1.6;
  max-width: 68ch;
}

.list-detail__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.list-detail__search-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 20px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.list-detail__search-results {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.search-result-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 10px 12px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-md);
  background: var(--surface-raised);
}

.search-result-row__left {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}

.search-result-row__poster {
  width: 36px;
  height: 54px;
  flex-shrink: 0;
  border-radius: var(--radius-xs);
  overflow: hidden;
  border: 1px solid var(--line-subtle);
}

.search-result-row__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.search-result-row__title {
  color: var(--pearl);
  font-size: 14px;
  font-weight: 600;
  overflow-wrap: anywhere;
}

.search-result-row__sub {
  color: var(--muted);
  font-size: 12px;
}

.list-detail__search-empty {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.list-detail__items {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.list-detail__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 16px;
}

.list-item-card {
  display: grid;
  grid-template-columns: 78px minmax(0, 1fr);
  gap: 14px;
  padding: 14px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  min-width: 0;
}

.list-item-card__poster {
  display: block;
  border-radius: var(--radius-md);
}

.list-item-card__body {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
}

.list-item-card__meta {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.list-item-card__title {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.25;
  text-decoration: none;
  overflow-wrap: anywhere;
}

.list-item-card__title:hover {
  color: var(--accent-soft);
}

.list-item-card__sub {
  color: var(--muted);
  font-size: 12px;
}

.list-item-card__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
</style>
