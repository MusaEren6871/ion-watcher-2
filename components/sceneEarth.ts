/**
 * Sahne: Yörüngeden Gezegen (kullanıcı görseli, 3840x2160). Görsel sabit, gezegen canlı.
 * Gezegen görselde hafif elips: kenardan 183 noktaya oturtuldu (ortalama sapma ~2,4 px):
 * merkez (2570.8, 1331.6) px, yarı eksenler 945.2 / 911.8 px, büyük eksen 20.3° eğik.
 * Güneş sol üstten, hafif arkadan (gündüz/gece sınırı görseldekiyle örtüşecek biçimde ölçüldü). Ay (672, 657) px.
 *  - akış: gündüz tarafında bulutlar gezegenin dönüşüyle yavaşça kayar (görselin kendi bulutları)
 *  - ışık: gece tarafında titreşen şehir ışıkları ve bulut içi şimşekler, kenarda doğan güneşin ışın
 *    patlaması, eğik yörüngelerde dönen beş uydu ışığı (gezegenin arkasına geçince gizlenir; çizgi ya da iz
 *    yok), yıldız parıltısı, ay ışıltısı, kayan yıldız
 */

import { PM_PRELUDE } from "@/components/photoMotion";
import type { Scene } from "@/components/PhotoMotionBackground";

