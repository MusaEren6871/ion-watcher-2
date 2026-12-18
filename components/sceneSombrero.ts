/**
 * Sahne: Sombrero Galaksisi, M104 (NASA and The Hubble Heritage Team (STScI/AURA), Hubble, 2003).
 * Kenardan görülen galaksi: parlak çekirdek ve hale, önünden geçen koyu toz şeridi; siyah fonda, tam ortada.
 * Asıl görsel 11472x6429; çekirdeği ortalayan 11429x6429 (16:9) kesit 3840x2160'a küçültüldü (çok net).
 * Ölçüler bu ölçekte: çekirdek (1914, 1070) px; disk ~6-7° sağa aşağı eğik.
 *  - akış katmanı kullanılmaz: toz şeridindeki ince ayrıntı akıtılınca yumuşuyordu. Görsel her yerde
 *    tarayıcının çizdiği tam çözünürlükte, net kalır.
 *  - ışık (yalnızca görselin kendi ışığından, çok hafif): çekirdeğin ve halenin yavaş nefes alması,
 *    yıldızların parıltısı, seyrek kayan yıldız
 */

import { PM_PRELUDE } from "@/components/photoMotion";
import type { Scene } from "@/components/PhotoMotionBackground";

const FRAG = PM_PRELUDE + `
const vec2 CORE = vec2(1914., 1070.);

vec4 flow(vec2 px, float t){ return vec4(0.); }

vec3 light(vec2 px, float t){
  vec3 c = img(px);
  vec3 fx = vec3(0.);
  vec2 d = px - CORE;
  float r = length(vec2(d.x, d.y*1.6));
  // çekirdek ve hale: yavaş nefes (6-7 sn)
  fx += c*(exp(-r/150.)*.22 + exp(-r/600.)*.05)*(.5 - .5*cos(t*.95));
  // yıldız parıltısı
  float st = starMask(px, .04, .2);
  vec2 cell = floor(px/8.);
  float tw = .5 + .5*sin(t*(.7 + 2.*h21(cell)) + 6.283*h21(cell + 7.7));
  fx += c*st*1.4*tw*tw*tw;
  // kayan yıldız (yalnızca karanlık gökte)
  fx += vec3(.8, .9, 1.)*meteor(vec2(gS.x*gCa, gS.y), gCa, t, 11., .45)*step(lum(c), .06);
  return fx;
}
`;

export const SCENE: Scene = {
  name: "Sombrero Galaksisi",
  desktop: "/backgrounds/ion-sombrero-desktop.webp",
  mobile: "/backgrounds/ion-sombrero-mobile.webp",
  imgW: 3840,
  imgH: 2160,
  cropDesktop: [0, 0, 3840, 2160],
  cropMobile: [1306.3, 0, 1214.9, 2160],
  frag: FRAG,
  logoDim: "radial-gradient(ellipse 20% 30% at 50% 50%, rgba(2,3,8,0.42) 0%, rgba(2,3,8,0.18) 60%, transparent 100%)",
};
