# Arka Plan Seçeneği 2 — Galakside Kara Delik

**Kaynak:** Kopya `ION-Watcher/ionwatcher-net-main/ionwatcher-net-main` projesinden alındı (orijinal değiştirilmedi).

## Görsel
`public/backgrounds/ion-galaksi-desktop.webp` (3840×2160) ve `ion-galaksi-mobile.webp` (1080×1920).
- **Kaynak dosya:** Kullanıcının yüklediği `1354208.jpeg` (3840×2160).
- **İşlem:** İki aşamalı keskinleştirme (ince ayrıntı ve yerel kontrast), ardından q86 WebP. Mobil için x=1308 px'ten 1215×2160 kesit alındı.
- **Lisans: DOĞRULANMADI.** Görsel bir duvar kâğıdı sitesinden geliyor; sahibi ve lisansı bilinmiyor. Canlı, ticari bir sitede kullanmadan önce sahibini bulup lisans almak gerekir. Aksi hâlde telif riski vardır.

Önceki seçenek (NASA Black Marble'dan üretilen Dünya) dosyaları duruyor: `components/OrbitEarthBackground.tsx`, `ion-orbit-*.webp`, `ARKAPLAN-URETIM/`.

## Animasyon (`components/GalaxyHoleBackground.tsx`)
Görselde ölçülen geometriye hizalı: kara delik (1915, 990) noktasında, yarıçapı yaklaşık 80 px; disk -20° eğik.
- Disk boyunca Kepler hızlarıyla akan sıcak renkli ışık parçacıkları. Kara deliğin arkasına geçenler gölgede kaybolur.
- Bükülmüş dairesel izler boyunca süzülen ışık.
- Foton halkasında hafif nabız.
- Yıldızların parıldaması.
- Görsel sabit (büyüme/yakınlaşma yok). Yıldızlarda ve uzayda dört kollu parıltılar. Aşağı kaydırınca karartma.

`prefers-reduced-motion` açıkken hareket yok. Mobilde daha az parçacık çizilir. Sekme gizliyken animasyon durur.
