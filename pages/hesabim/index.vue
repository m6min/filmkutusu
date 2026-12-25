<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import AppAlert from '~/components/atoms/AppAlert.vue'
import AppAvatar from '~/components/atoms/AppAvatar.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppInput from '~/components/atoms/AppInput.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import AppTextarea from '~/components/atoms/AppTextarea.vue'
import FormField from '~/components/molecules/FormField.vue'
import StatCard from '~/components/molecules/StatCard.vue'
import { useAuth } from '~/composables/useAuth'
import { useFormValidation } from '~/composables/useFormValidation'
import { useLibrary } from '~/composables/useLibrary'
import { useToast } from '~/composables/useToast'
import { useListsStore } from '~/stores/lists'
import { useUiStore } from '~/stores/ui'
import type { UserFilmState } from '~/types'
import { formatDateTr, formatRating } from '~/utils/format'
import { validateUsernameField } from '~/utils/validators'

useHead({
  title: 'Hesabım — filmkutusu',
})

const AVATAR_COLORS = [
  { hex: '#FF7854', label: 'Mercan' },
  { hex: '#BC3D3A', label: 'Kiremit' },
  { hex: '#FFD27A', label: 'Altın' },
  { hex: '#2B6E68', label: 'Deniz yeşili' },
  { hex: '#5B4B9E', label: 'Mürdüm' },
  { hex: '#9E5A1E', label: 'Kehribar' },
  { hex: '#3F6B43', label: 'Adaçayı' },
  { hex: '#8F3F5E', label: 'Bordo' },
] as const

const auth = useAuth()
const library = useLibrary()
const listsStore = useListsStore()
const uiStore = useUiStore()
const toast = useToast()

const editOpen = ref(false)
const saving = ref(false)
const saveError = ref<string | null>(null)

const form = ref({
  username: '',
  bio: '',
  avatarColor: AVATAR_COLORS[0].hex as string,
})

const { errors, validateField, validateAll, clearFieldError, resetValidation } = useFormValidation(
  form,
  {
    username: (value) => validateUsernameField(value),
    bio: (value) =>
      value.trim().length > 240 ? 'Biyografi en fazla 240 karakter olabilir.' : undefined,
  },
)

function syncFormFromProfile(): void {
  const current = auth.profile.value
  if (!current) return
  form.value = {
    username: current.username,
    bio: current.bio,
    avatarColor: current.avatarColor || AVATAR_COLORS[0].hex,
  }
}

watch(
  () => auth.profile.value,
  () => {
    if (!editOpen.value) {
      syncFormFromProfile()
    }
  },
  { immediate: true },
)

const memberUsername = computed(() => auth.profile.value?.username || 'sinefil')
const memberBio = computed(() => auth.profile.value?.bio.trim() || '')
const memberSince = computed(() => {
  const createdAt = auth.profile.value?.createdAt
  return createdAt ? formatDateTr(createdAt) : null
})

const formattedAverage = computed(() => {
  const avg = library.stats.value.averageRating
  return avg === null ? '—' : formatRating(avg)
})

const recentFilms = computed<UserFilmState[]>(() => {
  const seen = new Set<string>()
  const merged: UserFilmState[] = []
  const candidates = [...library.watchedFilms.value, ...library.watchlist.value].sort((a, b) =>
    b.updatedAt.localeCompare(a.updatedAt),
  )

  for (const item of candidates) {
    if (seen.has(item.filmId)) continue
    seen.add(item.filmId)
    merged.push(item)
    if (merged.length >= 4) break
  }

  return merged
})

const recentDiary = computed(() => library.diaryEntries.value.slice(0, 3))
const recentLists = computed(() => listsStore.lists.slice(0, 3))

function openEdit(): void {
  syncFormFromProfile()
  saveError.value = null
  auth.clearError()
  resetValidation()
  editOpen.value = true
}

function cancelEdit(): void {
  syncFormFromProfile()
  saveError.value = null
  auth.clearError()
  resetValidation()
  editOpen.value = false
}

function toggleEdit(): void {
  if (editOpen.value) {
    cancelEdit()
  } else {
    openEdit()
  }
}

function openNewListModal(): void {
  uiStore.openModal('list-editor')
}

