/**
 * Sahne: Okyanus gezegeni ("Ocean world", Javier Miranda / Unsplash, 3840x2160 3B render).
 * Mavi bir gezegen tam ortada, yanında küçük bir uydu; arkada koyu lacivert, yıldızlı gök. Renkleri ION mavisinde.
 * Ölçüler görselin kendi ölçeğinde (3840x2160): gezegen merkezi (1941.6, 1041.3) px, yarıçap 687.3 px
 * (aydınlık kenardan 86 noktaya oturtuldu, ortalama sapma <1 px); uydu merkezi (2350.6, 1434.9) px,
 * yarıçap 47.8 px (aydınlık kenarından oturtuldu), gezegenin gece tarafının önünde.
 *  - akış (tek örnek, çapraz geçiş yok, görsel net kalır):
 *    · okyanus akıntıları: gezegen yüzeyi yavaş, yerinde dalgalanır (birkaç piksel; kenara doğru sıfırlanır)
 *    · uydu yörüngede: 10° eğik, 1050 px yarıçaplı, ekrana göre ~70° eğik yörüngede 80 sn'de bir tur atar;
 *      önden geçerken gezegenin önünde, arkadan geçerken gezegenin arkasında kalır, yakındayken biraz büyür.
 *      Sayfa açıldığında görseldeki yerinde başlar; asıl yeri gece tarafının rengiyle örtülür.
 *  - ışık (çok hafif): atmosfer kenarının yavaş nefes alması, görseldeki yıldızların parıltısı, seyrek kayan yıldız
 *  - uzay yıldızları: gökyüzünün karanlık yerlerine ekran pikseli ölçeğinde keskin, farklı hızlarda parlayıp
 *    sönen (yanıp sönen) ince yıldızlar ve birkaç parlak yıldızda küçük dört kollu ışıltı (gezegenin, atmosferin ve
 *    uydunun önüne geçmez)
 */

import { PM_PRELUDE } from "@/components/photoMotion";
import type { Scene } from "@/components/PhotoMotionBackground";

