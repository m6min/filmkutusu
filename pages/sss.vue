<script setup lang="ts">
import { computed, ref } from 'vue'
import AppButton from '~/components/atoms/AppButton.vue'
import AppChip from '~/components/atoms/AppChip.vue'
import AppHeading from '~/components/atoms/AppHeading.vue'
import AppIcon from '~/components/atoms/AppIcon.vue'
import type { FaqItem } from '~/types'

definePageMeta({
  layout: 'info',
})

useSeoMeta({
  title: 'Sıkça Sorulan Sorular - filmkutusu',
  description:
    'filmkutusu hakkında merak edilen sorular: hesap oluşturma, puanlama, spoiler gizleme, izleme listesi, günlük ve veri gizliliği.',
  ogTitle: 'Sıkça Sorulan Sorular - filmkutusu',
  ogDescription:
    'filmkutusu kullanımı, hesap güvenliği, listeler ve film verileri hakkında sıkça sorulan soruların yanıtları.',
  ogType: 'website',
})

const FALLBACK_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'faq-fallback-1',
    category: 'Genel',
    question: 'filmkutusu nedir?',
    answer:
      'filmkutusu; film keşfetmeni, izlediğin filmleri kaydetmeni, 0,5 ile 5 arasında puanlamanı, yorum yazmanı ve özel film listeleri oluşturmanı sağlayan Türkçe sinema günlüğü ve katalog uygulamasıdır.',
  },
  {
    id: 'faq-fallback-2',
    category: 'Genel',
    question: 'filmkutusu ücretsiz mi?',
    answer:
      'Evet. Hesap oluşturma, film arama, puanlama, yorum yazma, izleme günlüğü tutma ve özel liste oluşturma gibi tüm özellikler tamamen ücretsizdir.',
  },
  {
    id: 'faq-fallback-3',
    category: 'Hesap',
    question: 'Hesap oluşturmadan filmlere göz atabilir miyim?',
    answer:
      'Elbette. Oturum açmadan tüm katalog, türler, stüdyolar, seçkiler, arama ve film detay sayfalarını özgürce inceleyebilirsin. Yalnızca puanlama, yorum yazma, izleme listesi ve günlük tutma gibi kişisel özellikler için hesap gerekir.',
  },
  {
    id: 'faq-fallback-4',
    category: 'Hesap',
    question: 'Şifremi unuttum, nasıl sıfırlayabilirim?',
    answer:
      'Giriş sayfasındaki Şifremi Unuttum bağlantısına tıklayıp kayıtlı e-posta adresini girebilirsin. Sana güvenli bir şifre sıfırlama bağlantısı gönderilir.',
  },
  {
    id: 'faq-fallback-5',
    category: 'Puanlama ve Yorum',
    question: 'Puanlama sistemi nasıl çalışıyor?',
    answer:
      'Filmleri 0,5 yıldızdan 5 yıldıza kadar yarım yıldız adımlarla puanlayabilirsin. Dilersen yalnızca puan verebilir ya da puanla birlikte yazılı yorum paylaşabilirsin.',
  },
  {
    id: 'faq-fallback-6',
    category: 'Puanlama ve Yorum',
    question: 'Spoiler içeren yorumları nasıl gizleyebilirim?',
    answer:
      'Yorum yazma formunda yer alan Spoiler içerir seçeneğini işaretlediğinde yorumun varsayılan olarak gizli gösterilir. Diğer kullanıcılar isterlerse tek tıkla içeriği açıp okuyabilir.',
  },
  {
    id: 'faq-fallback-7',
    category: 'Listeler ve Günlük',
    question: 'İzleme listesi ile izleme günlüğü arasındaki fark nedir?',
    answer:
      'İzleme listesi henüz izlemediğin ama daha sonra izlemek istediğin filmleri topladığın listedir. İzleme günlüğü ise izlediğin filmleri tarih, puan ve notlarınla birlikte kronolojik olarak kaydettiğin alandır.',
  },
  {
    id: 'faq-fallback-8',
    category: 'Listeler ve Günlük',
    question: 'Özel film listeleri oluşturabilir miyim?',
    answer:
      'Evet. Hesabım sayfasındaki Listelerim bölümünden tematik listeler oluşturabilir, başlık ve açıklama ekleyebilir, filmleri dilediğin gibi ekleyip çıkarabilirsin.',
  },
  {
    id: 'faq-fallback-9',
    category: 'Veri ve Gizlilik',
    question: 'Film verileri nereden geliyor?',
    answer:
      'Film afişleri, özetler, yönetmen ve oyuncu bilgileri TMDB (The Movie Database) kataloğundan alınan yerel bir anlık görüntü ile sunulur. Çalışan uygulama dış bir API anahtarına bağımlı olmadan çalışır.',
  },
  {
    id: 'faq-fallback-10',
    category: 'Veri ve Gizlilik',
    question: 'Kişisel verilerim güvende mi?',
    answer:
      'Kullanıcı hesapları ve kişisel kütüphane verileri Firebase Authentication ve Cloud Firestore üzerinde saklanır. Güvenlik kuralları sayesinde her kullanıcı yalnızca kendi verisini düzenleyebilir ve silebilir.',
  },
]

