<script setup lang="ts">
import { computed } from 'vue'
import AppBadge from '~/components/atoms/AppBadge.vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import AppPosterImage from '~/components/atoms/AppPosterImage.vue'
import AppRatingValue from '~/components/atoms/AppRatingValue.vue'
import type { DiaryEntry } from '~/types'

const props = defineProps<{
  entry: DiaryEntry
}>()

const emit = defineEmits<{
  edit: [entry: DiaryEntry]
  delete: [entry: DiaryEntry]
}>()

const dateFormatter = new Intl.DateTimeFormat('tr-TR', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
})

const formattedDate = computed(() => {
  const parsed = new Date(props.entry.watchedDate)
  if (Number.isNaN(parsed.getTime())) return props.entry.watchedDate
  return dateFormatter.format(parsed)
})
</script>

<template>
  <article class="diary-row">
    <div class="diary-row__date">
      <AppIcon name="calendar" :size="15" />
      <time :datetime="entry.watchedDate">{{ formattedDate }}</time>
    </div>

    <NuxtLink :to="`/filmler/${entry.filmId}`" class="diary-row__film">
      <div class="diary-row__poster">
        <AppPosterImage
          :src="entry.filmPosterUrl"
          :title="entry.filmTitle"
          :year="entry.filmYear"
          :show-fallback-year="false"
        />
      </div>
      <div class="diary-row__info">
        <span class="diary-row__title">{{ entry.filmTitle }}</span>
        <span class="diary-row__year">{{ entry.filmYear }}</span>
        <p v-if="entry.note" class="diary-row__note">{{ entry.note }}</p>
      </div>
    </NuxtLink>

    <div class="diary-row__meta">
      <AppRatingValue :value="entry.rating" size="sm" />

      <div class="diary-row__badges">
        <AppBadge v-if="entry.rewatch" tone="info" size="sm">
          Yeniden izleme
        </AppBadge>
        <AppBadge v-if="entry.liked" tone="accent" size="sm">
          <AppIcon name="heart-filled" :size="12" />
          <span>Beğenildi</span>
        </AppBadge>
      </div>
    </div>

    <div class="diary-row__actions">
      <AppButton
        variant="ghost"
        size="compact"
        :aria-label="`${entry.filmTitle} kaydını düzenle`"
        @click="emit('edit', entry)"
      >
        <AppIcon name="edit" :size="16" />
        <span class="sr-only">Düzenle</span>
      </AppButton>
      <AppButton
        variant="ghost"
        size="compact"
        class="diary-row__delete-btn"
        :aria-label="`${entry.filmTitle} kaydını sil`"
        @click="emit('delete', entry)"
      >
        <AppIcon name="trash" :size="16" />
        <span class="sr-only">Sil</span>
      </AppButton>
    </div>
  </article>
</template>

<style scoped>
.diary-row {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr) auto auto;
  align-items: center;
  gap: 16px;
  padding: 14px 16px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  min-width: 0;
  transition:
    transform var(--motion-editorial),
    border-color var(--motion-fast),
    box-shadow var(--motion-editorial);
}

@media (hover: hover) and (pointer: fine) {
  .diary-row:hover {
    transform: translateY(-1px);
    border-color: var(--line-hover);
    box-shadow: var(--shadow-float);
  }
}

.diary-row__date {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  color: var(--muted);
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.diary-row__film {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
  text-decoration: none;
  color: inherit;
  border-radius: var(--radius-sm);
}

.diary-row__film:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.diary-row__poster {
  width: 44px;
  flex-shrink: 0;
}

.diary-row__info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  min-width: 0;
}

.diary-row__title {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.3;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.diary-row__film:hover .diary-row__title {
  color: var(--accent-soft);
}

.diary-row__year {
  color: var(--muted);
  font-size: 12px;
  font-variant-numeric: tabular-nums;
}

.diary-row__note {
  margin: 4px 0 0;
  color: var(--text-soft);
  font-size: 12px;
  line-height: 1.4;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.diary-row__meta {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 6px;
}

.diary-row__badges {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 6px;
}

.diary-row__badges:empty {
  display: none;
}

.diary-row__actions {
  display: inline-flex;
  align-items: center;
  gap: 8px;
}

.diary-row__delete-btn {
  color: var(--muted);
}

.diary-row__delete-btn:hover,
.diary-row__delete-btn:focus-visible {
  background: var(--danger-bg);
  border-color: var(--danger-border);
  color: var(--danger-text);
}

@media (prefers-reduced-motion: reduce) {
  .diary-row {
    transition: none;
  }

  .diary-row:hover {
    transform: none;
  }
}

@media (max-width: 760px) {
  .diary-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 12px;
  }

  .diary-row__date {
    grid-column: 1 / 2;
  }

  .diary-row__actions {
    grid-column: 2 / 3;
    justify-self: end;
  }

  .diary-row__film {
    grid-column: 1 / -1;
  }

  .diary-row__meta {
    grid-column: 1 / -1;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
