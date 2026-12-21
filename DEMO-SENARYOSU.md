# DEMO-SENARYOSU.md — Demo Video Çekim Akışı (3–5 Dakika)

Bu senaryo, `filmkutusu` projesinin temel özelliklerini, mimari yapısını ve responsive tasarımını kısa ve akıcı bir demo videosunda göstermek için hazırlanmıştır.

---

## Hazırlık (Kayıt Öncesi)

1. Terminal 1: `npm run api` (`http://localhost:3001/api/health` yanıtını doğrula)
2. Terminal 2: `npm run dev` (`http://localhost:3000`)
3. Tarayıcıda DevTools Konsol sekmesini açık tutarak sıfır hidrasyon ve konsol hatasını göster.

---

## Bölüm 1 — Ana Sayfa ve Hero (0:00 – 0:50)

- `/` sayfasını aç; projektör ışığını fare hareketiyle göster.
- Gerçek katalog afişleriyle dönen 3B afiş duvarını, yüzen puan kartını ve spoiler kartına tıklayarak metnin açılmasını göster.
- Alt kısımdaki `İzlemeye değer` bento seçkiyi, `İzleyenlerin gözünden` kutusunu, `Bu akşam ne izleyelim?` 4'lü tür kartlarını ve oturumsuz kullanıcı `join-banner` alanını kaydırarak tanıt.

## Bölüm 2 — Katalog, Arama, Filtre ve Detay (0:50 – 2:00)

- `/filmler` sayfasına geç; tür, stüdyo, yıl ve sıralama (`En yüksek puan` -> `rating_desc`) filtrelerini uygula, URL query parametrelerinin güncellendiğini göster.
- Üst arama çubuğundan bir film arat (`/arama`), canlı önerileri göster.
- Bir filmin detay sayfasına (`/filmler/[id]`) gir; künye, tür/stüdyo bağlantıları, özet ve benzer filmleri göster.
- `/turler/bilim-kurgu`, `/studyolar/[slug]` veya `/seckiler/[slug]` sayfasından birini açıp `BreadcrumbNav` yapısını göster.

## Bölüm 3 — Kayıt, Giriş ve Hesabım Akışları (2:00 – 3:30)

- `/kayit` sayfasında yalnızca kullanıcı adı, e-posta ve şifreyle doğrulama hatalarını ve kayıt/giriş akışını göster (`/giris`).
- Film detayında `İzleme listem`, `İzledim`, `Beğendim` butonlarını, `StarRatingInput` (0,5–5) puanlamasını, `Günlüğe ekle` formunu ve spoiler işaretli yorum yazmayı göster.
- `/hesabim` altında özet istatistikleri, `/hesabim/kutum` 3 sekmesini, `/hesabim/gunluk` filtrelerini ve `/hesabim/listelerim` üzerinden özel liste oluşturma + film ekleme/çıkarma akışını göster.
- Header'daki izleme listesi çekmecesini (`WatchlistDrawer`) ve çıkış onay dialogunu (`LogoutDialog`) göster.

## Bölüm 4 — Statik Sayfalar, Responsive ve Kalite (3:30 – 4:30)

- `/hakkinda` sayfasındaki resmî TMDB logosu ve kaynak bildirimini, `/sss` akordeonunu ve `/iletisim` doğrulamalı formunu göster.
- DevTools cihaz görünümünde `375px` (mobil), `768px` (tablet) ve `1280px+` (masaüstü) kırılımlarında yatay taşma olmadığını göster.
- Terminalde `npm run check:atomic`, `npm test` ve `npm test -w server-api` çıktılarının tamamının yeşil olduğunu göstererek videoyu bitir.
