/**
 * Sahne: Okyanus gezegeni ("Ocean world", Javier Miranda / Unsplash, 3840x2160 3B render).
 * Mavi bir gezegen tam ortada, yanında küçük bir uydu; arkada koyu lacivert, yıldızlı gök. Renkleri ION mavisinde.
 * Ölçüler görselin kendi ölçeğinde (3840x2160): gezegen merkezi (1941.6, 1041.3) px, yarıçap 687.3 px
 * (aydınlık kenardan 86 noktaya oturtuldu, ortalama sapma <1 px); uydu ~(2331, 1399) px.
 *  - akış katmanı kullanılmaz: görsel her yerde tarayıcının çizdiği tam çözünürlükte, net kalır
 *  - ışık (çok hafif, yalnızca görselin kendi ışığından): gezegenin atmosfer kenarının yavaş nefes alması,
 *    yıldızların parıltısı, seyrek kayan yıldız
 */

import { PM_PRELUDE } from "@/components/photoMotion";
import type { Scene } from "@/components/PhotoMotionBackground";

const FRAG = PM_PRELUDE + `
const vec2 PC = vec2(1941.6, 1041.3);
const float PR = 687.3;

vec4 flow(vec2 px, float t){ return vec4(0.); }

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
  float tw = .5 + .5*sin(t*(.7 + 2.*h21(cell)) + 6.283*h21(cell + 7.7));
  fx += c*st*1.5*tw*tw*tw;
  // kayan yıldız (yalnızca karanlık gökte)
  fx += vec3(.75, .88, 1.)*meteor(vec2(gS.x*gCa, gS.y), gCa, t, 11., .45)*step(lum(c), .08)*outside;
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
  logoDim: "radial-gradient(ellipse 18% 28% at 50% 48%, rgba(2,4,12,0.34) 0%, rgba(2,4,12,0.14) 60%, transparent 100%)",
};
