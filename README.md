# filmkutusu

`filmkutusu`, film keşfetme, filtreleme, arama, film detayı görüntüleme, puanlama (0,5–5), spoiler gizlemeli yorum yazma, izleme listesi, izleme günlüğü ve özel film listeleri oluşturma akışlarını sunan tam kapsamlı bir web uygulamasıdır.

---

## Teknoloji Yığını ve Seçim Gerekçesi

- **Nuxt 3 + Vue 3 (Composition API, `<script setup lang="ts">`):** Sayfa bazında SSR, SSG (prerender) ve CSR modlarını `routeRules` ile birlikte yönetmek, dosya tabanlı rota ve SEO meta desteğini tek çatıda toplamak için seçildi.
- **TypeScript (`strict: true`):** Hem Nuxt hem Express API tarafında açık `any` kullanmadan merkezi tip sözleşmeleri (`types/`) ile uçtan uca tip güvenliği sağlar.
- **Pinia (Setup Store):** Oturum, katalog, kişisel kütüphane, özel listeler ve arayüz durumlarını modüler biçimde ayırır.
- **Atomic Design:** Bileşenler `atoms/`, `molecules/` ve `organisms/` katmanlarına bölünür; bağımlılık yönü `scripts/check-atomic.ts` ile otomatik denetlenir.
- **Express 5 (Yerel JSON API, port 3001):** Herkese açık katalog verisini `server-api/data/*.json` üzerinden sunar. `json-server` gibi hazır araçlar kullanılmaz; çalışan uygulama hiçbir dış API anahtarına bağımlı değildir.
- **Firebase (Authentication + Cloud Firestore):** Kullanıcı hesabı (kayıt, giriş, çıkış, şifre sıfırlama) ve kullanıcıya özel verilerin (`users`, `userFilms`, `reviews`, `diaryEntries`, `lists`) güvenli saklanması için kullanılır.
- **Vitest + Supertest:** Yardımcı fonksiyonlar, composable'lar, Pinia store'ları ve Express API uçları için otomatik test kapsamı sağlar.

---

## Özellikler

- Sinematik ana sayfa: projektör ışıklı ve gerçek katalog afişleriyle 3B kayan afiş duvarlı hero, "İzlemeye değer" bento seçki, "İzleyenlerin gözünden" yorum kutusu, 4 fotoğraflı tür kartları ve oturuma duyarlı katılım çağrısı.
- Film kataloğu, arama önerileri, tür/stüdyo/yıl filtreleri, sıralama ve sayfalama (URL query senkronizasyonu ile).
- Film detay sayfası: backdrop, afiş, künye, tür/stüdyo bağlantıları, benzer filmler, 0,5–5 puanlama, izleme listesi, izlendi/beğeni işaretleme, günlük kaydı, özel listeye ekleme ve spoiler gizlemeli yorumlar.
- Kimlik doğrulama: kullanıcı adı + e-posta + şifre ile kayıt, giriş, çıkış, şifre sıfırlama ve güvenli `redirect` kontrolü.
- Hesabım alanı: istatistikler, profil düzenleme, 3 sekmeli Film Kutum (`İzleme listem`, `İzlediklerim`, `Beğendiklerim`), tarihli izleme günlüğü, özel listeler ve yorumlarım.
- Erişilebilirlik: klavye odağı (`:focus-visible`), `prefers-reduced-motion`, birincil hedeflerde en az `48px`, ikincil hedeflerde en az `44px` dokunma alanı, modal kaydırma kilidi ve kapanışta odak iadesi.

---

## Kurulum ve Çalıştırma

### Gereksinimler
- Node.js 20+ (önerilen güncel LTS)
- npm 10+

### 1. Ortam Değişkenleri
`.env.example` dosyasını `.env` olarak kopyalayıp kendi Firebase istemci ayarlarınızı girin:

```bash
cp .env.example .env
```

> Not: `TMDB_API_READ_ACCESS_TOKEN` yalnızca geliştiricinin yerel ortamında `npm run fetch:tmdb` tek seferlik snapshot script'ini çalıştırmak için gereklidir. Uygulama çalışma zamanında `server-api/data/*.json` dosyalarını okuduğundan token olmadan tamamen çalışır.

