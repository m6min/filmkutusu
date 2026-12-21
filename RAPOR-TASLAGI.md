# RAPOR-TASLAGI.md — filmkutusu Proje Raporu Taslağı

## 1. Özet

`filmkutusu`, modern web geliştirme standartlarıyla geliştirilmiş bir film keşif, puanlama ve kişisel sinema günlüğü uygulamasıdır. Nuxt 3, Vue 3 (Composition API), TypeScript (`strict: true`), Pinia, Atomic Design, Express 5 yerel JSON API ve Firebase (Authentication + Cloud Firestore) teknolojilerini bir arada kullanır.

## 2. Amaç ve Kapsam

Kullanıcıların geniş bir yerel film kataloğunu keşfetmesi, çoklu ölçütlere göre filtreleyip sıralaması, izlediği filmleri 0,5–5 ölçeğinde puanlaması, spoiler gizlemeli yorum yazması, izleme listesi/günlüğü ve özel listeler oluşturması hedeflenmiştir. Tüm arayüz metinleri, hata mesajları ve dokümantasyon Türkçedir.

## 3. Mimari ve Klasör Tasarımı

- **Sunum Katmanı (Atomic Design):** 17 atom, 14 molekül, 13 organizma ve 4 layout (`default`, `auth`, `account`, `info`). Bağımlılık sınırları `scripts/check-atomic.ts` ile otomatik doğrulanır.
- **Durum ve Mantık Katmanı:** 5 Pinia Setup Store (`auth`, `catalog`, `library`, `lists`, `ui`), 7 composable (`useApiClient`, `useAuth`, `useFilms`, `useLibrary`, `useDebounce`, `useFormValidation`, `useToast`) ve 3 rota middleware (`auth`, `guest`, `valid-film`).
- **Tip Sistemi:** `types/` altında 9 dosya ve 50+ merkezi tip/arayüz. Hem Nuxt hem `server-api` tarafında `strict: true` etkindir.

## 4. Veri Katmanı

- **Yerel JSON Katalog API (`server-api/`, port 3001):** Express 5 ile 18 GET ucu sunulur. Veri seti 140 film, 19 tür, 14 stüdyo, 6 editoryal seçki, 3 banner ve 12 SSS maddesi içerir. `GET /api/films`, `GET /api/genres/:slug/films` ve `GET /api/studios/:slug/films` uçları filtreleme, sıralama ve sayfalama destekler. TMDB verisi tek seferlik `scripts/fetch-tmdb-snapshot.ts` ile alınmış olup çalışma zamanı dış anahtara bağımlı değildir.
- **Firebase (Auth + Firestore):** Kullanıcı hesabı ve 5 Firestore koleksiyonu (`users`, `userFilms`, `reviews`, `diaryEntries`, `lists`). Sahiplik bazlı güvenlik kuralları `firestore.rules` dosyasında tanımlanmıştır.

## 5. Render Stratejisi (`routeRules`)

- **SSR (8 sayfa):** `/`, `/filmler`, `/filmler/[id]`, `/arama`, `/turler/[slug]`, `/studyolar/[slug]`, `/seckiler/[slug]`, `/yorumlar` — SEO ve dinamik meta etiketleri için.
- **SSG (5 sayfa):** `/hakkinda`, `/sss`, `/iletisim`, `/gizlilik`, `/kullanim-kosullari` — statik performans ve `prerender: true` için.
- **CSR (9 sayfa):** `/giris`, `/kayit`, `/sifre-sifirla`, `/hesabim`, `/hesabim/kutum`, `/hesabim/gunluk`, `/hesabim/listelerim`, `/hesabim/listelerim/[id]`, `/hesabim/yorumlarim` — oturum korumalı istemci akışları için.

## 6. Tasarım, Erişilebilirlik ve Güvenlik

Koyu sinematik palet (`#121110`, `#272321`, `#FFF7ED`, `#FF7854`, `#BC3D3A`, `#FFD27A`) ile `Syne` ve `Poppins` yazı tipleri kullanılmıştır. Ana sayfa hero bölümünde projektör ışığı, gerçek katalog afişleriyle 3B kayan afiş duvarı, dönen fiilli başlık, yüksek kontrastlı baş harf avatarları ve canlı aktivite bandı bulunur. Birincil hedefler en az `48px`, ikincil hedefler en az `44px`, `:focus-visible` ve `prefers-reduced-motion` desteği korunmuştur. Kullanıcı metinlerinde `v-html` yasaktır; `guest` middleware içinde open-redirect koruması ve kod incelemeleriyle tespit edilen yarış durumu (race condition) korumaları uygulanmıştır.

## 7. Doğrulama ve Test Sonuçları

- `npm run typecheck` ve `npm run typecheck -w server-api`: 0 hata.
- `npm run check:atomic`: 48 dosya incelendi, 0 ihlal.
- `npm test` (Vitest): 6 test dosyası, 23/23 birim test başarılı.
- `npm test -w server-api` (Supertest + Vitest): 10/10 API testi başarılı.
- `npm run build` ve `npm run generate`: Üretim ve prerender doğrulamaları tamamlandı.

## 8. Sonuç

`filmkutusu`, ölçeklenebilir Atomic Design mimarisi, açık render modu ayrımı, tip güvenli Express 5 katalog API'si, Firestore sahiplik kuralları ve otomatik testleriyle teslim kriterlerini eksiksiz karşılamaktadır.
