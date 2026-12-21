<script setup lang="ts">
import { computed } from 'vue'
import { useAuthStore } from '~/stores/auth'

const authStore = useAuthStore()
const currentYear = computed(() => new Date().getFullYear())
</script>

<template>
  <footer class="site-footer">
    <div class="shell site-footer__inner">
      <div class="site-footer__brand-col">
        <NuxtLink to="/" class="site-footer__brand" aria-label="filmkutusu ana sayfa">
          filmkutusu<span class="site-footer__dot">.</span>
        </NuxtLink>
        <p class="site-footer__tagline">
          İzlediğin filmleri biriktir, notlarını düzenle ve kendi sinema arşivini oluştur.
        </p>
        <NuxtLink
          v-if="!authStore.isAuthenticated"
          to="/kayit"
          class="site-footer__link site-footer__link--accent"
        >
          Aramıza katıl
        </NuxtLink>
      </div>

      <nav class="site-footer__nav" aria-label="Alt gezinme">
        <div class="site-footer__col">
          <h2 class="site-footer__heading">Keşfet</h2>
          <NuxtLink to="/filmler" class="site-footer__link">Filmler</NuxtLink>
          <NuxtLink to="/yorumlar" class="site-footer__link">Yorumlar</NuxtLink>
          <NuxtLink to="/arama" class="site-footer__link">Arama</NuxtLink>
          <NuxtLink to="/hakkinda" class="site-footer__link">Hakkında</NuxtLink>
        </div>

        <div class="site-footer__col">
          <h2 class="site-footer__heading">Bilgi &amp; Yasal</h2>
          <NuxtLink to="/sss" class="site-footer__link">Sık sorulan sorular</NuxtLink>
          <NuxtLink to="/iletisim" class="site-footer__link">İletişim</NuxtLink>
          <NuxtLink to="/gizlilik" class="site-footer__link">Gizlilik</NuxtLink>
          <NuxtLink to="/kullanim-kosullari" class="site-footer__link">Kullanım koşulları</NuxtLink>
        </div>
      </nav>

      <div class="site-footer__meta">
        <p class="site-footer__copy">© {{ currentYear }} filmkutusu</p>
        <p class="site-footer__credit">
          Katalog verileri yerel arşivden sunulur; film meta verisi kaynağı TMDB'dir.
        </p>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  margin-top: 0;
  border-top: 1px solid var(--line-subtle);
  background: var(--surface-footer);
}

.site-footer__inner {
  display: grid;
  grid-template-columns: minmax(0, 1.2fr) minmax(0, 1.4fr) minmax(0, 1fr);
  gap: 32px;
  align-items: start;
  padding-block: 48px 52px;
}

.site-footer__brand-col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.site-footer__brand {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  width: fit-content;
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.03em;
  border-radius: var(--radius-xs);
}

.site-footer__dot {
  color: var(--accent);
}

.site-footer__tagline {
  max-width: 280px;
  margin: 0;
  color: var(--muted);
  font-size: 13px;
  line-height: 1.6;
}

.site-footer__nav {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 24px 32px;
}

.site-footer__col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 2px;
}

.site-footer__heading {
  margin: 0 0 8px;
  color: var(--muted);
  font-family: var(--font-body);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.site-footer__link {
  display: inline-flex;
  align-items: center;
  min-height: var(--touch-secondary);
  padding: 6px 2px;
  color: var(--text-soft);
  font-size: 13px;
  border-radius: var(--radius-xs);
  transition: color var(--motion-fast);
}

.site-footer__link--accent {
  width: fit-content;
  color: var(--accent-soft);
  font-weight: 500;
}

.site-footer__meta {
  display: flex;
  flex-direction: column;
  gap: 8px;
  align-items: flex-end;
  text-align: right;
}

.site-footer__copy {
  margin: 0;
  color: var(--pearl);
  font-size: 13px;
  font-weight: 500;
}

.site-footer__credit {
  max-width: 260px;
  margin: 0;
  color: var(--muted);
  font-size: 12px;
  line-height: 1.5;
}

@media (hover: hover) and (pointer: fine) {
  .site-footer__link:hover {
    color: var(--accent-soft);
  }
}

@media (max-width: 900px) {
  .site-footer__inner {
    grid-template-columns: 1fr;
    gap: 24px;
    padding-block: 36px;
  }

  .site-footer__meta {
    align-items: flex-start;
    text-align: left;
  }
}

@media (prefers-reduced-motion: reduce) {
  .site-footer__link {
    transition: none;
  }
}
</style>