async function handleSaveProfile(): Promise<void> {
  saveError.value = null
  auth.clearError()
  if (!validateAll()) {
    return
  }

  saving.value = true
  try {
    const ok = await auth.updateUserProfile({
      username: form.value.username,
      bio: form.value.bio,
      avatarColor: form.value.avatarColor,
    })
    if (ok) {
      editOpen.value = false
      toast.success('Profil bilgilerin güncellendi.')
    } else {
      const msg = auth.error.value || 'Profil güncellenirken bir hata oluştu.'
      saveError.value = msg
      toast.error(msg)
    }
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <div class="account-overview">
    <section class="profile-hero" aria-label="Profil özeti">
      <div class="profile-hero__glow" aria-hidden="true" />
      <div class="profile-hero__content">
        <div class="profile-hero__main">
          <AppAvatar
            :name="memberUsername"
            :color="editOpen ? form.avatarColor : auth.profile.value?.avatarColor"
            size="lg"
            class="profile-hero__avatar"
          />
          <div class="profile-hero__identity">
            <div class="profile-hero__title-row">
              <AppHeading :level="1" visual-size="lg">@{{ memberUsername }}</AppHeading>
              <AppBadge v-if="memberSince" tone="neutral" size="sm">
                Katılım: {{ memberSince }}
              </AppBadge>
            </div>
            <p v-if="auth.userEmail.value" class="profile-hero__email">
              {{ auth.userEmail.value }}
            </p>
            <p v-if="memberBio" class="profile-hero__bio">
              {{ memberBio }}
            </p>
            <p v-else class="profile-hero__bio is-empty">
              Henüz bir biyografi eklemedin. Profilini düzenleyerek sinema zevkini paylaşabilirsin.
            </p>
          </div>
        </div>

        <div class="profile-hero__actions">
          <AppButton
            :variant="editOpen ? 'ghost' : 'secondary'"
            size="compact"
            :aria-expanded="editOpen ? 'true' : 'false'"
            aria-controls="profile-edit-panel"
            @click="toggleEdit"
          >
            <AppIcon :name="editOpen ? 'close' : 'edit'" :size="16" />
            <span>{{ editOpen ? 'Düzenlemeyi kapat' : 'Profili düzenle' }}</span>
          </AppButton>
        </div>
      </div>

      <form
        v-if="editOpen"
        id="profile-edit-panel"
        class="profile-edit"
        novalidate
        @submit.prevent="handleSaveProfile"
      >
        <div class="profile-edit__head">
          <AppHeading :level="2" visual-size="sm">Profili düzenle</AppHeading>
          <p class="profile-edit__hint">
            Kullanıcı adını, kısa biyografini ve avatar rengini güncelleyebilirsin.
          </p>
        </div>

        <AppAlert v-if="saveError" tone="error" :message="saveError" />

        <div class="profile-edit__grid">
          <FormField
            label="Kullanıcı adı"
            for="profile-username"
            :error="errors.username"
            required
          >
            <template #default="{ id, describedBy, invalid }">
              <AppInput
                :id="id"
                v-model="form.username"
                name="username"
                :maxlength="24"
                :aria-describedby="describedBy"
                :invalid="invalid"
                :disabled="saving"
                @update:model-value="clearFieldError('username')"
                @blur="validateField('username')"
              />
            </template>
          </FormField>

          <div class="color-picker" role="group" aria-label="Avatar rengi">
            <span class="color-picker__label">Avatar rengi</span>
            <div class="color-picker__swatches">
              <button
                v-for="swatch in AVATAR_COLORS"
                :key="swatch.hex"
                type="button"
                class="color-picker__swatch"
                :class="{ 'is-active': form.avatarColor === swatch.hex }"
                :style="{ backgroundColor: swatch.hex }"
                :aria-label="swatch.label"
                :aria-pressed="form.avatarColor === swatch.hex ? 'true' : 'false'"
                :disabled="saving"
                @click="form.avatarColor = swatch.hex"
              >
                <AppIcon
                  v-if="form.avatarColor === swatch.hex"
                  name="check"
                  :size="15"
                  class="color-picker__check"
                />
              </button>
            </div>
          </div>
        </div>

        <FormField
          label="Biyografi"
          for="profile-bio"
          :hint="`${form.bio.length} / 240 karakter`"
          :error="errors.bio"
        >
          <template #default="{ id, describedBy, invalid }">
            <AppTextarea
              :id="id"
              v-model="form.bio"
              name="bio"
              :rows="3"
              :maxlength="240"
              placeholder="Sinema zevkinden veya favori yönetmenlerinden kısaca bahset..."
              :aria-describedby="describedBy"
              :invalid="invalid"
              :disabled="saving"
              @update:model-value="clearFieldError('bio')"
              @blur="validateField('bio')"
            />
          </template>
        </FormField>

        <div class="profile-edit__actions">
          <AppButton type="button" variant="ghost" :disabled="saving" @click="cancelEdit">
            Vazgeç
          </AppButton>
          <AppButton type="submit" variant="primary" :loading="saving">
            Değişiklikleri kaydet
          </AppButton>
        </div>
      </form>
    </section>

    <section class="account-stats" aria-label="İstatistikler">
      <NuxtLink to="/hesabim/kutum" class="account-stats__link">
        <StatCard
          label="İzlenen film"
          :value="library.stats.value.watchedCount"
          icon="check"
        />
      </NuxtLink>
      <NuxtLink to="/hesabim/kutum" class="account-stats__link">
        <StatCard
          label="İzleme listesi"
          :value="library.stats.value.watchlistCount"
          icon="bookmark"
        />
      </NuxtLink>
      <div class="account-stats__static">
        <StatCard
          label="Ortalama puan"
          :value="formattedAverage"
          icon="star"
        />
      </div>
      <NuxtLink to="/hesabim/yorumlarim" class="account-stats__link">
        <StatCard
          label="Yorum"
          :value="library.stats.value.reviewCount"
          icon="edit"
        />
      </NuxtLink>
      <NuxtLink to="/hesabim/listelerim" class="account-stats__link">
        <StatCard
          label="Liste"
          :value="library.stats.value.listCount"
          icon="list"
        />
      </NuxtLink>
    </section>

    <section class="account-bento" aria-label="Kişisel özet">
      <article class="bento-card bento-card--films">
        <header class="bento-card__head">
          <div>
            <AppHeading :level="2" visual-size="md">Kutumdan son filmler</AppHeading>
            <p class="bento-card__subtitle">Son güncellediğin izlenen ve listedeki filmler.</p>
          </div>
          <NuxtLink to="/hesabim/kutum" class="bento-card__more">
            <span>Tümünü gör</span>
            <AppIcon name="arrow-right" :size="15" />
          </NuxtLink>
        </header>

        <div v-if="recentFilms.length > 0" class="mini-poster-grid">
          <NuxtLink
            v-for="film in recentFilms"
            :key="film.filmId"
            :to="`/filmler/${film.filmId}`"
            class="mini-poster"
          >
            <div class="mini-poster__media">
              <AppPosterImage
                :src="film.filmPosterUrl"
                :title="film.filmTitle"
                :year="film.filmYear"
              />
              <span v-if="film.rating !== null" class="mini-poster__badge">
                <AppRatingValue :value="film.rating" size="sm" />
              </span>
              <span v-else-if="film.watched" class="mini-poster__badge is-status">
                İzlendi
              </span>
              <span v-else-if="film.inWatchlist" class="mini-poster__badge is-status">
                Listede
              </span>
            </div>
            <span class="mini-poster__title">{{ film.filmTitle }}</span>
            <span class="mini-poster__year">{{ film.filmYear }}</span>
          </NuxtLink>
        </div>

        <div v-else class="bento-empty">
          <AppIcon name="film" :size="24" class="bento-empty__icon" />
          <p class="bento-empty__text">
            Kutunda henüz film yok. İzlediklerini işaretlemeye veya izleme listeni oluşturmaya
            hemen başla.
          </p>
          <AppButton to="/filmler" variant="secondary" size="compact">
            Filmleri keşfet
          </AppButton>
        </div>
      </article>

      <div class="account-bento__side">
        <article class="bento-card">
          <header class="bento-card__head">
            <AppHeading :level="2" visual-size="sm">Son günlük</AppHeading>
            <NuxtLink to="/hesabim/gunluk" class="bento-card__more">
              <span>Günlük</span>
              <AppIcon name="arrow-right" :size="15" />
            </NuxtLink>
          </header>

          <ul v-if="recentDiary.length > 0" class="activity-list">
            <li v-for="entry in recentDiary" :key="entry.id" class="activity-item">
              <NuxtLink :to="`/filmler/${entry.filmId}`" class="activity-item__link">
                <div class="activity-item__meta">
                  <span class="activity-item__title">{{ entry.filmTitle }}</span>
                  <span class="activity-item__date">{{ formatDateTr(entry.watchedDate) }}</span>
                </div>
                <AppRatingValue v-if="entry.rating !== null" :value="entry.rating" size="sm" />
                <AppBadge v-else tone="neutral" size="sm">İzlendi</AppBadge>
              </NuxtLink>
            </li>
          </ul>

          <p v-else class="bento-card__empty-line">
            Henüz günlük kaydın yok. Bir film izlediğinde tarih ve not ekleyebilirsin.
          </p>
        </article>

        <article class="bento-card">
          <header class="bento-card__head">
            <AppHeading :level="2" visual-size="sm">Listelerin</AppHeading>
            <AppButton variant="ghost" size="compact" @click="openNewListModal">
              <AppIcon name="plus" :size="15" />
              <span>Yeni liste</span>
            </AppButton>
          </header>

          <ul v-if="recentLists.length > 0" class="activity-list">
            <li v-for="list in recentLists" :key="list.id" class="activity-item">
              <NuxtLink :to="`/hesabim/listelerim/${list.id}`" class="activity-item__link">
                <div class="activity-item__meta">
                  <span class="activity-item__title">{{ list.title }}</span>
                  <span class="activity-item__date">{{ list.items.length }} film</span>
                </div>
                <AppIcon name="chevron-right" :size="16" class="activity-item__arrow" />
              </NuxtLink>
            </li>
          </ul>

          <div v-else class="bento-card__empty-block">
            <p class="bento-card__empty-line">
              Kendi tematik seçkini oluşturmak için ilk listeni ekle.
            </p>
            <NuxtLink to="/hesabim/listelerim" class="bento-card__more">
              <span>Listelerim sayfasına git</span>
              <AppIcon name="arrow-right" :size="15" />
            </NuxtLink>
          </div>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.account-overview {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-hero {
  position: relative;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: var(--radius-xl, var(--radius-lg));
  background: var(--surface);
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-hero__glow {
  position: absolute;
  inset: -40% -10% auto auto;
  width: 360px;
  height: 360px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(var(--accent-rgb), 0.16) 0%, transparent 70%);
  pointer-events: none;
}

.profile-hero__content {
  position: relative;
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 20px;
  flex-wrap: wrap;
}

.profile-hero__main {
  display: flex;
  align-items: center;
  gap: 20px;
  min-width: 0;
  flex: 1 1 320px;
}

.profile-hero__avatar {
  flex-shrink: 0;
}

.profile-hero__identity {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.profile-hero__title-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.profile-hero__email {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  overflow-wrap: anywhere;
}

.profile-hero__bio {
  margin: 4px 0 0;
  color: var(--text-soft);
  font-size: 14px;
  line-height: 1.55;
  max-width: 60ch;
}

.profile-hero__bio.is-empty {
  color: var(--muted);
}

.profile-hero__actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-shrink: 0;
}

.profile-edit {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}

.profile-edit__head {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.profile-edit__hint {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.profile-edit__grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 18px;
  align-items: start;
}

.color-picker {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.color-picker__label {
  color: var(--text-soft);
  font-size: 13px;
  font-weight: 500;
}

.color-picker__swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.color-picker__swatch {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 44px;
  height: 44px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: var(--radius-pill);
  cursor: pointer;
  color: #1a0f0b;
  transition: transform var(--motion-fast), border-color var(--motion-fast);
}

.color-picker__swatch.is-active {
  border-color: var(--pearl);
  transform: scale(1.06);
}

.color-picker__swatch:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.color-picker__check {
  color: #fff7ed;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.55));
}

.profile-edit__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  flex-wrap: wrap;
}

.account-stats {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 14px;
}

.account-stats__link {
  display: block;
  border-radius: var(--radius-lg);
  transition: transform var(--motion-fast), border-color var(--motion-fast);
}

.account-stats__link :deep(.stat-card) {
  height: 100%;
  transition: border-color var(--motion-fast), background-color var(--motion-fast);
}

.account-stats__static :deep(.stat-card) {
  height: 100%;
}

.account-bento {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 1fr);
  gap: 18px;
  align-items: stretch;
}

.account-bento__side {
  display: flex;
  flex-direction: column;
  gap: 18px;
  min-width: 0;
}

.bento-card {
  display: flex;
  flex-direction: column;
  gap: 18px;
  padding: 22px;
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  min-width: 0;
}

.bento-card__head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}

.bento-card__subtitle {
  margin: 4px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.bento-card__more {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: var(--touch-secondary);
  padding: 0 4px;
  color: var(--accent-soft);
  font-size: 13px;
  font-weight: 500;
  white-space: nowrap;
  border-radius: var(--radius-sm);
  transition: color var(--motion-fast);
}

.mini-poster-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
}

.mini-poster {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  border-radius: var(--radius-md);
}

.mini-poster__media {
  position: relative;
  overflow: hidden;
  border-radius: var(--radius-md);
  border: 1px solid var(--line);
  transition: border-color var(--motion-fast), transform var(--motion-fast);
}

.mini-poster__badge {
  position: absolute;
  left: 8px;
  bottom: 8px;
  display: inline-flex;
  align-items: center;
  padding: 3px 7px;
  border-radius: var(--radius-xs);
  background: rgba(18, 17, 16, 0.88);
  border: 1px solid rgba(255, 247, 237, 0.16);
  backdrop-filter: blur(6px);
}

.mini-poster__badge.is-status {
  color: var(--pearl);
  font-size: 11px;
  font-weight: 600;
}

.mini-poster__title {
  color: var(--pearl);
  font-size: 13px;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.mini-poster__year {
  color: var(--muted);
  font-size: 12px;
  line-height: 1;
}

.bento-empty {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
  padding: 20px;
  border: 1px dashed var(--line);
  border-radius: var(--radius-md);
  background: rgba(18, 17, 16, 0.35);
}

.bento-empty__icon {
  color: var(--accent-soft);
}

.bento-empty__text,
.bento-card__empty-line {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.55;
}

.bento-card__empty-block {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.activity-list {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.activity-item__link {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  min-height: var(--touch-primary);
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: var(--radius-md);
  background: var(--surface-raised);
  transition: border-color var(--motion-fast), background-color var(--motion-fast);
}

.activity-item__meta {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.activity-item__title {
  color: var(--pearl);
  font-size: 13px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.activity-item__date {
  color: var(--muted);
  font-size: 12px;
}

.activity-item__arrow {
  color: var(--muted);
  flex-shrink: 0;
}

@media (hover: hover) and (pointer: fine) {
  .account-stats__link:hover :deep(.stat-card),
  .activity-item__link:hover,
  .mini-poster:hover .mini-poster__media {
    border-color: var(--accent-soft);
  }

  .account-stats__link:hover {
    transform: translateY(-2px);
  }

  .mini-poster:hover .mini-poster__media {
    transform: translateY(-2px);
  }

  .bento-card__more:hover {
    color: var(--pearl);
  }

  .color-picker__swatch:hover:not(:disabled) {
    transform: scale(1.06);
  }
}

@media (max-width: 1099px) {
  .account-stats {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@media (max-width: 980px) {
  .account-bento {
    grid-template-columns: 1fr;
  }

  .profile-edit__grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .account-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .account-stats__static {
    grid-column: 1 / -1;
  }

  .profile-hero,
  .bento-card {
    padding: 18px;
  }

  .profile-hero__main {
    align-items: flex-start;
  }

  .profile-hero__actions {
    width: 100%;
  }

  .profile-hero__actions :deep(.app-button) {
    width: 100%;
  }

  .mini-poster-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .profile-edit__actions :deep(.app-button) {
    width: 100%;
  }
}

@media (prefers-reduced-motion: reduce) {
  .account-stats__link,
  .account-stats__link :deep(.stat-card),
  .activity-item__link,
  .mini-poster__media,
  .bento-card__more,
  .color-picker__swatch {
    transition: none;
  }
}
</style>