### 2. Bağımlılıkları Kurma

```bash
npm install
```

### 3. Geliştirme Ortamını Başlatma

İki ayrı terminalde Express katalog API'sini ve Nuxt uygulamasını başlatın:

```bash
# Terminal 1: Yerel JSON Katalog API (http://localhost:3001)
npm run api

# Terminal 2: Nuxt 3 Geliştirme Sunucusu (http://localhost:3000)
npm run dev
```

### 4. Doğrulama, Test ve Derleme Komutları

| Komut | Açıklama |
| :--- | :--- |
| `npm run typecheck` | Nuxt ve Vue bileşenleri için TypeScript kontrolü |
| `npm run typecheck -w server-api` | Express 5 API için TypeScript kontrolü |
| `npm test` | Kök Vitest birim testleri (utils, composables, stores) |
| `npm test -w server-api` | Supertest + Vitest API uç testleri |
| `npm run check:atomic` | Atomic Design katman ihlali denetimi |
| `npm run build` | Üretim SSR derlemesi (`nuxt build`) |
| `npm run generate` | Statik sayfaların önceden üretilmesi (`nuxt generate`, API açıkken) |
| `npm run fetch:tmdb` | Yerel JSON snapshot yenileme (TMDB token gerektirir) |

---

## Klasör Yapısı

```text
filmkutusu/
├── assets/css/          (tokens.css, base.css, buttons.css)
├── components/
│   ├── atoms/           (17 bağımsız temel UI parçası)
│   ├── molecules/       (14 atom birleşimi, prop/emit bileşeni)
│   └── organisms/       (13 arayüz bölümü, store/composable kullanır)
├── composables/         (7 yeniden kullanılabilir mantık modülü)
├── layouts/             (default, auth, account, info)
├── middleware/          (auth, guest, valid-film)
├── pages/               (22 sayfa + hesabim.vue üst kabuğu)
├── plugins/             (firebase.client.ts)
├── public/              (tmdb-logo.svg)
├── scripts/             (fetch-tmdb-snapshot.ts, check-atomic.ts)
├── server-api/
│   ├── src/             (Express 5 + TypeScript sunucusu, port 3001)
│   ├── data/            (films, genres, studios, curated, banners, faq JSON)
│   └── test/            (Supertest + Vitest API testleri)
├── stores/              (auth, catalog, library, lists, ui)
├── test/                (Vitest birim testleri)
├── types/               (9 dosya, 50+ merkezi tip/arayüz)
├── utils/               (format, validators, firebaseErrors)
├── app.vue
├── error.vue
├── firestore.rules
├── nuxt.config.ts
├── AI-LOG.md
└── README.md
```

---

## Sayfa ve Render Modu Tablosu (`routeRules`)

Her rota için render stratejisi `nuxt.config.ts` içindeki `routeRules` bloğunda açıkça tanımlanmıştır:

