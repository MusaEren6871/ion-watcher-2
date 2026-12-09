/**
 * Yörüngeden gezegen: kullanıcının gezegen görseline (3840x2160) çizilen efektler. Görsel sabittir.
 * Gezegen görselden ölçüldü: merkez (2542, 1324) px, yarıçap 918 px. Güneş sol üstten, hafif arkadan
 * (gündüz/gece sınırı görseldekiyle aynı çıkacak biçimde L yönü ölçüldü). Ay (672, 657) px.
 * Bu shader görselin kendi ışığını canlandırır; uydular, yörüngeler ve veri yayları ayrı bir 2B katmanda.
 *  - gece tarafı: titreşen şehir ışıkları, ara sıra bulut içi şimşek
 *  - karanlık kenarda dalgalanan kuzey ışıkları
 *  - aydınlık kenarda nabız gibi atan atmosfer, kenarda doğan güneşin ışın patlaması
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
const vec2 PC = vec2(2542., 1324.);
const float PR = 918.;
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

  vec3 c = texture2D(uImg, tuv).rgb;
  vec2 p = (ouv*IMG - PC)/PR;
  float r = length(p);
  float h = r - 1.;
  vec2 sd = normalize(vec2(L.x, -L.y));          // güneşin ekrandaki yönü (y aşağı)
  vec2 dir = p/max(r, 1e-4);
  float limbLit = dot(vec2(dir.x, -dir.y), normalize(L.xy));  // kenarın güneşe bakan kısmı: 1

  if (r > 1.01) {
    // yıldız parıltısı
    vec2 px = 3. / uTex;
    float Ln = lum(texture2D(uImg, tuv + vec2(px.x, 0.)).rgb) + lum(texture2D(uImg, tuv - vec2(px.x, 0.)).rgb)
             + lum(texture2D(uImg, tuv + vec2(0., px.y)).rgb) + lum(texture2D(uImg, tuv - vec2(0., px.y)).rgb);
    float star = smoothstep(.02, .14, lum(c) - Ln*.25);
    vec2 cell = floor(ouv*IMG/8.);
    float hh = h21(cell);
    float tw = .5 + .5*sin(t*(.7 + 2.*hh) + 6.283*h21(cell + 7.7));
    c += c*star*(2.2*tw*tw*tw - .3);
    // rastgele, çok sönük yeni yıldızlar (görselin boş uzayı canlansın)
    vec2 sc = floor(ouv*IMG/14.);
    float on = step(.992, h21(sc + 3.3));
    vec2 so = fract(ouv*IMG/14.) - .5 - (vec2(h21(sc), h21(sc + 1.7)) - .5)*.6;
    float tw2 = .5 + .5*sin(t*(1. + 2.*h21(sc + 5.1)) + 6.283*h21(sc + 9.));
    c += vec3(.75, .85, 1.)*on*exp(-dot(so, so)*60.)*tw2*.55;
  }

  if (r < 1.) {
    float z = sqrt(1. - r*r);
    vec3 n = vec3(p.x, -p.y, z);
    float ndl = dot(n, L);
    float night = smoothstep(.04, -.2, ndl);
    float day = smoothstep(-.05, .3, ndl);

    // gündüz: bulutlarda hafif ışık akışı
    c *= 1. + day*(fbm3(vec3(n.xy*5. + vec2(t*.02, 0.), n.z*5. + t*.05)) - .5)*.16;

    // gece: şehir ışıkları (kıta maskesi + kümelenmiş noktalar)
    vec3 q = n*4.;
    float land = smoothstep(.5, .6, fbm4(q + 1.7));
    vec3 g = n*90.;
    vec3 id = floor(g);
    vec3 fo = fract(g) - .5 - (vec3(h31(id), h31(id + 3.1), h31(id + 7.7)) - .5)*.6;
    float dens = smoothstep(.42, .78, fbm3(n*16. + 4.2));               // şehir kümeleri
    float pt = exp(-dot(fo, fo)*16.)*step(h31(id + 1.3), .2 + .55*dens)*(.35 + .65*h31(id + 2.2))*(.25 + .75*dens);
    float glow = dens*dens*.4;
    float fl = .8 + .2*sin(t*(2. + 4.*h31(id + 9.9)) + 6.283*h31(id));
    vec3 city = vec3(1., .76, .42)*(pt*1.6*fl + glow*.45);
    city += vec3(.2, .86, 1.)*pt*step(h31(id + 5.5), .12)*1.4*(.5 + .5*sin(t*1.7 + h31(id)*20.)); // ION mavisi düğümler
    c += city*land*night*smoothstep(.0, .25, z);

    // gece tarafında bulut içi şimşek
    const float LP = .9;
    float lk = floor(t/LP), llt = t - lk*LP;
    vec2 rp = (vec2(h21(vec2(lk, 1.3)), h21(vec2(lk, 2.9)))*2. - 1.)*.85;
    if (dot(rp, rp) < .8 && h21(vec2(lk, 7.1)) < .55) {
      vec3 n0 = vec3(rp.x, -rp.y, sqrt(1. - dot(rp, rp)));
      if (dot(n0, L) < -.12) {
        float env = exp(-llt*16.) + .7*exp(-max(llt - .14, 0.)*22.)*step(.14, llt);
        vec2 dl = p - rp;
        c += vec3(.72, .82, 1.)*exp(-dot(dl, dl)/.0045)*env*.9;
      }
    }

    // aydınlık kenarda ince atmosfer çizgisi
    c += vec3(.3, .7, 1.)*smoothstep(.965, 1., r)*smoothstep(-.3, .6, limbLit)*.35;
  }

  // atmosfer: aydınlık kenarda nabız gibi atar
  float breathe = .85 + .15*sin(t*.8);
  if (r > 1.) {
    float lit = smoothstep(-.35, .55, limbLit);
    c += vec3(.25, .6, 1.)*(exp(-h*30.)*.7 + exp(-h*7.)*.2)*lit*breathe;
  }

  // karanlık kenarda kuzey ışıkları
  if (h > -.03 && h < .2) {
    float ang = atan(p.y, p.x);
    float side = smoothstep(-.05, -.5, limbLit);
    float curt = fbm3(vec3(ang*22., t*.35, 0.));
    float streak = .5 + .5*sin(ang*140. + curt*9. + t*.6);
    float wave = .5 + .5*sin(ang*6. - t*.45);
    float top = .045 + .09*curt*wave;
    float a = smoothstep(-.03, .005, h)*exp(-max(h, 0.)/top)*(.4 + .6*streak)*side;
    a *= .55 + .45*sin(t*.5 + ang*3.);
    vec3 ac = mix(vec3(.15, 1., .62), vec3(.2, .72, 1.), smoothstep(0., .1, h + .02*curt));
    c += ac*a*.95;
  }

  // kenarda doğan güneş: parıltı, ışınlar ve anamorfik çizgi
  vec2 ps = sd*1.0;
  vec2 dp = p - ps;
  float dd = length(dp);
  float pulse = .65 + .35*sin(t*.55) + .25*pow(.5 + .5*sin(t*.23), 12.);
  float ga = atan(dp.y, dp.x);
  float rays = pow(abs(cos(ga*3. + t*.04)), 60.) + .6*pow(abs(cos(ga*5. - t*.03 + .4)), 90.);
  vec3 sun = vec3(1., .96, .88)*exp(-dd*dd*120.)*1.3
           + vec3(.9, .95, 1.)*rays*exp(-dd*3.2)*.55
           + vec3(.35, .7, 1.)*exp(-pow(dp.y*55., 2.))*exp(-abs(dp.x)*1.4)*.6;
  c += sun*pulse*smoothstep(.9, 1., r + .08);

  // ay ışıltısı
  vec2 dm = (ouv*IMG - MOON)/40.;
  c += vec3(.8, .88, 1.)*exp(-dot(dm, dm)*.35)*.12*(.7 + .3*sin(t*1.1));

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
    c += vec3(.8, .9, 1.)*m*sin(3.1416*lt);
  }

  c = c/(1. + max(c - .9, 0.)*.9);
  c += (h21(gl_FragCoord.xy + fract(t)) - .5)/255.;
  gl_FragColor = vec4(c, 1.);
}
`;
