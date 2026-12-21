<script setup lang="ts">
import { computed, ref } from 'vue'
import AppAvatar from '~/components/atoms/AppAvatar.vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import type { Review } from '~/types'

const props = withDefaults(
  defineProps<{
    review: Review
    compact?: boolean
    showFilm?: boolean
    canEdit?: boolean
  }>(),
  {
    compact: false,
    showFilm: true,
    canEdit: false,
  },
)

const emit = defineEmits<{
  edit: [review: Review]
  delete: [review: Review]
}>()

const spoilerRevealed = ref(false)
const isBodyHidden = computed(() => props.review.hasSpoiler && !spoilerRevealed.value)

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
})

const formattedDate = computed(() => {
  const source = props.review.watchedAt || props.review.createdAt
  const parsed = new Date(source)
  if (Number.isNaN(parsed.getTime())) return source
  return dateFormatter.format(parsed)
})

function toggleSpoiler(): void {
  spoilerRevealed.value = !spoilerRevealed.value
}
</script>

<template>
  <article class="review-card" :class="{ 'is-compact': compact }">
    <header class="review-card__header">
      <div class="review-card__author">
        <AppAvatar
          :name="review.authorUsername"
          :color="review.authorAvatarColor"
          :size="compact ? 'sm' : 'md'"
        />
        <div class="review-card__author-info">
          <span class="review-card__author-name">@{{ review.authorUsername }}</span>
          <span class="review-card__meta">
            <time :datetime="review.watchedAt || review.createdAt">{{ formattedDate }}</time>
          </span>
        </div>
      </div>

      <AppRatingValue v-if="review.rating !== null" :value="review.rating" size="sm" />
    </header>

    <div v-if="showFilm" class="review-card__film">
      <NuxtLink :to="`/filmler/${review.filmId}`" class="review-card__film-link">
        <span class="review-card__film-title">{{ review.filmTitle }}</span>
        <span class="review-card__film-year">({{ review.filmYear }})</span>
      </NuxtLink>
    </div>

    <div class="review-card__badges">
      <AppBadge v-if="review.hasSpoiler" tone="warning" size="sm">
        <AppIcon name="warning" :size="12" />
        <span>Spoiler</span>
      </AppBadge>
    </div>

    <h3 v-if="review.title" class="review-card__title">{{ review.title }}</h3>

    <div v-if="isBodyHidden" class="review-card__spoiler-box">
      <p class="review-card__spoiler-note">
        Bu yorum film hakkında spoiler içerebilir.
      </p>
      <AppButton
        variant="secondary"
        size="compact"
        :aria-expanded="spoilerRevealed ? 'true' : 'false'"
        @click="toggleSpoiler"
      >
        <AppIcon name="eye" :size="16" />
        <span>Spoileri göster</span>
      </AppButton>
    </div>

    <div v-else class="review-card__body-wrap">
      <p class="review-card__body" :class="{ 'is-clamped': compact }">
        {{ review.body }}
      </p>
      <AppButton
        v-if="review.hasSpoiler"
        variant="ghost"
        size="compact"
        :aria-expanded="spoilerRevealed ? 'true' : 'false'"
        @click="toggleSpoiler"
      >
        <AppIcon name="eye-off" :size="16" />
        <span>Spoileri gizle</span>
      </AppButton>
    </div>

    <footer v-if="canEdit || review.likesCount > 0" class="review-card__footer">
      <span v-if="review.likesCount > 0" class="review-card__likes">
        <AppIcon name="heart" :size="14" />
        <span>{{ review.likesCount }}</span>
      </span>

      <div v-if="canEdit" class="review-card__actions">
        <AppButton
          variant="ghost"
          size="compact"
          :aria-label="`${review.filmTitle} yorumunu düzenle`"
          @click="emit('edit', review)"
        >
          <AppIcon name="edit" :size="16" />
          <span>Düzenle</span>
        </AppButton>
        <AppButton
          variant="danger"
          size="compact"
          :aria-label="`${review.filmTitle} yorumunu sil`"
          @click="emit('delete', review)"
        >
          <AppIcon name="trash" :size="16" />
          <span>Sil</span>
        </AppButton>
      </div>
    </footer>
  </article>
</template>

<style scoped>
.review-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 20px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  min-width: 0;
  transition: border-color var(--motion-fast), box-shadow var(--motion-editorial);
}

@media (hover: hover) and (pointer: fine) {
  .review-card:hover {
    border-color: var(--line-hover);
  }
}

.review-card.is-compact {
  padding: 16px;
  gap: 10px;
}

.review-card__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}

.review-card__author {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
}

.review-card__author-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.review-card__author-name {
  color: var(--pearl);
  font-size: 14px;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.review-card__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.3;
}

.review-card__film {
  min-width: 0;
}

.review-card__film-link {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px;
  color: var(--accent-soft);
  font-family: var(--font-heading);
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  border-radius: var(--radius-xs);
}

.review-card__film-link:hover {
  color: var(--accent);
}

.review-card__film-link:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.review-card__film-year {
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 400;
}

.review-card__badges {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.review-card__badges:empty {
  display: none;
}

.review-card__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 600;
  line-height: 1.3;
}

.review-card__spoiler-box {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
  padding: 16px;
  border: 1px solid rgba(154, 123, 68, 0.45);
  border-radius: var(--radius-md);
  background:
    radial-gradient(circle at 0% 0%, rgba(255, 210, 122, 0.1), transparent 65%),
    rgba(28, 25, 23, 0.72);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  box-shadow: inset 0 1px 0 rgba(255, 247, 237, 0.06);
}

.review-card__spoiler-note {
  margin: 0;
  color: var(--warning-text);
  font-size: 13px;
  line-height: 1.5;
}

.review-card__body-wrap {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 8px;
}

.review-card__body {
  margin: 0;
  color: var(--text-soft);
  font-size: 14px;
  line-height: 1.65;
  white-space: pre-line;
  overflow-wrap: anywhere;
}

.review-card__body.is-clamped {
  font-size: 13px;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.review-card__footer {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.review-card__likes {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.review-card__actions {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-left: auto;
}

@media (prefers-reduced-motion: reduce) {
  .review-card {
    transition: none;
  }
}
</style>
