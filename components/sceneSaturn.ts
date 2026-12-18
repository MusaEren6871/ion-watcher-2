/**
 * Sahne: Satürn, arkadan aydınlık ("The Day the Earth Smiled", NASA/JPL-Caltech/SSI, Cassini, 2013).
 * Güneş gezegenin arkasında: karanlık gezegenin ince parlak kenarı, halkalar ve dışta mavi E halkası.
 * Asıl görsel 9000x3500; Satürn'ü ortalayan 6222x3500 kesit 3840x2160'a küçültüldü. Ölçüler bu ölçekte:
 * gezegen elipsi merkez (1918.5, 1171.8) px, yarı eksenler 519.8 / 468.1 px (kenardan 98 noktaya oturtuldu,
 * ortalama sapma ~1 px); halka düzlemi aynı merkezde, eksen oranı ~0,32; ana halkalar ~600-1230 px,
 * E halkası ~2300 px'e kadar.
 *  - akış: halkalar ve E halkası kendi düzleminde Kepler hızlarıyla döner (içeride hızlı); gezegene ve
 *    yıldızlara dokunulmaz
 *  - ışık: gezegenin parlak kenarında yavaş nabız, halkalar boyunca dolaşan ışık, E halkasının nefes alması,
 *    yıldızların (ve görseldeki uzak Dünya noktasının) parıltısı, seyrek kayan yıldız
 */

import { PM_PRELUDE } from "@/components/photoMotion";
import type { Scene } from "@/components/PhotoMotionBackground";

const FRAG = PM_PRELUDE + `
const vec2 PC = vec2(1918.5, 1171.8);
const vec2 PAB = vec2(519.8, 468.1);
const float Q = .3186;

// halka düzlemi: R (düzlemdeki yarıçap), th (açı)
vec2 ringRT(vec2 px){
  vec2 d = px - PC;
  return vec2(length(vec2(d.x, d.y/Q)), atan(d.y/Q, d.x));
}
float planetR(vec2 px){ return length((px - PC)/PAB); }

vec4 flow(vec2 px, float t){
  float rp = planetR(px);
  vec2 rt = ringRT(px);
  float R = rt.x, th = rt.y;
  float m = smoothstep(1.015, 1.05, rp)*smoothstep(560., 640., R)*smoothstep(2700., 2350., R);
  m *= 1. - starMask(px, .04, .15);
  if (m <= 0.) return vec4(0.);
  vec2 v = vec2(-sin(th), Q*cos(th))*370./sqrt(max(R, 600.));
  return vec4(flowImg(px, v, t, 4., n3(vec3(px/300., 1.3))), m);
}

vec3 light(vec2 px, float t){
  vec3 c = img(px);
  vec3 fx = vec3(0.);
  float rp = planetR(px);
  vec2 rt = ringRT(px);
  float R = rt.x, th = rt.y;
  float outside = smoothstep(1.01, 1.04, rp);
  // gezegenin ince parlak kenarı: yavaş nabız
  fx += c*exp(-pow((rp - 1.)/.008, 2.))*(.3 + .45*(.5 + .5*sin(t*.8)));
  // halkalar boyunca dolaşan ışık
  float rings = smoothstep(600., 700., R)*smoothstep(1240., 1180., R)*outside;
  float hot = pow(.5 + .5*cos(th - t*.3), 30.);
  fx += c*rings*(hot*.6 + .04*(.5 + .5*sin(R*.06 - t*1.2)));
  // E halkasının nefes alması
  fx += c*smoothstep(1250., 1500., R)*smoothstep(2700., 2100., R)*(.08 + .09*sin(t*.5 + th*2.));
  // yıldız parıltısı
  float st = starMask(px, .04, .2)*outside;
  vec2 cell = floor(px/8.);
  float tw = .5 + .5*sin(t*(.7 + 2.*h21(cell)) + 6.283*h21(cell + 7.7));
  fx += c*st*1.5*tw*tw*tw;
  // kayan yıldız
  fx += vec3(.8, .9, 1.)*meteor(vec2(gS.x*gCa, gS.y), gCa, t, 11., .45)*step(lum(c), .06);
  return fx;
}
`;

export const SCENE: Scene = {
  name: "Satürn",
  desktop: "/backgrounds/ion-saturn-desktop.webp",
  mobile: "/backgrounds/ion-saturn-mobile.webp",
  imgW: 3840,
  imgH: 2160,
  cropDesktop: [0, 0, 3840, 2160],
  cropMobile: [1311.6, 0, 1215.3, 2160],
  frag: FRAG,
  logoDim: "radial-gradient(ellipse 18% 28% at 50% 50%, rgba(2,3,8,0.3) 0%, rgba(2,3,8,0.12) 60%, transparent 100%)",
};
