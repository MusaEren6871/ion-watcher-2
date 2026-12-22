/**
 * Fotoğraf hareketi altyapısı (WAF / ONE sitelerindeki yöntemle aynı fikir):
 * görsel tarayıcı tarafından tam çözünürlükte, keskin çizilir; üstüne aynı shader'la iki WebGL katmanı biner.
 *  - Akış katmanı (uMode 0, normal karışım, önçarpımlı alfa): yalnızca hareket eden bölgede görselin KENDİ
 *    malzemesini akıtır (disk döner, galaksi kolları döner, bulutsu yükselir). Bölge dışında saydamdır.
 *  - Işık katmanı (uMode 1, CSS "screen" karışımı): yalnızca ışık ekler (yıldız parıltısı, parlama, ışıklar).
 * Her sahne `vec4 flow(vec2 px, float t)` (renk, örtme oranı) ve `vec3 light(vec2 px, float t)` yazar;
 * px asıl görselin pikselidir (y aşağı).
 */

export const PM_VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0., 1.); }
`;

export const PM_PRELUDE = `
precision highp float;
uniform sampler2D uImg;
uniform vec2 uRes;       // tuval (px)
uniform vec2 uTex;       // yüklenen doku (px)
uniform vec2 uPos;        // odak (object-position)
uniform vec4 uCrop;      // dokunun asıl görseldeki yeri (uv: x0, y0, w, h)
uniform vec2 uImgSize;   // asıl görsel (px)
uniform float uTime;
uniform float uK;        // asıl görsel pikseli başına tuval pikseli
uniform float uMode;     // 0: akış, 1: ışık

float h21(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float h31(vec3 p){ p = fract(p*.3183099 + .1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float n3(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z);
}
const mat3 RM = mat3(.00, .80, .60, -.80, .36, -.48, -.60, -.48, .64);
float fbm3(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 3; i++){ s += a*n3(p); p = RM*p*2.03; a *= .5; } return s/.875; }
float fbm4(vec3 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a*n3(p); p = RM*p*2.03; a *= .5; } return s/.9375; }
float lum(vec3 c){ return dot(c, vec3(.299, .587, .114)); }

// asıl görsel pikseli -> doku uv
vec2 toTuv(vec2 px){ return (px/uImgSize - uCrop.xy)/uCrop.zw; }
vec3 img(vec2 px){ return texture2D(uImg, toTuv(px)).rgb; }

// Akış haritası: görseli v (px/sn) yönünde akıt. İki evre çapraz geçişle döner, doku uzayıp kopmaz.
// ph: yerel evre kayması (atımı gizler), per: evre süresi (sn)
vec3 flowImg(vec2 px, vec2 v, float t, float per, float ph){
  // görselin kenarına doğru akış durur: dışarıdan örnek alınıp kenar çizgi çizgi sünmez
  vec2 tu = toTuv(px);
  vec2 e = min(tu, 1. - tu)*uImgSize*uCrop.zw;
  v *= smoothstep(0., 140., min(e.x, e.y));
  float p1 = fract(t/per + ph);
  float p2 = fract(t/per + ph + .5);
  float w1 = 1. - abs(2.*p1 - 1.);
  return img(px - v*(p1 - .5)*per)*w1 + img(px - v*(p2 - .5)*per)*(1. - w1);
}

// Görseldeki yıldızlar: çevresinden belirgin parlak nokta (0..1)
float starMask(vec2 px, float k0, float k1){
  vec2 tuv = toTuv(px);
  vec2 o = 2.6/uTex;
  float c = lum(texture2D(uImg, tuv).rgb);
  float n = lum(texture2D(uImg, tuv + vec2(o.x, 0.)).rgb) + lum(texture2D(uImg, tuv - vec2(o.x, 0.)).rgb)
          + lum(texture2D(uImg, tuv + vec2(0., o.y)).rgb) + lum(texture2D(uImg, tuv - vec2(0., o.y)).rgb);
  return smoothstep(k0, k1, c - n*.25);
}

// Kayan yıldız (ekran ölçeğinde ince). sv: ekran (en-boy düzeltilmiş), ca: en/boy
float meteor(vec2 sv, float ca, float t, float P, float chance){
  float kk = floor(t/P), lt = t - kk*P;
  if (lt > 1.1 || h21(vec2(kk, 4.1)) > chance) return 0.;
  float side = h21(vec2(kk, 5.3)) < .5 ? -1. : 1.;
  float an = radians(16. + 22.*h21(vec2(kk, 3.7)));
  vec2 dv = vec2(cos(an)*side, sin(an));
  vec2 p0 = vec2((.1 + .8*h21(vec2(kk, 1.9)))*ca, .04 + .26*h21(vec2(kk, 2.3)));
  vec2 rel = sv - (p0 + dv*lt*.55);
  float along = dot(rel, -dv);
  float perp = dot(rel, vec2(-dv.y, dv.x));
  float w = .0011;
  float m = step(0., along)*smoothstep(.17, 0., along)*exp(-perp*perp/(2.*w*w)) + exp(-dot(rel, rel)/(w*w*4.))*.6;
  return m*sin(3.1416*lt/1.1);
}

vec4 flow(vec2 px, float t);
vec3 light(vec2 px, float t);
vec2 gS; float gCa;   // ekran uv (üst = 0) ve en/boy; sahneler okuyabilir

void main(){
  vec2 s = gl_FragCoord.xy/uRes; s.y = 1. - s.y;
  float ca = uRes.x/uRes.y, ta = uTex.x/uTex.y;
  vec2 tuv = s;
  // object-fit: cover + object-position ile aynı eşleme
  if (ca > ta) tuv.y = mix(uPos.y, s.y, ta/ca); else tuv.x = mix(uPos.x, s.x, ca/ta);
  vec2 px = (uCrop.xy + tuv*uCrop.zw)*uImgSize;
  gS = s; gCa = ca;
  if (uMode < .5) {
    vec4 f = flow(px, uTime);
    f.a = clamp(f.a, 0., 1.);
    gl_FragColor = vec4(clamp(f.rgb, 0., 1.)*f.a, f.a);
  } else {
    vec3 l = light(px, uTime);
    l = l/(1. + max(l - .85, 0.)*.9);
    gl_FragColor = vec4(min(l + h21(gl_FragCoord.xy + fract(uTime))/400., vec3(1.)), 1.);
  }
}
`;