const FRAG = PM_PRELUDE + `
const vec2 EC = vec2(2570.8, 1331.6);        // gezegen elipsi
const float EA = 945.2, EB = 911.8;
const vec2 E1 = vec2(.9377, .3476), E2 = vec2(-.3476, .9377);
const vec3 L = vec3(-.4652, .8714, -.1140);   // güneş yönü (x sağ, y yukarı, z bize)
const vec2 MOON = vec2(672., 657.);
const vec3 AXIS = vec3(.26, .965, 0.);        // gezegenin dönme ekseni (ekranda hafif eğik)

// görsel pikseli -> birim daire (y aşağı) ve geri
vec2 toP(vec2 px){ vec2 d = px - EC; return E1*(dot(d, E1)/EA) + E2*(dot(d, E2)/EB); }
vec2 pVecToPx(vec2 v){ return E1*(dot(v, E1)*EA) + E2*(dot(v, E2)*EB); }

vec4 flow(vec2 px, float t){
  vec2 p = toP(px);
  float r = length(p);
  if (r > .985) return vec4(0.);
  float z = sqrt(1. - r*r);
  vec3 n = vec3(p.x, -p.y, z);
  float m = smoothstep(-.1, .25, dot(n, L))*smoothstep(.985, .93, r);
  if (m <= 0.) return vec4(0.);
  // dönüşle kayan bulutlar: küre üzerinde hız (ekseni çevreleyen), ekrana izdüşümü
  vec3 v3 = cross(AXIS, n)*.0068;
  vec2 v = pVecToPx(vec2(v3.x, -v3.y));
  return vec4(flowImg(px, v, t, 5., n3(vec3(px/300., 2.3))), m);
}

// uydu ışığı (yörünge r, düzlem normali n, açısal hız w, evre ph)
vec3 sat(vec2 p, float rr, vec3 nn, float w, float ph, float t, float u){
  vec3 nu = normalize(nn);
  vec3 a = normalize(cross(nu, vec3(0., 0., 1.)));
  vec3 b = cross(nu, a);
  float ang = ph + t*w;
  vec3 P = rr*(cos(ang)*a + sin(ang)*b);
  vec2 sp = vec2(P.x, -P.y);
  if (P.z < 0. && dot(sp, sp) < 1.) return vec3(0.);
  float d = length(pVecToPx(p - sp))*uK;   // tuval pikseli
  float lw = max(1., u/600.);
  float glow = exp(-d*d/(2.*pow(u*.022, 2.)))*.32;
  float core = smoothstep(lw*2.2, lw*1.1, d);
  vec2 bo = pVecToPx(p - sp)*uK - vec2(lw*4., 0.);
  float blink = step(.6, sin(t*5. + ph*3.))*smoothstep(lw*1.7, lw*.8, length(bo));
  return vec3(.55, .92, 1.)*glow + vec3(1.)*core*.95 + vec3(.2, .86, 1.)*blink*.9;
}

vec3 light(vec2 px, float t){
  vec3 c = img(px);
  vec3 fx = vec3(0.);
  vec2 p = toP(px);
  float r = length(p);
  vec2 sd = normalize(vec2(L.x, -L.y));          // güneşin ekrandaki yönü (y aşağı)

  if (r > 1.01) {
    // yıldız parıltısı (görseldeki yıldızlar yerinde parlar)
    float st = starMask(px, .02, .14);
    vec2 cell = floor(px/8.);
    float tw = .5 + .5*sin(t*(.7 + 2.*h21(cell)) + 6.283*h21(cell + 7.7));
    fx += c*st*1.9*tw*tw*tw;
    // çok sönük yeni yıldızlar
    vec2 sc = floor(px/14.);
    float on = step(.992, h21(sc + 3.3));
    vec2 so = fract(px/14.) - .5 - (vec2(h21(sc), h21(sc + 1.7)) - .5)*.6;
    float tw2 = .5 + .5*sin(t*(1. + 2.*h21(sc + 5.1)) + 6.283*h21(sc + 9.));
    fx += vec3(.75, .85, 1.)*on*exp(-dot(so, so)*60.)*tw2*.55;
  }

  if (r < 1.) {
    float z = sqrt(1. - r*r);
    vec3 n = vec3(p.x, -p.y, z);
    float ndl = dot(n, L);
    float night = smoothstep(.04, -.2, ndl);
    // gece: şehir ışıkları (kıta maskesi + kümelenmiş noktalar)
    float land = smoothstep(.5, .6, fbm4(n*4. + 1.7));
    vec3 g = n*90.;
    vec3 id = floor(g);
    vec3 fo = fract(g) - .5 - (vec3(h31(id), h31(id + 3.1), h31(id + 7.7)) - .5)*.6;
    float dens = smoothstep(.42, .78, fbm3(n*16. + 4.2));
    float pt = exp(-dot(fo, fo)*16.)*step(h31(id + 1.3), .2 + .55*dens)*(.35 + .65*h31(id + 2.2))*(.25 + .75*dens);
    float glow = dens*dens*.4;
    float fl = .8 + .2*sin(t*(2. + 4.*h31(id + 9.9)) + 6.283*h31(id));
    vec3 city = vec3(1., .76, .42)*(pt*1.6*fl + glow*.45);
    city += vec3(.2, .86, 1.)*pt*step(h31(id + 5.5), .12)*1.4*(.5 + .5*sin(t*1.7 + h31(id)*20.)); // ION mavisi düğümler
    // kenara doğru yumuşakça söner (kürenin kenarında perspektifle sıkışan ışıklar çizgi gibi görünmesin)
    fx += city*land*night*smoothstep(.15, .55, z);
    // gece tarafında bulut içi şimşek
    const float LP = .9;
    float lk = floor(t/LP), llt = t - lk*LP;
    vec2 rp = (vec2(h21(vec2(lk, 1.3)), h21(vec2(lk, 2.9)))*2. - 1.)*.85;
    if (dot(rp, rp) < .8 && h21(vec2(lk, 7.1)) < .55) {
      vec3 n0 = vec3(rp.x, -rp.y, sqrt(1. - dot(rp, rp)));
      if (dot(n0, L) < -.12) {
        float env = exp(-llt*16.) + .7*exp(-max(llt - .14, 0.)*22.)*step(.14, llt);
        vec2 dl = p - rp;
        fx += vec3(.72, .82, 1.)*exp(-dot(dl, dl)/.0045)*env*.9;
      }
    }
  }

  // kenarda doğan güneş: parıltı, ışınlar ve anamorfik çizgi
  vec2 dp = p - sd;
  float dd = length(dp);
  float pulse = .65 + .35*sin(t*.55) + .25*pow(.5 + .5*sin(t*.23), 12.);
  float ga = atan(dp.y, dp.x);
  float rays = pow(abs(cos(ga*3. + t*.04)), 60.) + .6*pow(abs(cos(ga*5. - t*.03 + .4)), 90.);
  vec3 sun = vec3(1., .96, .88)*exp(-dd*dd*120.)*1.3
           + vec3(.9, .95, 1.)*rays*exp(-dd*3.2)*.55
           + vec3(.35, .7, 1.)*exp(-pow(dp.y*55., 2.))*exp(-abs(dp.x)*1.4)*.6;
  fx += sun*pulse*smoothstep(.9, 1., r + .08);

  // uydular
  float u = EA*uK;
  fx += sat(p, 1.2, vec3(.18, .96, .22), .16, 0., t, u);
  fx += sat(p, 1.2, vec3(.18, .96, .22), .16, 2.827, t, u);
  fx += sat(p, 1.42, vec3(-.35, .88, .32), -.11, 1.7, t, u);
  fx += sat(p, 1.42, vec3(-.35, .88, .32), -.11, 4.3, t, u);
  fx += sat(p, 1.7, vec3(.5, .8, -.33), .075, 3.1, t, u);

  // ay ışıltısı
  vec2 dm = (px - MOON)/40.;
  fx += vec3(.8, .88, 1.)*exp(-dot(dm, dm)*.35)*.12*(.7 + .3*sin(t*1.1));

  // kayan yıldız
  fx += vec3(.8, .9, 1.)*meteor(vec2(gS.x*gCa, gS.y), gCa, t, 6.5, .75);
  return fx;
}
`;

export const SCENE: Scene = {
  name: "Yörüngeden gezegen",
  desktop: "/backgrounds/ion-yorunge-desktop.webp",
  mobile: "/backgrounds/ion-yorunge-mobile.webp",
  imgW: 3840,
  imgH: 2160,
  cropDesktop: [0, 0, 3840, 2160],
  cropMobile: [1350, 0, 1215, 2160],
  frag: FRAG,
  logoDim: "radial-gradient(ellipse 22% 34% at 50% 48%, rgba(2,4,10,0.38) 0%, rgba(2,4,10,0.18) 55%, transparent 100%)",
};