| Rota | Dosya | Render Modu | Layout | Middleware | Gerekçe |
| :--- | :--- | :---: | :--- | :--- | :--- |
| `/` | `pages/index.vue` | SSR | `default` | — | Güncel vitrin, SEO ve hızlı ilk içerik gösterimi |
| `/filmler` | `pages/filmler/index.vue` | SSR | `default` | — | Filtre/sıralama/sayfalama parametrelerine duyarlı arama motoru uyumu |
| `/filmler/[id]` | `pages/filmler/[id].vue` | SSR | `default` | `valid-film` | Film bazlı dinamik Open Graph ve meta etiketleri |
| `/arama` | `pages/arama.vue` | SSR | `default` | — | Sorgu bazlı ilk sonuçların sunucudan döndürülmesi |
| `/turler/[slug]` | `pages/turler/[slug].vue` | SSR | `default` | — | Dinamik tür arşivleri ve SEO uyumu |
| `/studyolar/[slug]` | `pages/studyolar/[slug].vue` | SSR | `default` | — | Dinamik stüdyo arşivleri ve SEO uyumu |
| `/seckiler/[slug]` | `pages/seckiler/[slug].vue` | SSR | `default` | — | Editoryal seçki sayfalarının paylaşım meta verileri |
| `/yorumlar` | `pages/yorumlar.vue` | SSR | `default` | — | Topluluk yorum keşif sayfası |
| `/hakkinda` | `pages/hakkinda.vue` | SSG (`prerender: true`) | `info` | — | Nadir değişen tanıtım ve TMDB kaynak bildirimi sayfası |
| `/sss` | `pages/sss.vue` | SSG (`prerender: true`) | `info` | — | Derleme anında üretilen sıkça sorulan sorular sayfası |
| `/iletisim` | `pages/iletisim.vue` | SSG (`prerender: true`) | `info` | — | Statik sayfa kabuğu + istemci taraflı doğrulamalı form |
| `/gizlilik` | `pages/gizlilik.vue` | SSG (`prerender: true`) | `info` | — | Statik gizlilik politikası metni |
| `/kullanim-kosullari` | `pages/kullanim-kosullari.vue` | SSG (`prerender: true`) | `info` | — | Statik kullanım koşulları metni |
| `/giris` | `pages/giris.vue` | CSR (`ssr: false`) | `auth` | `guest` | Firebase Auth istemci oturum akışı |
| `/kayit` | `pages/kayit.vue` | CSR (`ssr: false`) | `auth` | `guest` | Firebase Auth hesap oluşturma akışı |
| `/sifre-sifirla` | `pages/sifre-sifirla.vue` | CSR (`ssr: false`) | `auth` | `guest` | Firebase Auth şifre sıfırlama akışı |
| `/hesabim` | `pages/hesabim/index.vue` | CSR (`ssr: false`) | `account` | `auth` | Kişisel profil ve istatistik ekranı |
| `/hesabim/kutum` | `pages/hesabim/kutum.vue` | CSR (`ssr: false`) | `account` | `auth` | Kişisel izleme listesi, izlenenler ve beğeniler |
| `/hesabim/gunluk` | `pages/hesabim/gunluk.vue` | CSR (`ssr: false`) | `account` | `auth` | Kişisel tarihli izleme günlüğü |
| `/hesabim/listelerim` | `pages/hesabim/listelerim/index.vue` | CSR (`ssr: false`) | `account` | `auth` | Kullanıcıya özel film listeleri yönetimi |
| `/hesabim/listelerim/[id]` | `pages/hesabim/listelerim/[id].vue` | CSR (`ssr: false`) | `account` | `auth` | Dinamik özel liste detayı ve film ekleme/çıkarma |
| `/hesabim/yorumlarim` | `pages/hesabim/yorumlarim.vue` | CSR (`ssr: false`) | `account` | `auth` | Kullanıcının yazdığı yorumları düzenleme ve silme |
| Hata ekranı | `error.vue` | Sistem | — | — | Türkçe 404 ve genel hata karşılama ekranı |

Toplam: **8 SSR + 5 SSG + 9 CSR = 22 sayfa** (+ `pages/hesabim.vue` iç içe üst kabuğu ve `error.vue`).

---

## Express 5 Yerel JSON API (`server-api/`, port 3001)

Yerel veri seti (`server-api/data/`): **140 film**, **19 tür**, **14 stüdyo**, **6 editoryal seçki**, **3 banner**, **12 SSS maddesi**.

