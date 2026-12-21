# PROJE-ANLATIMI.md — Sözlü Savunma Rehberi

Bu belge, `filmkutusu` projesinin sözlü sunum ve savunması sırasında mimari kararları, teknik ayrıntıları ve olası sorulara verilecek net yanıtları özetler.

---

## 1. Proje Özeti (30 Saniyelik Giriş)

`filmkutusu`, sinemaseverlerin film keşfedip filtreleyebildiği, 0,5–5 arasında puan verebildiği, spoiler gizlemeli yorum yazabildiği, izleme listesi ve tarihli izleme günlüğü tutabildiği, ayrıca özel film listeleri oluşturabildiği Nuxt 3 tabanlı bir web uygulamasıdır. Katalog verisi kendi Express 5 yerel JSON API'mizden (140 film, 19 tür, 14 stüdyo), kullanıcı verileri ve kimlik doğrulama ise Firebase Authentication + Cloud Firestore'dan gelir.

---

## 2. Mimari Kararlar ve Gerekçeler

1. **Hibrit Render Stratejisi (`routeRules`):**
   - **8 SSR sayfası** (`/`, `/filmler`, `/filmler/[id]`, `/arama`, `/turler/[slug]`, `/studyolar/[slug]`, `/seckiler/[slug]`, `/yorumlar`): Arama motoru görünürlüğü ve güncel içerik meta etiketleri için sunucuda render edilir.
   - **5 SSG sayfası** (`/hakkinda`, `/sss`, `/iletisim`, `/gizlilik`, `/kullanim-kosullari`): Nadir değişen metinler derleme anında HTML olarak üretilir (`prerender: true`).
   - **9 CSR sayfası** (`/giris`, `/kayit`, `/sifre-sifirla`, `/hesabim/**`): Kişisel ve oturum gerektiren ekranlar istemcide (`ssr: false`) çalışır; sunucu gereksiz yere kullanıcı verisi işlemez.
2. **Atomic Design ve Otomatik Denetim:**
   - Bileşenler `atoms/` (17), `molecules/` (14) ve `organisms/` (13) olarak katmanlandırıldı.
   - `scripts/check-atomic.ts` (çalıştırma: `npm run check:atomic`), aşağı yönlü yasak import'ları ve layout içinde veri çekimini otomatik engelleyerek 48 dosyayı denetler.
3. **Dış API Bağımsızlığı:**
   - TMDB verisi yalnızca geliştirme ortamında tek seferlik `scripts/fetch-tmdb-snapshot.ts` ile `server-api/data/*.json` dosyalarına aktarılır.
   - Çalışan uygulama herhangi bir TMDB anahtarına ihtiyaç duymaz; `/hakkinda` sayfasında resmî `public/tmdb-logo.svg` logosu ve TMDB kaynak bildirimi korunur.
4. **Güvenlik ve Sağlamlık:**
   - `firestore.rules` 5 koleksiyonda (`users`, `userFilms`, `reviews`, `diaryEntries`, `lists`) sahiplik doğrulaması ve varsayılan reddetme uygular.
   - Kullanıcı kaynaklı metinlerde `v-html` kesinlikle kullanılmaz.
   - `middleware/guest.ts` içinde open-redirect koruması (`//` ve `/\` engeli) bulunur.
   - Tüm kod tabanında `strict: true` aktiftir; açık `any` ve emoji bulunmaz.

---

## 3. Olası Savunma Soruları ve Yanıtları

- **Neden `json-server` yerine Express 5 yazdınız?**
  Özel filtreleme (`q`, `genre`, `studio`, `year`, `featured`, `trending`), sıralama (`popular`, `rating_desc`, `year_desc`, `year_asc`, `title_asc`), Türkçe karakter normalizasyonu, merkezi HTTP hata formatı (`ApiErrorResponse`) ve tip güvenliğini tek elden kontrol etmek için Express 5 + TypeScript sunucusu yazdık.
- **SSR ve hidrasyon hatasını nasıl önlediniz?**
  Firebase SDK ve `window`/`document` erişimleri yalnızca `plugins/firebase.client.ts`, `onMounted` veya olay dinleyicileri içinde çalışır. `HeroBanner` projektör koordinatları ve `AppAvatar` deterministik renk seçimi sunucu ile istemci ilk render'ında aynı çıktıyı üretir.
- **Bir kullanıcı başka bir kullanıcının verisini silebilir mi?**
  Hayır. `firestore.rules` her güncelleme/silme işleminde `resource.data.uid == request.auth.uid` kontrolü yapar ve `uid` alanının değiştirilmesini engeller.
- **Test stratejiniz nedir?**
  API tarafında Supertest + Vitest ile 10 uçtan uca rota testi (`npm test -w server-api`), istemci tarafında Vitest ile yardımcı fonksiyonlar, composable'lar ve Pinia store'ları için 6 dosyada 23 birim test (`npm test`) bulunmaktadır.
- **Kayıtta neden `Ad soyad` istemediniz?**
  Kullanıcı gizliliğini korumak ve kayıt sürtünmesini azaltmak için yalnızca `@kullaniciadi` kimliği kullanıldı; ilgili tip, güvenlik kuralı ve arayüz alanları temizlendi.