const ALL_CATEGORY = 'Tümü'

const { getFaqItems } = useFilms()

const { data: apiFaqItems } = await useAsyncData<FaqItem[]>(
  'faq-items',
  async () => {
    try {
      const items = await getFaqItems()
      return Array.isArray(items) && items.length > 0 ? items : FALLBACK_FAQ_ITEMS
    } catch {
      // Prerender sirasinda API kapaliysa statik uretim kirilmasin diye yerel yedek donulur.
      return FALLBACK_FAQ_ITEMS
    }
  },
  {
    default: () => FALLBACK_FAQ_ITEMS,
  },
)

const faqItems = computed<FaqItem[]>(() =>
  apiFaqItems.value && apiFaqItems.value.length > 0
    ? apiFaqItems.value
    : FALLBACK_FAQ_ITEMS,
)

const categories = computed<string[]>(() => {
  const unique = new Set<string>()
  for (const item of faqItems.value) {
    unique.add(item.category)
  }
  return [ALL_CATEGORY, ...unique]
})

const selectedCategory = ref<string>(ALL_CATEGORY)
const openIds = ref<Record<string, boolean>>({
  [faqItems.value[0]?.id ?? '']: true,
})

const filteredItems = computed<FaqItem[]>(() => {
  if (selectedCategory.value === ALL_CATEGORY) {
    return faqItems.value
  }
  return faqItems.value.filter((item) => item.category === selectedCategory.value)
})

function selectCategory(category: string): void {
  selectedCategory.value = category
}

function isOpen(id: string): boolean {
  return Boolean(openIds.value[id])
}

function toggleItem(id: string): void {
  openIds.value = {
    ...openIds.value,
    [id]: !openIds.value[id],
  }
}
</script>

