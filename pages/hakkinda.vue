<script setup lang="ts">
import AppButton from '~/components/atoms/AppButton.vue'
import AppDivider from '~/components/atoms/AppDivider.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'

definePageMeta({
  layout: 'info',
})

useSeoMeta({
  title: 'Hakkında - filmkutusu',
  description:
    'filmkutusu nedir? Film keşfetme, puanlama, yorum yazma, izleme günlüğü ve özel listeler için Türkçe sinema günlüğü platformu hakkında bilgi alın.',
  ogTitle: 'Hakkında - filmkutusu',
  ogDescription:
    'Film keşfetme, puanlama, yorum yazma, izleme günlüğü ve özel listeler sunan Türkçe sinema platformu filmkutusu.',
  ogType: 'website',
})

interface FeatureItem {
  title: string
  description: string
}

const features: FeatureItem[] = [
  {
    title: 'Küratörlü keşif ve filtreleme',
    description:
      'Tür, stüdyo, yıl ve editoryal seçkilere göre yüzlerce filmi kolayca filtreleyip sıralayarak yeni yapımlar keşfedebilirsiniz.',
  },
  {
    title: 'Yarım yıldız puanlama',
    description:
      'İzlediğiniz filmlere 0,5 ile 5 arasında puan verebilir, zaman içindeki beğeni çizginizi profilinizden takip edebilirsiniz.',
  },
  {
    title: 'Spoiler korumalı yorumlar',
    description:
      'Düşüncelerinizi paylaşırken önemli sürprizleri spoiler işaretiyle gizleyebilir, diğer izleyicilerin deneyimini koruyabilirsiniz.',
  },
  {
    title: 'İzleme listesi, günlük ve özel listeler',
    description:
      'Daha sonra izleyeceğiniz filmleri biriktirin, izlediklerinizi tarih ve notlarla günlüğe ekleyin ve tematik listeler oluşturun.',
  },
]
</script>

<template>
  <article class="info-page">
    <header class="info-page__header">
      <AppHeading :level="1" visual-size="xl" eyebrow="Hakkında">
        Sinemayı düzenli takip etmenin sade yolu
      </AppHeading>
      <p class="info-page__lead">
        filmkutusu; film keşfetmeyi, izlediğiniz yapımları kaydetmeyi ve düşüncelerinizi
        başka sinemaseverlerle paylaşmayı sade bir Türkçe arayüzde bir araya getirir.
      </p>
    </header>

    <section class="info-section" aria-labelledby="about-story-title">
      <AppHeading id="about-story-title" :level="2" visual-size="md">
        Neden filmkutusu?
      </AppHeading>
      <p class="info-section__text">
        İzlemek istediğiniz filmleri farklı not uygulamalarında tutmak ya da geçen yıl
        izlediğiniz bir film hakkında ne düşündüğünüzü hatırlamaya çalışmak zor olabilir.
        filmkutusu, tüm bu akışı tek bir kişisel sinema günlüğünde toplar: hızlıca
        ararsınız, izledikçe işaretlersiniz, yarım yıldız adımlarla puanlarsınız ve
        isterseniz başkalarıyla paylaşırsınız.
      </p>
    </section>

    <section class="info-section" aria-labelledby="about-features-title">
      <AppHeading id="about-features-title" :level="2" visual-size="md">
        Temel özellikler
      </AppHeading>
      <ul class="feature-grid">
        <li
          v-for="(feature, index) in features"
          :key="feature.title"
          class="feature-card"
        >
          <span class="feature-card__index" aria-hidden="true">
            {{ String(index + 1).padStart(2, '0') }}
          </span>
          <h3 class="feature-card__title">{{ feature.title }}</h3>
          <p class="feature-card__description">{{ feature.description }}</p>
        </li>
      </ul>
    </section>

    <section class="info-section" aria-labelledby="about-arch-title">
      <AppHeading id="about-arch-title" :level="2" visual-size="md">
        Nasıl çalışır?
      </AppHeading>
      <p class="info-section__text">
        Katalog verileri yerel bir JSON API üzerinden hızlıca sunulur; çalışan uygulama
        hiçbir dış API anahtarına bağımlı olmadan çalışır. Kişisel hesaplar, puanlar,
        yorumlar, izleme listesi, günlük kayıtları ve özel listeler ise Firebase
        Authentication ve Cloud Firestore altyapısında kullanıcıya özel güvenlik
        kurallarıyla saklanır.
      </p>
    </section>

    <AppDivider />

    <section class="tmdb-attribution" aria-labelledby="tmdb-title">
      <div class="tmdb-attribution__logo-wrap">
        <img
          src="/tmdb-logo.svg"
          alt="TMDB logosu"
          class="tmdb-attribution__logo"
          width="180"
          height="23"
        >
      </div>
      <div class="tmdb-attribution__body">
        <AppHeading id="tmdb-title" :level="2" visual-size="sm">
          Veri kaynağı ve TMDB bildirimi
        </AppHeading>
        <p class="tmdb-attribution__text">
          Bu ürün TMDB API kullanır ancak TMDB tarafından onaylanmamış veya sertifikalandırılmamıştır.
        </p>
        <p class="info-section__muted">
          Film afişleri, özetler, yönetmen ve oyuncu bilgileri geliştirme sürecinde TMDB
          kataloğundan alınan yerel bir anlık görüntü ile sunulmaktadır.
        </p>
      </div>
    </section>

    <section class="info-cta" aria-label="Hızlı bağlantılar">
      <AppButton to="/filmler" variant="primary">Filmlere göz at</AppButton>
      <AppButton to="/iletisim" variant="secondary">İletişime geç</AppButton>
    </section>
  </article>
</template>

<style scoped>
.info-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.info-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.info-page__lead {
  margin: 0;
  color: var(--text-soft);
  font-size: 16px;
  line-height: 1.7;
}

.info-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.info-section__text {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.75;
}

.info-section__muted {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

.feature-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: var(--space-4);
  margin: var(--space-2) 0 0;
  padding: 0;
  list-style: none;
}

.feature-card {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  padding: var(--space-5);
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.feature-card__index {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: fit-content;
  padding: 2px 8px;
  border-radius: var(--radius-xs);
  border: 1px solid rgba(var(--accent-rgb), 0.28);
  background: rgba(var(--accent-rgb), 0.12);
  color: var(--accent-soft);
  font-family: var(--font-heading);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.06em;
  font-variant-numeric: tabular-nums;
}

.feature-card__title {
  margin: 0;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.35;
}

.feature-card__description {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.65;
}

.tmdb-attribution {
  display: flex;
  align-items: center;
  gap: var(--space-6);
  padding: var(--space-6);
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
}

.tmdb-attribution__logo-wrap {
  flex-shrink: 0;
}

.tmdb-attribution__logo {
  display: block;
  width: 168px;
  height: auto;
}

.tmdb-attribution__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  min-width: 0;
}

.tmdb-attribution__text {
  margin: 0;
  color: var(--pearl);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.6;
}

.info-cta {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding-bottom: var(--space-6);
}

@media (max-width: 680px) {
  .feature-grid {
    grid-template-columns: 1fr;
  }

  .tmdb-attribution {
    flex-direction: column;
    align-items: flex-start;
    gap: var(--space-4);
  }
}
</style>
