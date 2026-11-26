# Arka Plan Seçeneği 2 — Yörüngeden Gece Dünya (gerçekçi)

**Kaynak:** Kopya `ION-Watcher/ionwatcher-net-main/ionwatcher-net-main` projesinden alındı (orijinal değiştirilmedi).

## Görsel
`public/backgrounds/ion-orbit-desktop.webp` (3840×2160, ~445 KB) ve `ion-orbit-mobile.webp` (1080×1920, ~145 KB) **bu proje için üretildi**. Tarayıcıda çalışan bir GPU shader'ı:
- NASA'nın gece ışıkları haritasını (Black Marble) ortografik bir 3B küreye sarar. Kamera Türkiye/Avrupa üzerinde (merkez 8°G, 33°D); şehir ışıkları gerçek coğrafyadan gelir ve **ION Cherenkov paletine** (#34dcff…#0171c2) boyanır, çevrelerine yumuşak bir hale eklenir.
- Prosedürel bulutlar ışıkları kısmen örter.
- Güneş Dünya'nın arkasındadır: sağ üst ufukta ince bir gündüz hilali ve alacakaranlık bandı oluşur.
- Atmosfer çizgisi ve ince airglow katmanı fiziksel konumlarındadır.
- Abartısız yıldız alanı ve silik Samanyolu.

| Bileşen | Kaynak | Lisans |
|---|---|---|
| Şehir ışıkları dokusu | NASA Earth Observatory — "Earth at Night" / Black Marble 2012 (Suomi NPP VIIRS), https://commons.wikimedia.org/wiki/File:The_earth_at_night.jpg (13500×6750; üretimde 8192×4096'ya küçültüldü) | **Kamu malı** — ticari kullanım serbest, atıf zorunlu değil. NASA logosu kullanılmamalı / NASA onayı ima edilmemelidir. |
| Küre, ışıklandırma, bulut, atmosfer, yıldızlar, renk | ION için özgün prosedürel üretim | ION'a ait; üçüncü taraf hakkı yok |

İsteğe bağlı atıf (zorunlu değil): "Gece ışıkları verisi: NASA Earth Observatory / Suomi NPP".

**Yeniden üretim:** `ARKAPLAN-URETIM/` (generator.html, server.mjs, bm8k.jpg doku).
1. `node ARKAPLAN-URETIM/server.mjs 4030` komutunu çalıştır, tarayıcıda `http://localhost:4030` adresini aç.
2. Konsolda `await loadTex(); await gen(2, 3840, 2160, 0.23, 'ion-orbit-4k.png')` çalıştır. Çıktı `ARKAPLAN-URETIM/cikti/` klasörüne yazılır.
3. Kamera konumu shader'daki `phi0`/`lam0` değerleriyle değiştirilebilir.

WebP: 4K PNG → q80 (masaüstü); x=1312 px'ten 1215×2160 kesit → 1080×1920 q80 (mobil).

## Animasyon (`components/OrbitEarthBackground.tsx`, yardımcılar `components/spaceScene.ts`)
Küre projeksiyonu üretimdekiyle birebir aynı:
- İstanbul/Ankara ile 21 şehir arasında, küre yüzeyinden yükselip inen büyük daire trafik yayları. Yaylar paket taşır, varışta küçük bir halka bırakır; ufkun arkasına düşen kısımlar gizlenir.
- İstanbul ve Ankara'da hafif nabız.
- Ufka paralel yörüngelerde ilerleyen uydular.
- Görseldeki gerçek yıldızların parıldaması.
- Çok yavaş kamera kayması (`app/globals.css` → `.orbit-earth-drift`) ve kaydırınca kademeli karartma.

`components/HeroSection.tsx`: Arka plan katmanı → `OrbitEarthBackground` + mevcut `ScrollGlow`.

**Erişilebilirlik/performans:** `prefers-reduced-motion` açıkken tüm hareketler durur. Mobilde daha az yay/uydu çizilir ve DPR düşük tutulur. Sekme gizliyken animasyon durur.

Önizleme ekran görüntüleri: `ARKAPLAN-ONIZLEME/` (deploy'a dahil değil).
