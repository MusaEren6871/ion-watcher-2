/**
 * Yörüngeden gezegen: kullanıcının gezegen görseline (3840x2160) ışık efektleri. Görsel sabittir.
 * Bu shader görseli ÇİZMEZ: görseli tarayıcı keskin olarak gösterir, shader yalnızca siyah zemin üzerine
 * ışık efektlerini üretir ve tuval CSS "screen" karışımıyla görselin üstüne biner. Böylece efekt
 * çözünürlüğü düşse bile görsel hep net kalır. Görsel yalnızca yıldızları bulmak ve bulut ışığı için okunur.
 * Gezegen görselde hafif elips: kenardan 183 noktaya oturtuldu (ortalama sapma ~2,4 px):
 * merkez (2570.8, 1331.6) px, yarı eksenler 945.2 / 911.8 px, büyük eksen 20.3° eğik.
 * Güneş sol üstten, hafif arkadan (gündüz/gece sınırı görseldekiyle örtüşecek biçimde ölçüldü). Ay (672, 657) px.
 *  - gece tarafı: titreşen şehir ışıkları, ara sıra bulut içi şimşek
 *  - kenarda doğan güneşin ışın patlaması
 *  - gündüz tarafında bulutlarda hafif ışık akışı; yıldız parıltısı, ay ışıltısı, kayan yıldız
 */

export const EARTH_VERT = `
attribute vec2 a;
void main(){ gl_Position = vec4(a, 0., 1.); }
`;

