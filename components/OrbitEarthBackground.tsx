"use client";

/**
 * ARKA PLAN SEÇENEĞİ 2 — "YÖRÜNGEDEN GECE DÜNYA" (gerçekçi)
 * Bu proje için shader ile üretilmiş 4K görsel: NASA Black Marble (kamu malı)
 * gece ışıkları dokusu ortografik bir küreye sarıldı ve ION Cherenkov paletine
 * boyandı; prosedürel bulutlar, ince gündüz hilali, fiziksel konumlu atmosfer
 * ve airglow katmanı, gerçekçi yıldız alanı. Kamera Türkiye/Avrupa üzerinde.
 * Küre projeksiyonu üretimdekiyle birebir aynı olduğu için:
 * - İstanbul/Ankara ile şehirler arasında küre yüzeyinden yükselip inen büyük
 *   daire trafik yayları (paket taşır, varışta küçük halka); ufkun arkasına
 *   geçen kısımlar gizlenir
 * - Ufka paralel yörüngelerde ilerleyen uydular
 * - Görseldeki gerçek yıldızların parıldaması, merkezlerde hafif nabız
 * - Çok yavaş kamera kayması (CSS) ve kaydırınca kademeli karartma
 * prefers-reduced-motion: tüm hareketler durur, tek statik kare çizilir.
 */

import { memo, useEffect, useRef } from "react";
import { detectStars, drawTwinkle, makeMapper, type TwinkleStar } from "@/components/spaceScene";

// Üretimdeki küre parametreleri (p uzayı)
const GLOBE = { x: 0, y: -1.05, r: 1.0, lat0: (-8 * Math.PI) / 180, lon0: (33 * Math.PI) / 180 };
const MOBILE_CROP = { x0: 1312, w: 1215, outW: 1080, outH: 1920 };
const D = Math.PI / 180;

const HUBS: [number, number][] = [
  [41.01, 28.98], // İstanbul
  [39.93, 32.86], // Ankara
];
const CITIES: [number, number][] = [
  [51.5, -0.12], [48.85, 2.35], [52.52, 13.4], [55.75, 37.62], [30.04, 31.24], [25.2, 55.27], [24.71, 46.68],
  [35.69, 51.39], [41.9, 12.5], [40.42, -3.7], [40.41, 49.87], [50.45, 30.52], [37.98, 23.73], [41.72, 44.79],
  [33.89, 35.5], [48.21, 16.37], [59.33, 18.07], [52.37, 4.9], [52.23, 21.01], [44.43, 26.1], [59.94, 30.31],
];

type Vec3 = [number, number, number];
const toVec = (lat: number, lon: number): Vec3 => [Math.cos(lat * D) * Math.cos(lon * D), Math.cos(lat * D) * Math.sin(lon * D), Math.sin(lat * D)];
const slerp = (a: Vec3, b: Vec3, t: number): Vec3 => {
  const dot = Math.min(1, Math.max(-1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2]));
  const om = Math.acos(dot);
  if (om < 1e-6) return a;
  const s0 = Math.sin((1 - t) * om) / Math.sin(om);
  const s1 = Math.sin(t * om) / Math.sin(om);
  return [a[0] * s0 + b[0] * s1, a[1] * s0 + b[1] * s1, a[2] * s0 + b[2] * s1];
};
/** Dünya-sabit birim vektörü → ortografik görünüm (x sağ, y kuzey, z izleyiciye) */
const project = (v: Vec3): Vec3 => {
  const lat = Math.asin(v[2]);
  const lon = Math.atan2(v[1], v[0]);
  const dl = lon - GLOBE.lon0;
  const x = Math.cos(lat) * Math.sin(dl);
  const y = Math.cos(GLOBE.lat0) * Math.sin(lat) - Math.sin(GLOBE.lat0) * Math.cos(lat) * Math.cos(dl);
  const z = Math.sin(GLOBE.lat0) * Math.sin(lat) + Math.cos(GLOBE.lat0) * Math.cos(lat) * Math.cos(dl);
  return [x, y, z];
};

