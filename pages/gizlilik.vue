<script setup lang="ts">
import AppButton from '~/components/atoms/AppButton.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'

definePageMeta({
  layout: 'info',
})

useSeoMeta({
  title: 'Gizlilik Politikası - filmkutusu',
  description:
    'filmkutusu gizlilik esasları: toplanan veriler, Firebase Authentication ve Cloud Firestore saklama kuralları, yerel katalog mimarisi ve kullanıcı hakları.',
  ogTitle: 'Gizlilik Politikası - filmkutusu',
  ogDescription:
    'filmkutusu platformunda kişisel verilerin nasıl işlendiğini, saklandığını ve korunduğunu inceleyin.',
  ogType: 'website',
})
</script>

<template>
  <article class="legal-page">
    <header class="legal-page__header">
      <p class="legal-page__eyebrow">Yasal bilgilendirme</p>
      <AppHeading :level="1" visual-size="xl">Gizlilik politikası</AppHeading>
      <p class="legal-page__meta">Son güncelleme: Aralık 2026</p>
      <p class="legal-page__lead">
        filmkutusu, kullanıcı gizliliğini temel ilke olarak benimser. Bu sayfa hangi
        verilerin ne amaçla işlendiğini, nerede saklandığını ve haklarınızı açıklar.
      </p>
    </header>

    <section class="legal-section" aria-labelledby="privacy-collected">
      <AppHeading id="privacy-collected" :level="2" visual-size="md">
        1. Hangi verileri saklıyoruz?
      </AppHeading>
      <p class="legal-section__text">
        Kataloğu oturum açmadan incelediğinizde sizden herhangi bir kişisel bilgi
        toplanmaz. Hesap oluşturduğunuzda veya kişisel özellikleri kullandığınızda ise
        yalnızca hizmetin çalışması için gerekli şu veriler işlenir:
      </p>
      <ul class="legal-list">
        <li>
          <strong>Hesap bilgileri:</strong> E-posta adresi, görünen ad, kullanıcı adı ve
          isteğe bağlı profil biyografisi.
        </li>
        <li>
          <strong>Film etkileşimleri:</strong> İzleme listesi tercihleri, izlenen film
          işaretleri, verilen puanlar (0,5 ile 5 arası) ve yeniden izleme bilgileri.
        </li>
        <li>
          <strong>Yorumlar ve günlük:</strong> Yazdığınız film yorumları, spoiler
          tercihleriniz ve izleme günlüğü notlarınız.
        </li>
        <li>
          <strong>Özel listeler:</strong> Oluşturduğunuz listelerin başlığı, açıklaması
          ve içerdiği film kimlikleri.
        </li>
      </ul>
    </section>

    <section class="legal-section" aria-labelledby="privacy-firebase">
      <AppHeading id="privacy-firebase" :level="2" visual-size="md">
        2. Firebase Authentication ve Cloud Firestore saklama esasları
      </AppHeading>
      <p class="legal-section__text">
        Kimlik doğrulama işlemleri Firebase Authentication aracılığıyla yürütülür;
        parolanız açık metin olarak saklanmaz. Kişisel profil, film etkileşimleri,
        yorumlar, günlük kayıtları ve listeler Cloud Firestore veritabanında tutulur.
      </p>
      <p class="legal-section__text">
        Firestore güvenlik kuralları ile her kullanıcının yalnızca kendi özel verisini
        ekleyebilmesi, güncelleyebilmesi ve silebilmesi sağlanır. Herkese açık yorumlar
        ve genel listeler yalnızca ilgili içeriği paylaşmayı seçtiğinizde diğer
        ziyaretçilere görünür.
      </p>
    </section>

    <section class="legal-section" aria-labelledby="privacy-catalog">
      <AppHeading id="privacy-catalog" :level="2" visual-size="md">
        3. Yerel katalog mimarisi
      </AppHeading>
      <p class="legal-section__text">
        Film afişleri, türler, stüdyolar, özetler ve seçkiler yalnızca herkese açık
        katalog verisi olarak yerel bir Express JSON API üzerinden sunulur. Çalışan
        uygulama bu katalog verilerini sunarken hiçbir üçüncü taraf API anahtarına veya
        harici izleme aracına bağımlı değildir.
      </p>
    </section>

    <section class="legal-section" aria-labelledby="privacy-rights">
      <AppHeading id="privacy-rights" :level="2" visual-size="md">
        4. Kullanıcı hakları
      </AppHeading>
      <p class="legal-section__text">
        Hesabınız ve içerikleriniz üzerinde tam kontrole sahipsiniz:
      </p>
      <ul class="legal-list">
        <li>Profil bilgilerinizi istediğiniz zaman güncelleyebilirsiniz.</li>
        <li>Yazdığınız yorumları, günlük kayıtlarını ve özel listeleri düzenleyebilir veya silebilirsiniz.</li>
        <li>İzleme listenizdeki filmleri tek tıkla çıkarabilirsiniz.</li>
        <li>
          Veri gizliliği ile ilgili sorularınız veya talepleriniz için iletişim sayfası
          üzerinden bize ulaşabilirsiniz.
        </li>
      </ul>
    </section>

    <section class="legal-section" aria-labelledby="privacy-security">
      <AppHeading id="privacy-security" :level="2" visual-size="md">
        5. İçerik güvenliği
      </AppHeading>
      <p class="legal-section__text">
        Kullanıcılar tarafından girilen tüm metinler (yorumlar, profil biyografisi,
        liste adları ve günlük notları) zararlı kod çalıştırılmasını önlemek amacıyla
        her zaman güvenli düz metin olarak işlenir.
      </p>
    </section>

    <div class="legal-actions">
      <AppButton to="/kullanim-kosullari" variant="secondary">Kullanım koşulları</AppButton>
      <AppButton to="/iletisim" variant="primary">İletişime geç</AppButton>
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

.legal-page__eyebrow {
  margin: 0;
  color: var(--accent-soft);
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.06em;
  text-transform: uppercase;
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
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.legal-section__text {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.75;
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
</style>
