/**
 * Sahne: İkili Süper Kütleli Kara Delik (NASA Goddard simülasyonu, 4K kareden 2743x1543 kesit).
 * Birleşmeye 40 tur kalmış iki kara delik ve çevrelerindeki gaz diski; renkleri ION mavisine yakın.
 * Geometri görselden ölçüldü: disk merkezi (1371, 771) px, disk 72° eğik görüldüğü için elips (eksen oranı
 * ~0,4, büyük eksen yatay). İki küçük disk (1265, 660) ve (1460, 815) px.
 *  - akış: çevredeki gaz diski kendi eğik düzleminde Kepler hızlarıyla döner (içeride hızlı); iki küçük disk
 *    kendi merkezleri çevresinde daha hızlı girdap yapar. Karanlık deliklere ve kenar çizgilerine dokunulmaz.
 *  - ışık: küçük disklerde sırayla atan nabız, diskte dolaşan parlak bölgeler, sönük yıldızlar, seyrek kayan yıldız
 */

import { PM_PRELUDE } from "@/components/photoMotion";
import type { Scene } from "@/components/PhotoMotionBackground";

const FRAG = PM_PRELUDE + `
const vec2 C = vec2(1371., 771.);
const float Q = .41;                  // eğik diskin eksen oranı
const vec2 B1 = vec2(1265., 660.);   // küçük disklerin merkezi (karanlık delik ~50-55 px)
const vec2 B2 = vec2(1460., 815.);

// eğik disk koordinatı: R (disk düzleminde yarıçap), th (açı)
vec2 diskRT(vec2 px){
  vec2 d = px - C;
  return vec2(length(vec2(d.x, d.y/Q)), atan(d.y/Q, d.x));
}

vec2 swirl(vec2 px, vec2 b){
  vec2 d = px - b;
  float r = length(d);
  return vec2(d.y, -d.x)/max(r, 1.)*46.*smoothstep(58., 90., r)*exp(-pow(r/175., 2.));
}

vec4 flow(vec2 px, float t){
  vec2 rt = diskRT(px);
  float R = rt.x, th = rt.y;
  float m = smoothstep(2200., 1750., R);
  if (m <= 0.) return vec4(0.);
  // saat yönünün tersine dönüş (sarmal kollar geride kalır)
  vec2 v = -vec2(-sin(th), Q*cos(th))*350./sqrt(max(R, 220.));
  // küçük diskler
  v += swirl(px, B1) + swirl(px, B2);
  // deliklerin içi ve kenar çizgisi yerinde kalır
  v *= smoothstep(55., 95., length(px - B1))*smoothstep(55., 95., length(px - B2));
  return vec4(flowImg(px, v, t, 4., n3(vec3(px/220., 7.3))), m);
}

vec3 light(vec2 px, float t){
  vec3 c = img(px);
  vec3 fx = vec3(0.);
  // küçük disklerde sırayla atan nabız
  float g1 = exp(-pow(length(px - B1)/120., 2.)), g2 = exp(-pow(length(px - B2)/120., 2.));
  fx += c*(g1*(.12 + .18*(.5 + .5*sin(t*1.3))) + g2*(.12 + .18*(.5 + .5*sin(t*1.3 + 3.14))));
  // diskte dolaşan parlak bölgeler
  vec2 rt = diskRT(px);
  float band = smoothstep(200., 400., rt.x)*smoothstep(1500., 900., rt.x);
  float hot = pow(.5 + .5*sin(rt.y*2. + t*.45 - rt.x*.004), 6.);
  fx += c*band*hot*.3;
  // sönük yıldızlar (yalnızca boş uzayda)
  vec2 sc = floor(px/11.);
  float on = step(.993, h21(sc + 3.3))*step(lum(c), .035);
  vec2 so = fract(px/11.) - .5 - (vec2(h21(sc), h21(sc + 1.7)) - .5)*.6;
  float tw = .5 + .5*sin(t*(.8 + 2.*h21(sc + 5.1)) + 6.283*h21(sc + 9.));
  fx += vec3(.8, .88, 1.)*on*exp(-dot(so, so)*70.)*tw*.5;
  // kayan yıldız
  fx += vec3(.8, .9, 1.)*meteor(vec2(gS.x*gCa, gS.y), gCa, t, 9., .55)*step(lum(c), .08);
  return fx;
}
`;

export const SCENE: Scene = {
  name: "İkili kara delik",
  desktop: "/backgrounds/ion-ikili-karadelik-desktop.webp",
  mobile: "/backgrounds/ion-ikili-karadelik-mobile.webp",
  imgW: 2743,
  imgH: 1543,
  cropDesktop: [0, 0, 2743, 1543],
  cropMobile: [937, 0, 868, 1543],
  frag: FRAG,
  logoDim: "radial-gradient(ellipse 18% 28% at 50% 48%, rgba(2,3,12,0.4) 0%, rgba(2,3,12,0.16) 60%, transparent 100%)",
};
