# Arka Plan Seçeneği 2 — Okyanus Gezegeni (ION mavisi, 4K)

**Kaynak:** Kopya `ION-Watcher/ionwatcher-net-main/ionwatcher-net-main` projesinden alındı (orijinal değiştirilmedi).

Sombrero beğenilmedi ("illa NASA'dan almaya gerek yok; renk temasına uysun, görüntü kalitesi yüksek olsun"). Unsplash'te mavi temalı, 4K adaylar tarandı; konusu tam ortada olan bu mavi gezegen seçildi. (Yedek aday: koyu lacivert soyut küre, [iY5PkjEra88](https://unsplash.com/photos/iY5PkjEra88), 3840×2160.)

## Görsel
"Ocean world": mavi bir okyanus gezegeni tam ortada, yanında küçük bir uydu; arkada koyu lacivert, yıldızlı gök (3B render).
- Kaynak: [Javier Miranda / Unsplash](https://unsplash.com/photos/vJdHsE83T0c) (3840×2160).
- `public/backgrounds/ion-okyanus-desktop.webp`: görselin tamamı, 3840×2160, WebP q90 (~443 KB).
- `public/backgrounds/ion-okyanus-mobile.webp`: gezegen ortada 1215×2160 dikey kesit (x 1334'ten), 1080×1920, WebP q90 (~152 KB).

| Dosya | Kaynak / kredi | Lisans |
|---|---|---|
| `ion-okyanus-desktop.webp`, `ion-okyanus-mobile.webp` | Javier Miranda (@nuvaproductions), Unsplash | [Unsplash Lisansı](https://unsplash.com/license): ücretsiz, ticari kullanım serbest, kredi zorunlu değil (verilmesi önerilir). Görsel olduğu gibi ayrı bir stok/duvar kâğıdı ürünü olarak satılamaz. |

## Animasyon (sahne `components/sceneOcean.ts`)
Ölçüler 3840×2160 ölçeğinde: gezegen merkezi (1941.6, 1041.3) px, yarıçap 687.3 px (aydınlık kenardan 86 noktaya oturtuldu, ortalama sapma <1 px); uydu merkezi (2350.6, 1434.9) px, yarıçap 47.8 px (aydınlık kenarından oturtuldu), gezegenin gece tarafının önünde.
- **Okyanus akıntıları (akış katmanı):** gezegen yüzeyi yerinde, yavaşça dalgalanır (birkaç piksel; kenara doğru sıfırlanır, gezegenin dış çizgisi oynamaz).
- **Uydu yörüngede:** ekrana göre 10° dönük, 1050 px yarıçaplı, ~70° eğik yörüngede 80 sn'de bir tur atar. Önden geçerken gezegenin önünde, arkadan geçerken arkasında kalır; yakındayken biraz büyür. Sayfa açıldığında görseldeki yerinde başlar; asıl yeri gece tarafının rengiyle örtülür.
- **Netlik:** önceki sürümlerdeki bulanıklık, akışın görseli iki kayık kopya arasında çapraz geçişle akıtmasındandı. Burada her piksel tek örnekle alınır (kopya bindirme yok) ve çift yeniden örneklemenin yumuşatmasını gidermek için hafif keskinleştirilir; ölçümde statik görselle aynı netlik.
- **Işık (çok hafif, yalnızca görselin kendi ışığından):** atmosfer kenarının yavaş nefes alması, yıldızların parıltısı, seyrek kayan yıldız. Dolaşan ışık, halka ya da dalga yok.
- **Uzay yıldızları (sonradan eklendi):** gökyüzünün karanlık yerlerine, görselin yıldızlarının arasına ince yıldızlar eklenir. Ekran pikseli ölçeğinde çizilir (her ekranda keskin), asıl görsel pikseli ızgarasında üretilir (her oranda aynı yerde). Çoğu sönük, azı parlak; her biri kendi hızında belirgin biçimde yanıp söner (tamamen kararıp yeniden parlar). Görseldeki yıldızlar da aynı şekilde yanıp söner. Birkaç parlak yıldızda küçük, ince dört kollu ışıltı var. Gezegenin, atmosfer ışığının ve uydunun önüne geçmez. Düzeltme: başta görselin kendi yıldızlarının parıltısı, ışıltıların kolları ve kayan yıldız hareket eden uydunun üstüne biniyordu. Artık uydu görünürken önündeki bütün ışık (yıldız, ışıltı, kayan yıldız, kenar ışığı) uydu diskinde kesilir; merkezi uyduya yakın ışıltılar hiç çizilmez.

## Ortak yapı (ION WAF ve ION ONE ile aynı yöntem)
Dört seçenek, waf.ion.net.tr ve one.ion.net.tr örnek alınarak aynı kalite ve dille yeniden düzenlendi: logonun arkasında ortalanmış, fotoğraf gerçekliğinde tek bir uzay sahnesi; üstünde ızgara, HUD ya da arayüz öğesi yok; hareketi görselin KENDİ malzemesi yapar (WAF'ta kara deliğin diski akar, ONE'da galaksinin kolları döner).
- **Görsel** sabittir (büyümez, kaymaz) ve tarayıcı tarafından tam çözünürlükte çizilir (`<img>`): her ekranda net.
- **Akış katmanı** (WebGL, normal karışım, önçarpımlı alfa): yalnızca hareket eden bölgede görselin kendi malzemesini akıtır; iki evreli akış haritasıyla doku uzayıp kopmaz. Bölge dışında saydamdır.
- **Işık katmanı** (WebGL, CSS `mix-blend-mode: screen`): yalnızca ışık ekler (yıldız parıltısı, parlamalar, ışıklar).
- Kod: `components/PhotoMotionBackground.tsx` (ortak bileşen), `components/photoMotion.ts` (ortak shader başlangıcı), sahne `components/scene*.ts`. Dört kopyada ortak dosyalar aynıdır.
- **Ekran oranları:** yatay ekranlar (masaüstü, ultra geniş, yatay tablet) geniş görseli, dikey ekranlar (telefon, dikey tablet) `(orientation: portrait)` ile dikey kesiti alır. 20 boyutta denendi: 32:9 (3840×1080), 21:9 (2560×1080, 3440×1440), 4K, 1920×1080, 1366×768, 1440×900, 5:4, yarım pencere, tabletler (yatay/dikey), katlanabilir, 320–430 px telefonlar ve yatay telefon.
- **Ekran çevirme / pencere boyutu:** yatay ve dikey görsel arasında geçilince kesit, doku ve ölçek birlikte yenilenir. (Önceden animasyon eski görselin ölçüleriyle kalıyor, hareket bozuluyordu.)
- **Odak:** sahnedeki `focus` (object-position) ekrana sığmayan yönde hangi bölgenin korunacağını belirler; görsel ve efektler aynı eşlemeyi kullanır. Akış görselin kenarında durur (kenar sünmesi yok).
- **Bu kopyada odak** `[0.5, 0.28]`: çok geniş (32:9) ve kareye yakın pencerelerde gezegenin aydınlık üst kenarı görünür.
- **Performans:** 60 fps hedefli; çözünürlük en fazla 2x cihaz piksel oranı ve ~2,6 MP. Kare hızı tutmazsa önce efekt çözünürlüğü yarıya kadar iner (görsel etkilenmez), sonra 30 fps'e geçilir. Sekme gizliyken çizim durur, WebGL bağlamı kaybolursa yalnızca görsel kalır.
- **Uyarlanabilir kalite düzeltmesi:** açılıştaki takılmalar ölçülmez (ilk 2,5 sn atlanır) ve 120/144 Hz ekranlardaki kare zamanlaması "yavaş cihaz" sayılmaz; efekt çözünürlüğü yalnızca ~38 fps altına düşülürse iner.
- `prefers-reduced-motion` açıksa ya da WebGL yoksa yalnızca görsel gösterilir. Kaydırınca okunurluk için arka plan kararır.

## Önceki seçenek tasarımları
Dosyalar duruyor; dönmek için `components/HeroSection.tsx` içindeki bileşeni değiştirmek yeterli.

## Sombrero Galaksisi — `sceneSombrero.ts`

Satürn tasarımı da beğenilmedi; farklı bir görsel istendi. Çözünürlüğü çok yüksek, konusu tam ortada ve siyah fonda olan Hubble'ın Sombrero Galaksisi seçildi. (Webb'in geniş açılı Jüpiter görseli de denendi; gezegen görselin sağ kenarına yaslı olduğu için ortalanamadı.)

### Görsel
Sombrero Galaksisi, M104: kenardan görülen galaksi; parlak çekirdek ve hale, önünden geçen koyu toz şeridi.
- Kaynak: [opo0328a, ESA/Hubble](https://esahubble.org/images/opo0328a/) (asıl 11472×6429, 2003).
- `public/backgrounds/ion-sombrero-desktop.webp`: çekirdeği ortalayan 11429×6429 (16:9) kesit, 3840×2160, WebP q84 (~709 KB).
- `public/backgrounds/ion-sombrero-mobile.webp`: çekirdek ortada 3616×6429 dikey kesit, 1080×1920, WebP q88 (~274 KB).

| Dosya | Kaynak / kredi | Lisans |
|---|---|---|
| `ion-sombrero-desktop.webp`, `ion-sombrero-mobile.webp` | NASA and The Hubble Heritage Team (STScI/AURA) | CC BY 4.0 (ESA/Hubble görselleri) ve NASA kullanım kuralları: ücretsiz, ticari kullanım serbest; kredi satırı görünür biçimde yazılmalı. NASA logosu kullanılmaz, onay ima edilmez. |

### Animasyon (sahne `components/sceneSombrero.ts`)
Ölçüler 3840×2160 ölçeğinde: çekirdek (1914, 1070) px; disk ~6-7° sağa aşağı eğik.
- **Net:** akış katmanı kullanılmaz; toz şeridindeki ince ayrıntı akıtılınca yumuşuyordu. Görsel her yerde tarayıcının çizdiği tam çözünürlükte.
- **Işık (çok hafif, yalnızca görselin kendi ışığından):** çekirdeğin ve halenin yavaş nefes alması, yıldızların parıltısı, seyrek kayan yıldız. Dolaşan ışık, halka ya da dalga yok.

## Satürn, Arkadan Aydınlık — `sceneSaturn.ts`

İkili kara delik tasarımı beğenilmedi; lisansı açık adaylardan (`Web/ARKAPLAN-GORSELLER/adaylar/`, aday 2-1) Satürn seçildi. Logonun tam arkasında tek, net bir konu; çevresi koyu, dıştaki E halkası mavi.

### Görsel
Cassini'nin 19 Temmuz 2013'te çektiği "The Day the Earth Smiled": güneş Satürn'ün arkasında, karanlık gezegenin ince parlak kenarı, halkalar ve dışta mavi E halkası (görselde uzakta Dünya da küçük bir nokta olarak var).
- Kaynak: [PIA17172, NASA Photojournal](https://photojournal.jpl.nasa.gov/catalog/PIA17172) (asıl 9000×3500).
- `public/backgrounds/ion-saturn-desktop.webp`: Satürn'ü ortalayan 6222×3500 kesit, 3840×2160, WebP q90 (~161 KB).
- `public/backgrounds/ion-saturn-mobile.webp`: asıl görselden 1969×3500 dikey kesit, 1080×1920 (~47 KB).

| Dosya | Kaynak / kredi | Lisans |
|---|---|---|
| `ion-saturn-desktop.webp`, `ion-saturn-mobile.webp` | NASA/JPL-Caltech/Space Science Institute | NASA içeriği ABD'de genelde telif kapsamında değildir ([NASA görsel ve medya kullanım kuralları](https://www.nasa.gov/nasa-brand-center/images-and-media/)); NASA logosu kullanılmaz ve NASA'nın onayı ima edilmez. Kredi satırı yazılması önerilir. |

### Animasyon (sahne `components/sceneSaturn.ts`)
Ölçüler 3840×2160 ölçeğinde: gezegen elipsi merkez (1918.5, 1171.8) px, yarı eksenler 519.8 / 468.1 px (parlak kenardan 98 noktaya oturtuldu, ortalama sapma ~1 px); halka düzlemi aynı merkezde, eksen oranı ~0,32; ana halkalar ~600-1230 px, E halkası ~2300 px'e kadar.
- **Sade ve gerçekçi:** ilk sürümdeki halka boyunca dolaşan ışık, kenar nabzı ve E halkasının nefes alması yapay ("yapay zekâ işi gibi") bulunduğu için kaldırıldı. Halkaların dönüşü (akış katmanı) de kaldırıldı: halkalar zaten her yönde aynı göründüğü için hareketi neredeyse görünmüyor, ama çapraz geçiş halkaların ince çizgilerini yumuşatıyordu. Görsel her yerde tarayıcının çizdiği tam çözünürlükte, net.
- **Işık:** yalnızca görseldeki yıldızların (ve uzak Dünya noktasının) parıltısı ve seyrek kayan yıldız.

## İkili Süper Kütleli Kara Delik — `sceneBinary.ts`

Lisansı açık kaynaklardan (NASA, ESA/Webb) toplanan adaylardan seçildi (`Web/ARKAPLAN-GORSELLER/adaylar/`, aday 3-3). Renkleri ION mavisine yakın.

### Görsel
NASA Goddard'ın ikili süper kütleli kara delik simülasyonu: birleşmeye 40 tur kalmış iki kara delik, çevrelerindeki küçük diskler ve ortak gaz diski, 72° eğik açıdan.
- Kaynak: [Supermassive Black Hole Binary Simulation Visualizations in 4k (SVS 13086)](https://svs.gsfc.nasa.gov/13086/), 3840×2160 kare `image-072-_000150.png`. Aday listesindeki 1920×1080 duvar kâğıdının 4K aslı; aynı çerçeve için (546, 317) noktasından 2743×1543 kesit alındı (büyütme yok).
- `public/backgrounds/ion-ikili-karadelik-desktop.webp` (2743×1543, WebP q90, ~74 KB), `public/backgrounds/ion-ikili-karadelik-mobile.webp` (ortada 868×1543 dikey kesit, ~40 KB).

| Dosya | Kaynak / kredi | Lisans |
|---|---|---|
| `ion-ikili-karadelik-desktop.webp`, `ion-ikili-karadelik-mobile.webp` | NASA's Goddard Space Flight Center/Scott Noble; simulation data, d'Ascoli et al. 2018 | NASA içeriği ABD'de genelde telif kapsamında değildir ([NASA görsel ve medya kullanım kuralları](https://www.nasa.gov/nasa-brand-center/images-and-media/)); NASA logosu kullanılmaz ve NASA'nın onayı ima edilmez. Kredi satırı yazılması önerilir. |

### Animasyon (sahne `components/sceneBinary.ts`)
Geometri görselden ölçüldü: disk merkezi (1371, 771) px, eğik disk elips (eksen oranı ~0,41, büyük eksen yatay); küçük disklerin merkezi (1265, 660) ve (1460, 815) px, karanlık delikler ~50-55 px.
- **Gaz diski döner (akış katmanı):** ortak disk kendi eğik düzleminde Kepler hızlarıyla, saat yönünün tersine döner (sarmal kollar geride kalır); iki küçük disk kendi merkezleri çevresinde daha hızlı girdap yapar. Deliklerin içi ve kenar çizgileri yerinde kalır.
- **Işık:** küçük disklerde sırayla atan nabız, diskte dolaşan parlak bölgeler, boş uzayda sönük yıldızlar, seyrek kayan yıldız.

## Yörüngeden Gezegen — `sceneEarth.ts`

Elimizdeki görseller arasından WAF/ONE diline en uyan dördü seçildi; 2. seçenek yörüngeden gezegen.

### Görsel
Kullanıcının yüklediği gezegen görseli: sol üstten aydınlanan, gece tarafı sağ altta kalan büyük bir gezegen ve solda küçük bir ay (3840×2160).
- `public/backgrounds/ion-yorunge-desktop.webp` (3840×2160), `public/backgrounds/ion-yorunge-mobile.webp` (logo ekseninde 1215×2160 dikey kesit, 1080×1920).
- Orijinal JPG siteye dahil değil: `Web/ARKAPLAN-GORSELLER/secenek2-gezegen-orijinal.jpg`.

| Dosya | Kaynak | Lisans |
|---|---|---|
| `ion-yorunge-desktop.webp`, `ion-yorunge-mobile.webp` | Kullanıcı tarafından sağlandı. Orijinal dosya adı `wallpapersden.com_k-planet-earth_3840x2160.jpg`; bir duvar kâğıdı sitesinden (wallpapersden.com) indirilmiş. Sanatçısı bilinmiyor. | **Belirsiz.** Duvar kâğıdı siteleri genellikle kullanım izni vermez. Canlıya almadan önce kaynağı bulunup izin doğrulanmalı ya da lisansı açık bir görselle değiştirilmeli. |

### Animasyon (sahne `components/sceneEarth.ts`)
Gezegen görselde hafif elips: kenardan 183 noktaya oturtuldu (ortalama sapma ~2,4 px): merkez (2570.8, 1331.6) px, yarı eksenler 945.2 / 911.8 px, büyük eksen 20.3° eğik. Güneş yönü, gündüz/gece sınırı görseldekiyle örtüşecek biçimde ölçüldü.
- **Bulutlar akar (akış katmanı):** gündüz tarafında görselin kendi bulutları gezegenin dönüşüyle yavaşça kayar (kenara ve gece tarafına dokunulmaz).
- **Işık:** gece tarafında titreşen şehir ışıkları (kenarda yumuşakça söner) ve ION mavisi düğümler, bulut içi şimşekler, aydınlık kenarda doğan güneşin ışın patlaması, eğik yörüngelerde dönen beş uydu ışığı (gezegenin arkasına geçince gizlenir; yörünge çizgisi, iz ya da halka yok), yıldız parıltısı, ay ışıltısı, kayan yıldız.
- Kuzey ışıkları, mavi atmosfer aurası, veri yayları, yörünge çizgileri, uydu izleri ve sinyal halkaları kullanıcı isteğiyle kaldırıldı.
- Logonun arkasında hafif karartma (aydınlık bulutların önünde okunurluk).

## Yörüngeden Gezegen, önceki sürüm (yalnızca ışık katmanı) — `EarthWatchBackground.tsx`

### Görsel
Kullanıcının yüklediği gezegen görseli: sol üstten aydınlanan, gece tarafı sağ altta kalan büyük bir gezegen ve solda küçük bir ay (3840×2160).
- `public/backgrounds/ion-yorunge-desktop.webp`: 3840×2160, WebP q88 (~204 KB).
- `public/backgrounds/ion-yorunge-mobile.webp`: logo ekseninde 1215×2160 dikey kesit, 1080×1920, WebP q86 (~96 KB).
- Orijinal JPG siteye dahil değil: `Web/ARKAPLAN-GORSELLER/secenek2-gezegen-orijinal.jpg`.

| Dosya | Kaynak | Lisans |
|---|---|---|
| `ion-yorunge-desktop.webp`, `ion-yorunge-mobile.webp` | Kullanıcı tarafından sağlandı. Orijinal dosya adı `wallpapersden.com_k-planet-earth_3840x2160.jpg`; bir duvar kâğıdı sitesinden (wallpapersden.com) indirilmiş. Sanatçısı bilinmiyor. | **Belirsiz.** Duvar kâğıdı siteleri genellikle kullanım izni vermez. Canlıya almadan önce kaynağı bulunup izin doğrulanmalı ya da lisansı açık bir görselle değiştirilmeli. |

### Animasyon (`components/EarthWatchBackground.tsx`, shader `components/earthWatchShader.ts`)
Görsel sabittir: büyümez, kaymaz. Gezegen görselde tam daire değil, hafif elipstir. Kenarından 183 noktaya elips oturtuldu (ortalama sapma ~2,4 px): merkez (2570.8, 1331.6) px, yarı eksenler 945.2 / 911.8 px, büyük eksen 20.3° eğik. Shader ve uydu katmanı aynı elipsi kullanır. Güneş yönü, gündüz/gece sınırı görseldekiyle örtüşecek biçimde ölçüldü.

**Netlik:** görseli WebGL değil tarayıcı çizer (`<img>`, tam çözünürlük). Shader yalnızca siyah zemin üzerine ışık efektlerini üretir ve tuval CSS `mix-blend-mode: screen` ile görselin üstüne biner. Performans için efekt çözünürlüğü düşse bile görsel her ekranda keskin kalır.

**Ekran oranları:** yatay ekranlar (masaüstü, ultra geniş, yatay tablet) 3840×2160 görseli; dikey ekranlar (telefon, dikey tablet) `(orientation: portrait)` ile dikey kesiti alır. Masaüstü 1440×900, ultra geniş 2560×1080, yatay tablet 1024×768, dikey tablet 820×1180 ve telefon 390×844 ekranlarında denendi.

**WebGL katmanı (görselin kendi ışığı):**
- **Şehir ışıkları:** gece tarafında kıtalara ve kümelere dağılmış altın rengi ışıklar, tek tek titreşir. Aralarında yanıp sönen ION mavisi düğümler var.
- **Şimşek:** gece tarafındaki bulutlarda rastgele yerlerde çift çakan şimşekler.
- **Doğan güneş:** gezegenin aydınlık kenarında (logonun üstünde) yavaşça dönen ışınlar, parlak çekirdek ve yatay mavi çizgiyle nabız gibi atan güneş patlaması.
- **Gündüz tarafı:** bulutlarda hafif ışık akışı.
- **Uzay:** görseldeki yıldızlar parıldar, boş uzaya sönük yeni yıldızlar eklenir, ay hafifçe ışıldar, ara sıra kayan yıldız geçer.

**2B katman (uydular):**
- **Uydular:** gezegenin çevresinde üç eğik yörüngede, farklı hız ve yönlerde dönen beş uydu ışığı; yanıp sönen seyir ışıkları var. Gezegenin arkasına geçince kaybolurlar. Yörünge çizgisi, iz ya da halka çizilmez.
- Kuzey ışıkları, gezegen çevresindeki mavi atmosfer aurası, veri yayları, yörünge çizgileri, uydu izleri ve sinyal halkaları kullanıcı isteğiyle kaldırıldı.
- Şehir ışıkları gezegenin dış halkasında yumuşakça söner: kürenin kenarında perspektifle sıkışan ışıklar kenar boyunca çizgi gibi görünmesin. Gezegenin kenar görünümü görselin kendisidir.
- Logonun arkasında hafif bir karartma var (aydınlık bulutların önünde okunurluk). Kaydırınca arka plan en fazla %45 kararır.

#### Performans ve yedekler
- WebGL, 60 fps hedefli. Çözünürlük cihaz piksel oranına göre (en fazla 2x, en fazla ~2,6 MP). Kare hızı tutmazsa önce çözünürlük yarıya kadar iner, sonra 30 fps'e geçilir. Sekme gizliyken çizim durur.
- Görsel hemen gösterilir, animasyon yüklenince üstüne yumuşakça geçer. `prefers-reduced-motion` açıksa ya da WebGL yoksa yalnızca görsel gösterilir.

## Reaktör Tüneli (kaydırmayla çalışır) — `CoreTunnelBackground.tsx`


### Fikir
Reaktör çekirdeğine uzanan, on iki yüzlü kesitli uzun bir erişim tünelinin eksenindeyiz. Tünel belirli aralıklarla yapısal kaburgalarla bölünür; her kaburganın iç yüzünde parçalı bir ışık şeridi vardır. Duvarlar iki kademeli panellerle kaplıdır ve aralarda küçük durum ışıkları yanar. Köşe kanallarında ışık derinliğe doğru akar. Altta ızgaralı bir yürüme yolu ve kenar kılavuz ışıkları, üst köşelerde kelepçeli iki boru hattı bulunur. Tünelin sonunda uzak, sönük bir çekirdek parıltısı vardır.

Kaybolma noktası logonun tam arkasındadır. Sis sayesinde orası koyu kalır, yakındaki kaburgalar da logoyu çerçeveler.

Her şey `components/coreTunnelShader.ts` içinde gerçek zamanlı WebGL ile çizilir. Kesişim analitiktir, raymarch kullanılmaz: kamera eksende olduğu için ışının çarptığı yüz, kaburga yüzleri, zemin ve borular doğrudan hesaplanır. Bu yüzden mobilde de ucuzdur.

### Kaydırma (`components/CoreTunnelBackground.tsx`)
Kamera **sabit bakar**. Kaydırma tüneli "çalıştırır":

| Ne | Nasıl |
|---|---|
| Akış (volan) | Her kaydırma tünele hız verir; kaburgalar kameranın yanından akıp geçer. Kaydırma durunca yavaşça rölanti akışına iner. Yukarı kaydırma tüneli geri akıtır. |
| Güç dalgası | Kaydırma hızı şeritleri, kanal ve kılavuz ışıklarını ve uzaktaki çekirdeği parlatır. Kaburgadan kaburgaya ilerleyen enerji darbeleri hızlanır. Hızlı yükselir, yavaş söner. |
| Taban güç | Sayfanın ilk %45'inde tünelin taban parlaklığı artar. |

- Görsel hiçbir zaman büyütülüp küçültülmez; tünel sağa sola yatmaz, hep düz durur.
- Hero'dan sonra arka plan en fazla %42 kararır.
- Önceki sürümdeki tekerlek parlaması (`ScrollGlow`) bu seçenekte kaldırıldı; yerini tünelin kendi güç dalgası aldı.
- Geliştirme modunda test için `window.__tunnelAt = 0..1` ilerlemeyi, `window.__tunnelSpeed = 6` akış hızını sabitler.

### Performans ve yedekler
- Çizim çözünürlüğü kare süresine göre kendini ayarlar (0,35–1). Tarayıcının kısıtladığı kareler yavaşlık sayılmaz. Sekme gizliyken çizim durur.
- Sahne hazır olana kadar `public/backgrounds/ion-tunel-desktop.webp` (3840×2160) / `ion-tunel-mobile.webp` (1080×1920) gösterilir. Bu görseller aynı shader'dan, aynı kamerayla çizilmiştir (2x2 örnekleme, ardından bloom, vinyet ve gren). `prefers-reduced-motion` açıksa ya da WebGL yoksa yalnızca bu görsel kullanılır.
- **Yeniden üretim:** `node ARKAPLAN-URETIM/server.mjs 4030` → `http://localhost:4030/t` (`genT.html`) → `genT(3840,2160,'ion-tunel-4k.png',{fov:.42},128,2)` ve `genT(1080,1920,'ion-tunel-mobil.png',{fov:.546},128,2)`. Ardından `python ARKAPLAN-URETIM/post.py cikti/<giriş>.png cikti/<çıkış>.png` ve q86 WebP. Not: `genT.html` içindeki shader, `coreTunnelShader.ts`'nin kopyasıdır; shader değişirse yeniden kopyalanmalıdır.
- **Lisans:** ION'a ait özgün çalışma; üçüncü taraf hakkı yok.

### Daha önceki tasarımlar
Dosyalar duruyor; dönmek için `components/HeroSection.tsx` içindeki bileşeni değiştirmek yeterli:
- Galakside kara delik: `GalaxyHoleBackground.tsx`, `ion-galaksi-*.webp`. **Lisans DOĞRULANMADI:** kaynak görsel (`1354208.jpeg`) bir duvar kâğıdı sitesinden geliyor; canlı, ticari bir sitede kullanmadan önce sahibinden lisans alınmalı.
- Yörüngeden gece Dünya (NASA Black Marble'dan üretildi): `OrbitEarthBackground.tsx`, `ion-orbit-*.webp`.