<template>
  <article class="faq-page">
    <header class="faq-page__header">
      <AppHeading :level="1" visual-size="xl" eyebrow="Yardım merkezi">
        Sıkça sorulan sorular
      </AppHeading>
      <p class="faq-page__lead">
        Hesap, puanlama, spoiler gizleme, listeler ve veri gizliliği hakkında en sık
        sorulan soruların yanıtlarını burada bulabilirsiniz.
      </p>
    </header>

    <div class="faq-filters" role="group" aria-label="SSS kategori filtreleri">
      <AppChip
        v-for="category in categories"
        :key="category"
        :label="category"
        :active="selectedCategory === category"
        @click="selectCategory(category)"
      />
    </div>

    <div v-if="filteredItems.length > 0" class="faq-list">
      <section
        v-for="item in filteredItems"
        :key="item.id"
        class="faq-item"
        :class="{ 'is-open': isOpen(item.id) }"
      >
        <h2 class="faq-item__heading">
          <button
            :id="`faq-trigger-${item.id}`"
            type="button"
            class="faq-item__trigger"
            :aria-expanded="isOpen(item.id) ? 'true' : 'false'"
            :aria-controls="`faq-panel-${item.id}`"
            @click="toggleItem(item.id)"
          >
            <span class="faq-item__question-group">
              <span class="faq-item__category">{{ item.category }}</span>
              <span class="faq-item__question">{{ item.question }}</span>
            </span>
            <span class="faq-item__icon" :class="{ 'is-open': isOpen(item.id) }" aria-hidden="true">
              <AppIcon name="chevron-down" :size="20" />
            </span>
          </button>
        </h2>

        <div
          v-show="isOpen(item.id)"
          :id="`faq-panel-${item.id}`"
          role="region"
          :aria-labelledby="`faq-trigger-${item.id}`"
          class="faq-item__panel"
        >
          <p class="faq-item__answer">{{ item.answer }}</p>
        </div>
      </section>
    </div>

    <p v-else class="faq-empty">
      Bu kategoride görüntülenecek soru bulunamadı.
    </p>

    <section class="faq-cta" aria-label="Ek destek">
      <div class="faq-cta__text">
        <AppHeading :level="2" visual-size="sm">Aradığınız yanıtı bulamadınız mı?</AppHeading>
        <p class="faq-cta__description">
          İletişim formundan bize doğrudan yazabilirsiniz.
        </p>
      </div>
      <AppButton to="/iletisim" variant="primary">İletişime geç</AppButton>
    </section>
  </article>
</template>

<style scoped>
.faq-page {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.faq-page__header {
  display: flex;
  flex-direction: column;
  gap: var(--space-4);
}

.faq-page__lead {
  margin: 0;
  color: var(--text-soft);
  font-size: 16px;
  line-height: 1.7;
}

.faq-filters {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-2);
}

.faq-list {
  display: flex;
  flex-direction: column;
  gap: var(--space-3);
}

.faq-item {
  border: 1px solid var(--line-subtle);
  border-left: 3px solid transparent;
  border-radius: var(--radius-lg);
  background: var(--surface);
  overflow: hidden;
  transition: border-color var(--motion-fast), background-color var(--motion-fast);
}

.faq-item.is-open {
  border-color: rgba(var(--accent-rgb), 0.32);
  border-left-color: var(--accent);
}

.faq-item__heading {
  margin: 0;
}

.faq-item__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  width: 100%;
  min-height: var(--touch-primary);
  padding: var(--space-5);
  border: 0;
  background: transparent;
  color: var(--pearl);
  text-align: left;
  cursor: pointer;
}

.faq-item__trigger:focus-visible {
  outline: 2px solid var(--focus-ring);
  outline-offset: -2px;
}

.faq-item__question-group {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.faq-item__category {
  color: var(--accent-soft);
  font-family: var(--font-body);
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.03em;
}

.faq-item__question {
  color: var(--pearl);
  font-family: var(--font-heading);
  font-size: 17px;
  font-weight: 600;
  line-height: 1.35;
}

.faq-item__icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  color: var(--muted);
  transition: transform var(--motion-fast);
}

.faq-item__icon.is-open {
  transform: rotate(180deg);
}

.faq-item__panel {
  padding: var(--space-4) var(--space-5) var(--space-5);
  border-top: 1px solid var(--line-subtle);
}

.faq-item__answer {
  margin: 0;
  color: var(--muted);
  font-size: 15px;
  line-height: 1.75;
}

.faq-empty {
  margin: 0;
  padding: var(--space-6);
  border: 1px dashed var(--line);
  border-radius: var(--radius-lg);
  color: var(--muted);
  text-align: center;
}

.faq-cta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-4);
  padding: var(--space-6);
  margin-bottom: var(--space-6);
  border: 1px solid var(--line);
  border-radius: var(--radius-lg);
  background: var(--surface);
}

.faq-cta__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.faq-cta__description {
  margin: 0;
  color: var(--muted);
  font-size: 14px;
  line-height: 1.6;
}

@media (hover: hover) and (pointer: fine) {
  .faq-item__trigger:hover {
    background: var(--surface-raised);
  }
}

@media (prefers-reduced-motion: reduce) {
  .faq-item,
  .faq-item__icon {
    transition: none;
  }
}
</style>