const FRAG = PM_PRELUDE + `
const vec2 PC = vec2(1941.6, 1041.3);
const float PR = 687.3;
const vec2 M0 = vec2(2350.6, 1434.9);
const float MR = 47.8;
// yörünge: ekran düzleminde 10° dönük elips, yarıçap 1050, eğim cos i = .337; başlangıç açısı phi0
const float ORB = 1050.;
const float COSI = .337;
const float PHI0 = 1.1055;
const float TH = .17453;
const float PER = 80.;
const float SHARP = 1.1;

// keskin örnek: doku ekran boyutuna yakın olduğundan çift yeniden örnekleme yumuşatır; hafif keskinleştirme
vec3 imgS(vec2 p){
  vec2 tx = uImgSize*uCrop.zw/uTex;
  vec3 c = img(p);
  vec3 n = (img(p + vec2(tx.x, 0.)) + img(p - vec2(tx.x, 0.)) + img(p + vec2(0., tx.y)) + img(p - vec2(0., tx.y)))*.25;
  return clamp(c + SHARP*(c - n), 0., 1.);
}

// uydunun asıl yeri silinmiş görsel (yerine hemen dışındaki gece tarafı rengi)
vec3 base(vec2 p){
  vec2 d = p - M0;
  float l = length(d);
  if (l < MR + 5.) return img(M0 + d/max(l, .001)*(MR + 10.));
  return imgS(p);
}

vec2 moonAt(float ph){
  vec2 e = vec2(ORB*cos(ph), ORB*sin(ph)*COSI);
  return PC + vec2(e.x*cos(TH) - e.y*sin(TH), e.x*sin(TH) + e.y*cos(TH));
}

// Uzay yıldızları: görselin yıldızlarının arasına ince, ekran pikseli ölçeğinde keskin yıldızlar.
// Asıl görsel pikseli ızgarasında üretilir (her ekranda aynı yerde); parlaklık dağılımı dik (çoğu sönük).
float starsAt(vec2 px, float t, float cs, float dens, float k){
  vec2 id = floor(px/cs);
  float h = h21(id + k);
  if (h > dens) return 0.;
  vec2 sp = (id + .25 + .5*vec2(h21(id + k + 3.1), h21(id + k + 7.3)))*cs;
  float dd = length(px - sp)*uK;            // ekran pikseli
  float b = pow(h21(id + k + 11.9), 3.);     // çoğu sönük, azı parlak
  // yanıp sönme: her yıldız kendi hızında tamamen kararıp yeniden parlar
  float rate = .7 + 2.3*h21(id + k + 5.5);
  float tw = smoothstep(.25, .95, .5 + .5*sin(t*rate + 6.283*h21(id + k + 9.1)));
  return (exp(-dd*dd/.55)*(.25 + .75*b) + exp(-dd*dd/4.)*.12*b)*tw;
}

vec4 flow(vec2 px, float t){
  float r = length(px - PC)/PR;
  vec3 col = vec3(0.);
  float a = 0.;
  // okyanus akıntıları: yerinde, yavaş dalgalanma (tek örnek)
  if (r < 1.) {
    float fz = sqrt(max(1. - r*r, 0.));
    vec3 q = vec3(px/260., t*.045);
    vec2 d = (vec2(fbm3(q), fbm3(q + vec3(17.3, 5.1, 0.))) - .5)*16.*fz;
    col = base(px + d);
    a = smoothstep(.995, .975, r);
  }
  // uydunun asıl yeri
  float l0 = length(px - M0);
  if (l0 < MR + 6.) { col = base(px); a = 1.; }
  // yörüngedeki uydu
  float ph = PHI0 + 6.2832*(t - 6.)/PER;
  vec2 M = moonAt(ph);
  float sc = 1. + .12*(sin(ph) - sin(PHI0));
  float lm = length(px - M);
  float inM = smoothstep(MR*sc + .8, MR*sc - .8, lm);
  float front = step(0., sin(ph));
  inM *= max(front, smoothstep(1., 1.004, r));
  if (inM > 0.) {
    col = mix(col*a, imgS(M0 + (px - M)/sc), inM)/max(mix(a, 1., inM), .001);
    a = mix(a, 1., inM);
  }
  return vec4(col, a);
}

vec3 light(vec2 px, float t){
  vec3 c = img(px);
  vec3 fx = vec3(0.);
  float r = length(px - PC)/PR;
  // atmosfer kenarı: çok hafif, yavaş nefes (~8 sn)
  float rim = exp(-pow((r - 1.)/.035, 2.));
  fx += c*rim*.12*(.5 - .5*cos(t*.8));
  // yıldız parıltısı (gezegenin dışında)
  float outside = smoothstep(1.02, 1.06, r);
  float st = starMask(px, .04, .2)*outside;
  vec2 cell = floor(px/8.);
  float tw = smoothstep(.2, 1., .5 + .5*sin(t*(.8 + 2.4*h21(cell)) + 6.283*h21(cell + 7.7)));
  fx += c*st*2.6*tw;
  // uzay yıldızları (gezegenin ve atmosfer ışığının dışında, gökyüzünün karanlık yerlerinde; uydunun önüne geçmez)
  float sky = smoothstep(1.05, 1.12, r)*(1. - smoothstep(.12, .3, lum(c)));
  float ph = PHI0 + 6.2832*(t - 6.)/PER;
  vec2 M = moonAt(ph);
  float mR = MR*(1. + .12*(sin(ph) - sin(PHI0)));
  bool moonVis = sin(ph) >= 0. || r > 1.;  // akış katmanıyla aynı görünürlük
  sky *= smoothstep(mR + 2., mR + 6., length(px - M));
  if (sky > 0.) {
    float s1 = starsAt(px, t, 34., .30, 0.);
    float s2 = starsAt(px, t, 90., .45, 50.);
    // birkaç parlak yıldız: küçük, ince dört kollu ışıltı
    vec2 id = floor(px/260.);
    float g = 0.;
    vec2 sp = (id + .3 + .4*vec2(h21(id + 93.1), h21(id + 97.3)))*260.;
    // merkezi uyduya yakın ışıltı hiç çizilmez (kolları uydunun üstüne taşmasın)
    if (h21(id + 90.) < .22 && (!moonVis || length(sp - M) > mR + 14./uK)) {
      vec2 dv = (px - sp)*uK;
      float tw = smoothstep(.15, .95, .5 + .5*sin(t*(.6 + 1.2*h21(id + 95.5)) + 6.283*h21(id + 99.1)));
      float core = exp(-dot(dv, dv)/.9);
      float arms = (exp(-dv.y*dv.y/.18)*exp(-abs(dv.x)/2.6) + exp(-dv.x*dv.x/.18)*exp(-abs(dv.y)/2.6))*.55;
      g = (core + arms)*tw;
    }
    fx += vec3(.78, .88, 1.)*(s1*.9 + s2*1.2 + g*1.2)*sky;
  }
  // kayan yıldız (yalnızca karanlık gökte)
  fx += vec3(.75, .88, 1.)*meteor(vec2(gS.x*gCa, gS.y), gCa, t, 11., .45)*step(lum(c), .08)*outside;
  // uydu görünürken önündeki hiçbir ışık (yıldız, kayan yıldız, kenar ışığı) üstüne binmez
  if (moonVis) fx *= smoothstep(mR + .5, mR + 2.5/uK + .5, length(px - M));
  return fx;
}
`;

export const SCENE: Scene = {
  name: "Okyanus Gezegeni",
  desktop: "/backgrounds/ion-okyanus-desktop.webp",
  mobile: "/backgrounds/ion-okyanus-mobile.webp",
  imgW: 3840,
  imgH: 2160,
  cropDesktop: [0, 0, 3840, 2160],
  cropMobile: [1334, 0, 1215, 2160],
  frag: FRAG,
  // çok geniş ve kareye yakın ekranlarda gezegenin aydınlık üst kenarı görünsün
  focus: [0.5, 0.28],
  logoDim: "radial-gradient(ellipse 18% 28% at 50% 48%, rgba(2,4,12,0.34) 0%, rgba(2,4,12,0.14) 60%, transparent 100%)",
};
