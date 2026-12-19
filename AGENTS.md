# AGENTS.md — filmkutusu

Bu dosya, `filmkutusu` reposunda çalışan ana ajan ve tüm alt ajanlar (subagents) için uyulması zorunlu tek kaynak kural belgesidir. Projede yapılan her değişiklik bu kurallara göre üretilir, doğrulanır ve teslim edilir.

---

## 1. Proje Kimliği ve Amaç

- **Proje adı:** `filmkutusu` (arayüzde küçük harflerle kullanılır)
- **Dil:** Tüm arayüz metinleri, hata mesajları, dokümantasyon ve yorum satırları Türkçedir.
- **Kapsam:** Film keşfetme, filtreleme, arama, film detayı, puanlama (0,5–5), yorum yazma, spoiler gizleme, izleme listesi, izleme günlüğü ve özel film listeleri sunan web uygulaması.
- **Teknoloji yığını:** Nuxt 3, Vue 3, TypeScript, Pinia, Atomic Design, Express (yerel JSON API) ve Firebase (Authentication + Cloud Firestore).

---

## 2. Tasarım Ana Fikri ve Korunacak Yerleşimler (`wp-hw` Referansı)

Görsel tasarımın ve özellikle ana sayfa (landing page) yerleşiminin referans kaynağı `C:\Users\mumin\Repos\wp-hw` reposudur:

- `frontend/src/views/HomeView.vue`
- `frontend/src/App.vue`
- `frontend/src/theme.css`
- `frontend/src/buttons.css`
- `frontend/src/style.css`

Bu referans dosyalar **okunarak uyarlanır**; körü körüne kopyalanmaz, Nuxt 3 ve Atomic Design katmanlarına bölünerek yeniden uygulanır.

### Korunacak Ana Sayfa Yerleşim ve Editoryal Hiyerarşisi

Renk tonları gerektiğinde güncellenebilir; ancak aşağıdaki kompozisyon, bento düzeni ve akış **korunmalıdır**:

1. **Üst çubuk (`SiteHeader`):** Üst kenarda ince marka vurgu çizgisi; ana sayfada hero üzerine şeffaf geçişli, diğer sayfalarda sabit yüzey. Marka logosu, ana gezinme bağlantıları, kompakt arama çubuğu, oturuma duyarlı eylemler ve mobil menü.
2. **Sinematik Hero (`HeroBanner`):** Tam genişlik arka plan görseli ve okunabilirliği koruyan degrade geçiş. Sola yaslı üç satırlı başlık (son satır vurgulu), birincil eylem butonu, yanında ikincil "Önce filmlere göz at" bağlantısı ve sağ altta fotoğraf kaynak bildirimi.
3. **"İzlemeye değer" Bento Seçki:** Solda 1 büyük öne çıkan film kartı (tam afiş + alt degrade metin), sağda 2x2 dörtlü küçük film ızgarası.
4. **İki Sütunlu Alt Bento Bloğu:** Solda "İzleyenlerin gözünden" son gerçek yorumlar kartı, sağda "Bu akşam ne izleyelim?" başlığı altında değişken boyutlu 4 fotoğraflı tür kartı (ilk ve son kart tam genişlik, ortadaki iki kart yan yana).
5. **Oturuma Duyarlı Katılım Çağrısı:** Yalnızca oturum açmamış kullanıcılara gösterilen entegre `join-banner` alanı.
6. **Alt Bilgi (`SiteFooter`):** Sade, 3 kolonlu footer yapısı.

### Temel Tasarım Token'ları ve Etkileşim Kuralları

- Başlangıç paleti: zemin `#121110`, kart yüzeyi `#272321`, yükseltilmiş yüzey `#35302B`, ana metin `#FFF7ED`, yardımcı metin `#CFC4B7`, ana aksiyon `#FF7854`, öncelik vurgusu `#BC3D3A`, yıldız `#FFD27A`.
- Tipografi: Başlık ve logoda `Syne`, gövde metni ve formlarda `Poppins`.
- Birincil dokunma hedefleri en az `48px`, ikincil hedefler en az `44px`; bitişik hedefler arasında en az `8px` boşluk.
- Görünür klavye odağı (`focus-visible`) asla kaldırılmaz.
- `prefers-reduced-motion` tercihi tüm geçiş ve animasyonlarda desteklenir.
- Mobil (375px), tablet (768px) ve masaüstü (1280px+) kırılımlarında yatay taşma olmamalıdır.

---

## 3. Zorunlu Teknoloji Yığını ve Klasör Yapısı

