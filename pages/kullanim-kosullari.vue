<script setup lang="ts">
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'

definePageMeta({
  layout: 'info',
})

useSeoMeta({
  title: 'Kullanım Koşulları - filmkutusu',
  description:
    'filmkutusu kullanım koşulları: topluluk kuralları, spoiler işaretleme kuralı, hesap sorumluluğu ve TMDB telif bildirimi.',
  ogTitle: 'Kullanım Koşulları - filmkutusu',
  ogDescription:
    'filmkutusu topluluk kuralları, spoiler gizleme politikası, hesap güvenliği ve telif bilgileri.',
  ogType: 'website',
})
</script>

<template>
  <article class="legal-page">
    <header class="legal-page__header">
      <AppHeading :level="1" visual-size="xl" eyebrow="Yasal bilgilendirme">
        Kullanım koşulları
      </AppHeading>
      <p class="legal-page__meta">Son güncelleme: Aralık 2026</p>
      <p class="legal-page__lead">
        filmkutusu platformunu kullanarak aşağıda belirtilen topluluk kurallarını ve
        temel kullanım ilkelerini kabul etmiş olursunuz.
      </p>
    </header>

    <nav class="legal-toc" aria-label="İçindekiler">
      <span class="legal-toc__label">İçindekiler</span>
      <div class="legal-toc__links">
        <a href="#terms-community" class="legal-toc__pill">1. Topluluk</a>
        <a href="#terms-spoiler" class="legal-toc__pill">2. Spoiler</a>
        <a href="#terms-account" class="legal-toc__pill">3. Hesap</a>
        <a href="#terms-tmdb" class="legal-toc__pill">4. Telif ve TMDB</a>
        <a href="#terms-changes" class="legal-toc__pill">5. Değişiklikler</a>
      </div>
    </nav>

    <section class="legal-section" aria-labelledby="terms-community">
      <AppHeading id="terms-community" :level="2" visual-size="md">
        1. Topluluk kuralları
      </AppHeading>
      <p class="legal-section__text">
        filmkutusu herkes için saygılı ve keyifli bir sinema tartışma alanı olmayı
        hedefler. Yorumlarda, liste açıklamalarında ve profil bilgilerinde şu ilkelere
        uyulması beklenir:
      </p>
      <ul class="legal-list">
        <li>Diğer kullanıcılara karşı hakaret, nefret söylemi veya taciz içeren paylaşımlar yapmayın.</li>
        <li>Yasalara aykırı, yanıltıcı veya tekrarlayan istenmeyen (spam) içerik göndermeyin.</li>
        <li>Başkalarına ait kişisel bilgileri izinsiz paylaşmayın.</li>
        <li>Eleştirilerinizi kişilere değil, filmlere ve sinema diline odaklayın.</li>
      </ul>
    </section>

    <section class="legal-section" aria-labelledby="terms-spoiler">
      <AppHeading id="terms-spoiler" :level="2" visual-size="md">
        2. Spoiler işaretleme kuralı
      </AppHeading>
      <p class="legal-section__text">
        Filmin sonunu, önemli olay örgüsü dönüşlerini veya sürpriz detayları içeren
        yorumlarınızı paylaşırken yorum formundaki <strong>Spoiler içerir</strong>
        seçeneğini mutlaka işaretleyin. Bu sayede filmi henüz izlememiş kullanıcılar
        içeriği varsayılan olarak gizli görür ve yalnızca kendi tercihleriyle açıp okur.
      </p>
    </section>

    <section class="legal-section" aria-labelledby="terms-account">
      <AppHeading id="terms-account" :level="2" visual-size="md">
        3. Hesap sorumluluğu
      </AppHeading>
      <p class="legal-section__text">
        Hesap giriş bilgilerinizin gizliliğini korumak sizin sorumluluğunuzdadır.
        Güçlü ve benzersiz bir şifre kullanmanızı öneririz. Hesabınızla gerçekleştirilen
        işlemlerden siz sorumlu olursunuz; yetkisiz bir erişim şüphesi durumunda
        şifrenizi hemen sıfırlayıp bize bilgi verin.
      </p>
    </section>

    <section class="legal-section" aria-labelledby="terms-tmdb">
      <AppHeading id="terms-tmdb" :level="2" visual-size="md">
        4. Telif ve TMDB bildirimi
      </AppHeading>
      <p class="legal-section__text">
        Platformda yer alan film afişleri, görseller, özetler ve künye bilgileri ilgili
        hak sahiplerine aittir ve bilgilendirme amaçlı olarak sunulmaktadır.
      </p>
      <p class="legal-section__highlight">
        Bu ürün TMDB API kullanır ancak TMDB tarafından onaylanmamış veya sertifikalandırılmamıştır.
      </p>
    </section>

    <section class="legal-section" aria-labelledby="terms-changes">
      <AppHeading id="terms-changes" :level="2" visual-size="md">
        5. Koşullardaki değişiklikler
      </AppHeading>
      <p class="legal-section__text">
        Hizmetin gelişimine paralel olarak bu koşullar zamanla güncellenebilir. Güncel
        sürüm her zaman bu sayfada yayınlanır ve üst kısımdaki tarih bilgisi yenilenir.
      </p>
    </section>

    <div class="legal-actions">
      <AppButton to="/gizlilik" variant="secondary">Gizlilik politikası</AppButton>
      <AppButton to="/filmler" variant="primary">Filmlere göz at</AppButton>
    </div>
  </article>
</template>

<style scoped>
.legal-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.legal-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.legal-toc {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  padding: 12px 16px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.legal-toc__label {
  color: var(--muted);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.legal-toc__links {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.legal-toc__pill {
  display: inline-flex;
  align-items: center;
  min-height: 34px;
  padding: 4px 12px;
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-pill);
  background: var(--surface-raised);
  color: var(--text-soft);
  font-size: 12px;
  font-weight: 500;
  text-decoration: none;
  transition: border-color var(--motion-fast), color var(--motion-fast), background-color var(--motion-fast);
}

.legal-toc__pill:hover {
  border-color: rgba(var(--accent-rgb), 0.4);
  background: rgba(var(--accent-rgb), 0.14);
  color: var(--pearl);
}

.legal-toc__pill:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: 2px;
}

.legal-page__meta {
  margin: 0;
  color: var(--muted);
  font-size: 13px;
}

.legal-page__lead {
  margin: var(--space-1) 0 0;
  color: var(--text-soft);
  font-size: 16px;
  line-height: 1.7;
}

.legal-section {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
  padding: var(--space-6);
  border: 1px solid var(--line-subtle);
  border-radius: var(--radius-lg);
  background: var(--surface);
  box-shadow: var(--shadow-card);
  scroll-margin-top: calc(var(--header-height) + 20px);
}

.legal-section__text {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.75;
}

.legal-section__highlight {
  margin: 0;
  padding: 12px 16px;
  border: 1px solid var(--line-subtle);
  border-left: 3px solid var(--accent);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: var(--surface-raised);
  color: var(--pearl);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.65;
}

.legal-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
  margin: 0;
  padding-left: var(--space-5);
  color: var(--muted);
  font-size: 15px;
  line-height: 1.7;
}

.legal-list strong {
  color: var(--pearl);
  font-weight: 600;
}

.legal-actions {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-3);
  padding-bottom: var(--space-6);
}

@media (max-width: 640px) {
  .legal-section {
    padding: var(--space-5);
  }
}

@media (prefers-reduced-motion: reduce) {
  .legal-toc__pill {
    transition: none;
  }
}
</style>