type Arc = { a: Vec3; b: Vec3; t: number; speed: number; lift: number };
type Sat = { k: number; ang: number; w: number; size: number };

function OrbitEarthBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const img = imgRef.current;
    const dim = dimRef.current;
    if (!canvas || !img || !dim) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let isMobile = false;
    let map = makeMapper(1, 1, null);
    let stars: TwinkleStar[] = [];
    let arcs: Arc[] = [];
    let sats: Sat[] = [];

    // küre üzerindeki (yükseklik h) noktayı ekrana; görünür değilse null
    const screenOf = (v: Vec3, h = 0): [number, number] | null => {
      const [x, y, z] = project(v);
      const s = 1 + h;
      if (z < 0 && (x * x + y * y) * s * s < 1) return null; // Dünya'nın arkasında
      return map.p(GLOBE.x + x * s * GLOBE.r, GLOBE.y + y * s * GLOBE.r);
    };

    const newArc = (): Arc => {
      const hub = toVec(...HUBS[Math.random() < 0.6 ? 0 : 1]);
      const city = toVec(...CITIES[Math.floor(Math.random() * CITIES.length)]);
      const inbound = Math.random() < 0.5;
      return { a: inbound ? city : hub, b: inbound ? hub : city, t: reduceMotion ? 0.4 + Math.random() * 0.5 : 0, speed: 0.004 + Math.random() * 0.004, lift: 0.025 + Math.random() * 0.03 };
    };

    const setup = () => {
      W = canvas.clientWidth;
      H = canvas.clientHeight;
      isMobile = window.innerWidth < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, isMobile ? 1.5 : 2);
      canvas.width = Math.floor(W * dpr);
      canvas.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      map = makeMapper(W, H, isMobile ? MOBILE_CROP : null);
      arcs = Array.from({ length: isMobile ? 5 : 10 }, () => {
        const a = newArc();
        if (!reduceMotion) a.t = Math.random() * 1.3;
        return a;
      });
      sats = Array.from({ length: isMobile ? 2 : 4 }, (_, i) => ({
        k: 1.05 + i * 0.03 + Math.random() * 0.01,
        ang: Math.PI / 2 + (Math.random() - 0.5) * 1.6,
        w: (0.00022 + Math.random() * 0.00016) * (i % 2 ? -1 : 1),
        size: 1.1 + Math.random() * 0.5,
      }));
    };

    const findStars = () => {
      const toP = (fx: number, fy: number): [number, number] => {
        const sx = isMobile ? MOBILE_CROP.x0 + fx * MOBILE_CROP.w : fx * 3840;
        return [(sx - 1920) / 2160, (1080 - fy * 2160) / 2160];
      };
      stars = detectStars(
        img,
        (fx, fy) => {
          const [px, py] = toP(fx, fy);
          return Math.hypot(px - GLOBE.x, py - GLOBE.y) > GLOBE.r * 1.03;
        },
        isMobile ? 45 : 110
      ).map((st) => {
        const [x, y] = toP(st.x, st.y);
        return { ...st, x, y };
      });
    };

    let raf = 0;
    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      for (const st of stars) {
        const tw = reduceMotion ? 0.25 : Math.max(0, Math.sin(frame * st.tw + st.ph)) ** 4;
        if (tw < 0.02) continue;
        const [x, y] = map.p(st.x, st.y);
        drawTwinkle(ctx, x, y, 1 + st.b * 1.6, 0.55 * tw);
      }

      // Trafik yayları
      for (let i = 0; i < arcs.length; i++) {
        const a = arcs[i];
        if (!reduceMotion) a.t += a.speed;
        if (a.t > 1.4) {
          arcs[i] = newArc();
          continue;
        }
        const head = Math.min(1, a.t);
        const tail = Math.max(0, a.t - 0.4);
        const fade = a.t > 1 ? 1 - (a.t - 1) / 0.4 : 1;
        const steps = 30;
        let prev: [number, number] | null = null;
        for (let k = 0; k <= steps; k++) {
          const u = tail + ((head - tail) * k) / steps;
          const pt = screenOf(slerp(a.a, a.b, u), Math.sin(Math.PI * u) * a.lift);
          if (pt && prev) {
            ctx.strokeStyle = `rgba(52, 220, 255, ${(k / steps) * 0.75 * fade})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(prev[0], prev[1]);
            ctx.lineTo(pt[0], pt[1]);
            ctx.stroke();
          }
          prev = pt;
        }
        if (a.t <= 1) {
          const hp = screenOf(slerp(a.a, a.b, head), Math.sin(Math.PI * head) * a.lift);
          if (hp) drawTwinkle(ctx, hp[0], hp[1], 1.4, 0.95);
        } else {
          const ep = screenOf(a.b);
          if (ep) {
            ctx.strokeStyle = `rgba(52, 220, 255, ${fade * 0.7})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.arc(ep[0], ep[1], 2 + (1 - fade) * 14, 0, Math.PI * 2);
            ctx.stroke();
          }
        }
      }

      // Merkezlerde hafif nabız
      const pulse = reduceMotion ? 0.6 : 0.5 + Math.sin(frame * 0.03) * 0.3;
      for (const h of HUBS) {
        const p = screenOf(toVec(...h));
        if (p) drawTwinkle(ctx, p[0], p[1], 3.2, 0.5 * pulse);
      }

      // Uydular: ufka paralel yörüngeler (Dünya merkezli eş merkezli yaylar)
      const [gcx, gcy] = map.p(GLOBE.x, GLOBE.y);
      const gr = map.len(GLOBE.r);
      for (const s of sats) {
        if (!reduceMotion) {
          s.ang += s.w;
          if (s.ang > Math.PI / 2 + 0.95) s.ang = Math.PI / 2 - 0.95;
          if (s.ang < Math.PI / 2 - 0.95) s.ang = Math.PI / 2 + 0.95;
        }
        const R = gr * s.k;
        const x = gcx + Math.cos(s.ang) * R;
        const y = gcy - Math.sin(s.ang) * R;
        const trail = (70 / R) * Math.sign(s.w);
        const tx = gcx + Math.cos(s.ang - trail) * R;
        const ty = gcy - Math.sin(s.ang - trail) * R;
        const g = ctx.createLinearGradient(tx, ty, x, y);
        g.addColorStop(0, "rgba(52, 220, 255, 0)");
        g.addColorStop(1, "rgba(52, 220, 255, 0.45)");
        ctx.strokeStyle = g;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(x, y);
        ctx.stroke();
        drawTwinkle(ctx, x, y, s.size, 0.85);
      }

      ctx.globalCompositeOperation = "source-over";
      if (!reduceMotion) raf = requestAnimationFrame(draw);
    };

    const start = () => {
      setup();
      findStars();
      cancelAnimationFrame(raf);
      draw();
    };
    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const p = Math.min(1, window.scrollY / (window.innerHeight * 1.1));
        dim.style.opacity = String(p * 0.6);
      });
    };
    onScroll();

    let resizeTimer: ReturnType<typeof setTimeout> | undefined;
    let lastW = window.innerWidth;
    const onResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        if (Math.abs(window.innerWidth - lastW) < 2 && Math.abs(canvas.clientHeight - H) < 160) return;
        const wasMobile = isMobile;
        lastW = window.innerWidth;
        setup();
        if (wasMobile !== isMobile) img.addEventListener("load", findStars, { once: true });
        if (reduceMotion) draw();
      }, 150);
    };
    const onVisibility = () => {
      if (reduceMotion) return;
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        raf = requestAnimationFrame(draw);
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      clearTimeout(resizeTimer);
      img.removeEventListener("load", start);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <>
      <div className="orbit-earth-drift absolute inset-0">
        <picture>
          <source media="(max-width: 767px)" srcSet="/backgrounds/ion-orbit-mobile.webp" />
          <img
            ref={imgRef}
            src="/backgrounds/ion-orbit-desktop.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(3,3,8,0.55)_100%)]" />
      <div ref={dimRef} className="absolute inset-0 bg-[#030308]" style={{ opacity: 0 }} />
    </>
  );
}

export default memo(OrbitEarthBackground);