```text
.
├── assets/css/         (tokens.css, base.css, buttons.css)
├── components/
│   ├── atoms/          (en küçük, bağımsız UI parçaları)
│   ├── molecules/      (yalnızca atom birleşimleri, prop/emit)
│   └── organisms/      (bağımsız arayüz bölümleri, store/composable kullanabilir)
├── composables/        (yeniden kullanılabilir mantık)
├── layouts/            (default, auth, account, info)
├── middleware/         (auth, guest, valid-film)
├── pages/              (dosya tabanlı rotalar, SSR/SSG/CSR)
├── plugins/            (firebase.client.ts)
├── scripts/            (fetch-tmdb-snapshot.ts, check-atomic.ts)
├── server-api/
│   ├── src/            (Express 5 + TypeScript sunucusu, port 3001)
│   ├── data/           (yerel *.json katalog verileri)
│   └── test/           (supertest/vitest API testleri)
├── stores/             (auth, catalog, library, lists, ui)
├── test/               (Vitest birim testleri)
├── types/              (merkezi TypeScript tip ve arayüzleri)
├── utils/              (saf yardımcı fonksiyonlar)
├── firestore.rules     (Firestore güvenlik kuralları)
├── nuxt.config.ts      (routeRules, runtimeConfig, fontlar)
├── .env.example        (örnek ortam değişkenleri)
├── AGENTS.md           (bu dosya)
├── AI-LOG.md           (yapay zeka kullanım günlüğü)
└── README.md           (kurulum, klasör yapısı, render tablosu)
```

---

## 4. Atomic Design Katı Katman Kuralları

Bileşenler arası bağımlılık yönü **yalnızca yukarı doğrudur**. Aşağıdaki sınırlar kesin olarak uygulanır:

| Katman | İzin Verilen İçe Aktarımlar | Yasaklar |
| :--- | :--- | :--- |
| **`atoms/`** | Yalnızca `types/` ve kendi prop/emit tanımları | Başka bileşen, molecule, organism, Pinia store, composable veya API çağrısı yasak. |
| **`molecules/`** | Yalnızca `atoms/` ve `types/` | Organism, Pinia store veya doğrudan API çağrısı yasak; yalnızca prop/emit ile çalışır. |
| **`organisms/`** | `atoms/`, `molecules/`, `composables/`, `stores/`, `types/`, `utils/` | Sayfa seviyesinde rota/layout sorumluluğu üstlenmemeli. |
| **`layouts/`** | İskelet düzen, `SiteHeader`/`SiteFooter` benzeri kabuk organism'leri ve `<slot />` | Veri çekme (`useFetch`/`useAsyncData`) ve iş mantığı yasak. |
| **`pages/`** | `organisms/`, `composables/`, `stores/`, `types/` | Tüm SSR ve SSG sayfalarında `useSeoMeta` / `useHead` ile başlık, açıklama ve Open Graph etiketleri zorunludur. |

Atomic sınırları `scripts/check-atomic.ts` ile otomatik olarak doğrulanmalıdır.

---

## 5. Kod Yazım ve TypeScript Kuralları

- **Yalnızca Vue 3 Composition API:** Tüm Vue bileşenleri `<script setup lang="ts">` ile yazılır. Options API kesinlikle kullanılmaz.
- **TypeScript `strict: true`:** Hem Nuxt hem `server-api` tarafında `strict: true` aktiftir. Açık `any` kullanımı kesinlikle yasaktır.
- **Merkezi tipler:** Paylaşılan tüm arayüzler ve tipler `types/` klasöründe tutulur; dosyalara dağınık tekrarlı tip tanımları yapılmaz.
- **Emoji yasağı:** Kodda **asla emoji kullanılmaz**. Bu yasak `.vue`, `.ts`, `.css`, `.json` arayüz metinleri, yorum satırları, dokümantasyon ve commit mesajlarının tamamını kapsar.
- **Yorum satırları:** Gereksiz satır satır yorum yazılmaz. Yalnızca karmaşık iş kurallarını, mimari kararları veya uç durumları açıklamak gerektiğinde doğal, insan dilinde Türkçe yorumlar eklenir.
- **Güvenli render:** Kullanıcı tarafından girilen metinler (yorum, profil, liste adı vb.) asla `v-html` ile render edilmez.
- **Yükleme / hata / boş durumlar:** Veri çeken her bileşen ve sayfa yükleniyor (skeleton/spinner), hata (tekrar dene ile) ve boş sonuç durumlarını ele almalıdır.

---

## 6. Render Stratejisi (`routeRules`) ve Hidrasyon Kuralları

Her rota için render modu `nuxt.config.ts` içindeki `routeRules` ile açıkça tanımlanır ve `README.md` içinde gerekçelendirilir:

- **SSR (8 sayfa):** `/`, `/filmler`, `/filmler/**`, `/arama`, `/turler/**`, `/studyolar/**`, `/seckiler/**`, `/yorumlar`
- **SSG / `prerender: true` (5 sayfa):** `/hakkinda`, `/sss`, `/iletisim`, `/gizlilik`, `/kullanim-kosullari`
- **CSR / `ssr: false` (9 sayfa):** `/giris`, `/kayit`, `/sifre-sifirla`, `/hesabim`, `/hesabim/**`

Hidrasyon kuralları:

- `window`, `document`, `localStorage` ve Firebase SDK çağrıları yalnızca `plugins/firebase.client.ts` içinde veya `onMounted` / istemciye özel bağlamda çalıştırılır.
- Sunucu ve istemci ilk render çıktıları tutarlı olmalıdır; tarayıcı konsolunda hidrasyon uyuşmazlığı hatası bulunmamalıdır.