export const EARTH_FRAG = `
precision highp float;
uniform sampler2D uImg;
uniform vec2 uRes;
uniform vec2 uTex;
uniform vec4 uCrop;
uniform float uTime;

const vec2 IMG = vec2(3840., 2160.);
const vec2 EC = vec2(2570.8, 1331.6);        // gezegen elipsi
const float EA = 945.2, EB = 911.8;
const vec2 E1 = vec2(.9377, .3476), E2 = vec2(-.3476, .9377);
const vec3 L = vec3(-.4652, .8714, -.1140);   // güneş yönü (x sağ, y yukarı, z bize)
const vec2 MOON = vec2(672., 657.);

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

void main(){
  vec2 s = gl_FragCoord.xy / uRes; s.y = 1. - s.y;
  float ca = uRes.x/uRes.y, ta = uTex.x/uTex.y;
  vec2 tuv = s;
  if (ca > ta) tuv.y = (s.y-.5)*ta/ca + .5; else tuv.x = (s.x-.5)*ca/ta + .5;
  vec2 ouv = uCrop.xy + tuv*uCrop.zw;
  float t = uTime;

  vec3 c = texture2D(uImg, tuv).rgb;   // yalnızca okunur
  vec3 fx = vec3(0.);                  // çıktı: yalnızca eklenen ışık
  // elipsi birim çembere çeviren gezegen koordinatı (y aşağı)
  vec2 d = ouv*IMG - EC;
  vec2 p = E1*(dot(d, E1)/EA) + E2*(dot(d, E2)/EB);
  float r = length(p);
  vec2 sd = normalize(vec2(L.x, -L.y));          // güneşin ekrandaki yönü (y aşağı)

  if (r > 1.01) {
    // yıldız parıltısı (görseldeki yıldızlar yerinde parlar)
    vec2 px = 3. / uTex;
    float Ln = lum(texture2D(uImg, tuv + vec2(px.x, 0.)).rgb) + lum(texture2D(uImg, tuv - vec2(px.x, 0.)).rgb)
             + lum(texture2D(uImg, tuv + vec2(0., px.y)).rgb) + lum(texture2D(uImg, tuv - vec2(0., px.y)).rgb);
    float star = smoothstep(.02, .14, lum(c) - Ln*.25);
    vec2 cell = floor(ouv*IMG/8.);
    float tw = .5 + .5*sin(t*(.7 + 2.*h21(cell)) + 6.283*h21(cell + 7.7));
    fx += c*star*1.9*tw*tw*tw;
    // çok sönük yeni yıldızlar
    vec2 sc = floor(ouv*IMG/14.);
    float on = step(.992, h21(sc + 3.3));
    vec2 so = fract(ouv*IMG/14.) - .5 - (vec2(h21(sc), h21(sc + 1.7)) - .5)*.6;
    float tw2 = .5 + .5*sin(t*(1. + 2.*h21(sc + 5.1)) + 6.283*h21(sc + 9.));
    fx += vec3(.75, .85, 1.)*on*exp(-dot(so, so)*60.)*tw2*.55;
  }

  if (r < 1.) {
    float z = sqrt(1. - r*r);
    vec3 n = vec3(p.x, -p.y, z);
    float ndl = dot(n, L);
    float night = smoothstep(.04, -.2, ndl);
    float day = smoothstep(-.05, .3, ndl);

    // gündüz: bulutlarda hafif ışık akışı (yalnızca aydınlatır)
    fx += c*day*max(fbm3(vec3(n.xy*5. + vec2(t*.02, 0.), n.z*5. + t*.05)) - .5, 0.)*.3;

    // gece: şehir ışıkları (kıta maskesi + kümelenmiş noktalar)
    float land = smoothstep(.5, .6, fbm4(n*4. + 1.7));
    vec3 g = n*90.;
    vec3 id = floor(g);
    vec3 fo = fract(g) - .5 - (vec3(h31(id), h31(id + 3.1), h31(id + 7.7)) - .5)*.6;
    float dens = smoothstep(.42, .78, fbm3(n*16. + 4.2));               // şehir kümeleri
    float pt = exp(-dot(fo, fo)*16.)*step(h31(id + 1.3), .2 + .55*dens)*(.35 + .65*h31(id + 2.2))*(.25 + .75*dens);
    float glow = dens*dens*.4;
    float fl = .8 + .2*sin(t*(2. + 4.*h31(id + 9.9)) + 6.283*h31(id));
    vec3 city = vec3(1., .76, .42)*(pt*1.6*fl + glow*.45);
    city += vec3(.2, .86, 1.)*pt*step(h31(id + 5.5), .12)*1.4*(.5 + .5*sin(t*1.7 + h31(id)*20.)); // ION mavisi düğümler
    // kenara doğru yumuşakça söner: kürenin kenarında perspektifle sıkışan ışıklar çizgi gibi görünmesin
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

  // ay ışıltısı
  vec2 dm = (ouv*IMG - MOON)/40.;
  fx += vec3(.8, .88, 1.)*exp(-dot(dm, dm)*.35)*.12*(.7 + .3*sin(t*1.1));

  // kayan yıldız
  const float P = 6.5;
  float kk = floor(t/P), lt = t - kk*P;
  if (lt < 1. && h21(vec2(kk, 4.1)) < .75) {
    vec2 sp2 = vec2(s.x*ca, s.y);
    float side2 = h21(vec2(kk, 5.3)) < .5 ? -1. : 1.;
    float an = radians(15. + 25.*h21(vec2(kk, 3.7)));
    vec2 dv = vec2(cos(an)*side2, sin(an));
    vec2 p0 = vec2((.05 + .5*h21(vec2(kk, 1.9)))*ca, .05 + .3*h21(vec2(kk, 2.3)));
    vec2 rel = sp2 - (p0 + dv*lt*.6);
    float along = dot(rel, -dv);
    float perp = dot(rel, vec2(-dv.y, dv.x));
    float w2 = .0012;
    float m = step(0., along)*smoothstep(.2, 0., along)*exp(-perp*perp/(2.*w2*w2)) + exp(-dot(rel, rel)/(w2*w2*4.))*.6;
    fx += vec3(.8, .9, 1.)*m*sin(3.1416*lt);
  }

  gl_FragColor = vec4(min(fx, vec3(1.)), 1.);
}
`;
