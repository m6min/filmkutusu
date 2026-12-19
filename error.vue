<script setup lang="ts">
import { computed } from 'vue'
import type { NuxtError } from '#app'
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'

const props = defineProps<{
  error: NuxtError
}>()

const statusCode = computed<number>(() => props.error.statusCode ?? 500)
const isNotFound = computed<boolean>(() => statusCode.value === 404)

const pageTitle = computed<string>(() =>
  isNotFound.value ? 'Sayfa bulunamadı' : 'Beklenmeyen bir hata oluştu',
)

const pageDescription = computed<string>(() =>
  isNotFound.value
    ? 'Aradığınız sayfa taşınmış, silinmiş ya da bağlantı hatalı yazılmış olabilir.'
    : 'İsteğiniz işlenirken geçici bir sorunla karşılaşıldı. Lütfen yeniden deneyin veya ana sayfaya dönün.',
)

useHead(() => ({
  title: `${statusCode.value} - ${pageTitle.value} | filmkutusu`,
  meta: [
    {
      name: 'description',
      content: pageDescription.value,
    },
    {
      name: 'robots',
      content: 'noindex',
    },
  ],
}))

function goHome(): void {
  clearError({ redirect: '/' })
}

function goFilms(): void {
  clearError({ redirect: '/filmler' })
}
</script>

<template>
  <div class="error-page">
    <div class="error-page__accent-line" aria-hidden="true" />

    <main class="error-page__main">
      <div class="error-page__card">
        <p class="error-page__brand">filmkutusu</p>
        <p class="error-page__code" aria-label="Hata kodu">{{ statusCode }}</p>

        <AppHeading :level="1" visual-size="xl">
          {{ pageTitle }}
        </AppHeading>

        <p class="error-page__description">
          {{ pageDescription }}
        </p>

        <div class="error-page__actions">
          <AppButton variant="primary" @click="goHome">
            Ana sayfaya dön
          </AppButton>
          <AppButton variant="secondary" @click="goFilms">
            Filmlere göz at
          </AppButton>
        </div>
      </div>
    </main>
  </div>
</template>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--ink);
  color: var(--pearl);
}

.error-page__accent-line {
  height: 3px;
  width: 100%;
  background: var(--accent);
}

.error-page__main {
  flex: 1 0 auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: var(--space-8) var(--space-5);
}

.error-page__card {
  width: min(560px, 100%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-4);
  padding: var(--space-10) var(--space-8);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
  text-align: center;
}

.error-page__brand {
  margin: 0;
  color: var(--accent-soft);
  font-family: var(--font-heading);
  font-size: 16px;
  font-weight: 700;
  letter-spacing: 0.02em;
}

.error-page__code {
  margin: 0;
  color: var(--accent);
  font-family: var(--font-heading);
  font-size: clamp(56px, 12vw, 96px);
  font-weight: 700;
  line-height: 1;
}

.error-page__description {
  margin: 0;
  max-width: 44ch;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.7;
}

.error-page__actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: var(--space-3);
  padding-top: var(--space-3);
}

@media (max-width: 520px) {
  .error-page__card {
    padding: var(--space-8) var(--space-5);
  }
}
</style>