---

## 7. Veri Katmanı Kuralları

### Express Yerel JSON API (`server-api/`, port 3001)

- Yalnızca herkese açık katalog verisini sunar (`data/*.json`: en az 120 film, 15 tür, 10 stüdyo, seçkiler, bannerlar ve SSS).
- `json-server` gibi hazır araçlar **kullanılmaz**.
- CORS yapılandırması, tutarlı HTTP hata kodları ve tipli JSON yanıtları zorunludur.
- En az 3 uçta filtreleme, sıralama ve sayfalama parametreleri desteklenmelidir.
- TMDB verisi yalnızca geliştirme makinesinde tek seferlik snapshot script'i (`scripts/fetch-tmdb-snapshot.ts`) ile yerel JSON'a aktarılır; çalışan uygulama **hiçbir dış API anahtarına bağımlı olmadan** çalışır.
- `/hakkinda` sayfasında resmî TMDB logosu ve kaynak bildirimi korunur.

### Firebase (Authentication + Cloud Firestore)

- E-posta/şifre ile kayıt, giriş, çıkış ve şifre sıfırlama desteklenir.
- Firestore koleksiyonları: `users`, `userFilms`, `reviews`, `diaryEntries`, `lists` (toplam 5 koleksiyon).
- Güvenlik kuralları (`firestore.rules`) ile her kullanıcının yalnızca kendi verisini okuyup/değiştirmesi garanti altına alınır.
- İstemci başlatması `plugins/firebase.client.ts` üzerinden ve `runtimeConfig.public` değerleriyle yapılır.

---

## 8. `ROADMAP.md` Uyum ve Onay Kuralı

- **`ROADMAP.md` ile çelişen en ufak bir durumda** (mimari değişiklik, planlanan bir dosya/bileşen/uç/rota eklenmesi veya çıkarılması, teknoloji veya paket seçimi değişikliği, kapsam sapması) ajan kendi inisiyatifiyle devam edemez.
- Böyle bir durumda ajan işi durdurur, çelişkiyi ve önerdiği seçenekleri kullanıcıya açıkça bildirir ve **onay aldıktan sonra** devam eder.

---

## 9. Çoklu Ajan Koordinasyonu, Git Commit/Push ve `AI-LOG.md`

### Dosya Sahipliği

- Paralel çalışan alt ajanlar yalnızca kendilerine atanan dizinlerde değişiklik yapar.
- Paylaşılan dosyalar (`nuxt.config.ts`, `package.json`, `types/`, `assets/css/`) alt ajanlar tarafından çakışmalı biçimde düzenlenmez; bu dosyaları ana ajan koordine eder.

### Git Commit ve Push Kuralları

- Anlamlı, çalışan ve doğrulanan (`npm run typecheck` ve varsa ilgili testler geçen) her değişiklik küçük parçalar halinde açıklayıcı Conventional Commits mesajlarıyla commit edilir ve uygun aşamalarda GitHub'a push edilir.
- Örnek commit biçimleri:
  - `feat(atoms): temel form ve rozet atomlarini ekle`
  - `feat(api): tur ve studyo filtreli katalog uclarini ekle`
  - `fix(auth): oturum yenileme sirasinda bos kullanici durumunu duzelt`
  - `docs(readme): render modu tablosunu ve kurulum adimlarini ekle`
- Tek seferde devasa commit atılmaz. Commit mesajlarında emoji kullanılmaz.
- Derlenmeyen, tip hatası veren veya test edilmemiş kod commit edilmez.

### Yapay Zeka Kullanım Günlüğü (`AI-LOG.md`)

- Her önemli özellik, mimari karar veya hata düzeltmesinde `AI-LOG.md` dosyasına şu bilgiler kaydedilir: kullanılan araç, amaç/istem özeti, üretilen çıktının kısa değerlendirmesi ve elle yapılan düzeltmeler.
- Teslimde en az 10–15 anlamlı kayıt hedeflenir.

---

## 10. Gizlilik ve Yasaklar ("Yapılmaması Gerekenler")

- `.env`, Firebase gizli bilgileri, TMDB API token'ları ve kişisel veriler asla Git deposuna, kaynak koda, `AI-LOG.md` dosyasına veya ajan çıktılarına yazılmaz. `.env.example` her zaman güncel tutulur.
- Hedef siteye (Letterboxd) otomatik istek veya web scraping kesinlikle yapılmaz.
- Gerçek ödeme veya üçüncü taraf ücretli servis entegrasyonu yapılmaz.
- Halüsinasyon (var olmayan) API, Nuxt modülü veya npm paketi kullanılmaz; şüphede paket/dokümantasyon kontrol edilir.
- `ROADMAP.md` dosyası yerel çalışma planı olduğu için `.gitignore` içinde tutulur; `AGENTS.md` ise repoda takip edilip GitHub'a gönderilir.