| Uç | Açıklama | Filtre / Sıralama / Sayfalama |
| :--- | :--- | :---: |
| `GET /api/health` | Servis durumu ve veri sayıları | — |
| `GET /api/films` | Tüm filmler | `q`, `genre`, `studio`, `year`, `featured`, `trending`, `sort`, `page`, `pageSize` |
| `GET /api/films/featured` | Öne çıkan filmler | `limit` |
| `GET /api/films/trending` | Trend filmler | `limit` |
| `GET /api/films/filters` | Tür, stüdyo ve yıl filtre üst verisi | — |
| `GET /api/films/:id` | Film detayı | — |
| `GET /api/films/:id/similar` | Benzer filmler | `limit` |
| `GET /api/search/suggestions` | Canlı arama önerileri | `q`, `limit` |
| `GET /api/genres` | Tüm türler | — |
| `GET /api/genres/:slug` | Tür detayı | — |
| `GET /api/genres/:slug/films` | Türe göre filmler | `q`, `studio`, `year`, `sort`, `page`, `pageSize` |
| `GET /api/studios` | Tüm stüdyolar | — |
| `GET /api/studios/:slug` | Stüdyo detayı | — |
| `GET /api/studios/:slug/films` | Stüdyoya göre filmler | `q`, `genre`, `year`, `sort`, `page`, `pageSize` |
| `GET /api/curated` | Tüm editoryal seçkiler | — |
| `GET /api/curated/:slug` | Seçki detayı ve filmleri | — |
| `GET /api/banners` | Ana sayfa banner verileri | — |
| `GET /api/faq` | SSS maddeleri | — |

Geçerli `sort` değerleri: `popular`, `rating_desc`, `year_desc`, `year_asc`, `title_asc`.

**TMDB Kaynak Bildirimi:** Bu ürün TMDB API kullanır ancak TMDB tarafından onaylanmamış veya sertifikalandırılmamıştır. Resmî logo `public/tmdb-logo.svg` konumunda ve `/hakkinda` sayfasında yer alır.

---

## Firebase ve Firestore Güvenlik Modeli

Kullanılan 5 koleksiyon ve `firestore.rules` erişim politikası:

1. `users/{uid}`: Yalnızca oturum açan hesap sahibi okuyabilir, oluşturabilir, güncelleyebilir ve silebilir.
2. `userFilms/{docId}`: İzleme durumu, beğeni, izleme listesi ve puan (0,5–5) yalnızca belge sahibine açıktır.
3. `reviews/{reviewId}`: Yorumlar herkese açık okunur; oluşturma (en az 10 karakter), güncelleme ve silme yalnızca yazarına açıktır.
4. `diaryEntries/{entryId}`: Tarihli izleme günlüğü kayıtlarına yalnızca sahibi erişebilir.
5. `lists/{listId}`: `isPublic == true` listeler herkese açık okunur; özel listeler ve tüm yazma/silme işlemleri yalnızca sahibine açıktır.

Tanımlanmamış tüm diğer yollar varsayılan olarak reddedilir.

---

## Atomic Design Katmanları

- **`components/atoms/` (17):** `AppAlert`, `AppAvatar`, `AppBadge`, `AppButton`, `AppCheckbox`, `AppChip`, `AppDivider`, `AppHeading`, `AppIcon`, `AppInput`, `AppPosterImage`, `AppRatingValue`, `AppSelect`, `AppSkeleton`, `AppSpinner`, `AppTag`, `AppTextarea`.
- **`components/molecules/` (14):** `BreadcrumbNav`, `DiaryRow`, `EmptyState`, `FilmCard`, `FormField`, `GenreCard`, `PaginationBar`, `PasswordField`, `ReviewCard`, `SearchBar`, `StarRating`, `StarRatingInput`, `StatCard`, `StudioCard`.
- **`components/organisms/` (13):** `DiarySection`, `FilmGrid`, `FilterSidebar`, `HeroBanner`, `ListEditorModal`, `LoginModal`, `LogoutDialog`, `QuickViewModal`, `ReviewsSection`, `SiteFooter`, `SiteHeader`, `ToastContainer`, `WatchlistDrawer`.
- **`layouts/` (4):** `default.vue`, `auth.vue`, `account.vue`, `info.vue`.

Bağımlılık kuralları `npm run check:atomic` ile doğrulanır (48 dosya, 0 ihlal).

---

## Bilinen Eksikler ve Geliştirme Notları

- `/iletisim` formu istemci tarafında doğrulanıp onay bildirimi gösterir; gerçek bir e-posta gönderim servisi bağlanmamıştır.
- Etkileşimli tarayıcı E2E testleri (Playwright vb.) bu sürümün kapsamı dışındadır; doğrulama Vitest birim testleri ve Supertest API testleriyle yürütülmektedir.
