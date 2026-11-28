"use client";

/**
 * ARKA PLAN SEÇENEĞİ 2 — "GALAKSİDE KARA DELİK"
 * Kullanıcının verdiği 4K görsel (keskinleştirildi). Merkezde kara delik, onu kesen
 * ince, eğik toplanma diski ve etrafında kütleçekimiyle bükülmüş dairesel ışık izleri.
 * Animasyon görseldeki ölçülmüş geometriye hizalı:
 * - Disk boyunca Kepler hızlarıyla akan ışık parçacıkları (içeride hızlı);
 *   kara deliğin arkasına geçenler gölgede kaybolur
 * - Bükülmüş dairesel izler boyunca ara sıra süzülen ışık
 * - Merkez etrafında dönen ışık yayları, diskin iç kenarında dönen sıcak nokta
 * - Foton halkasında nabız; yıldızlarda ve uzayda dört kollu parıltılar
 * - Görsel sabit (büyüme/yakınlaşma yok); kaydırınca kademeli karartma
 * prefers-reduced-motion: tüm hareketler durur, tek statik kare çizilir.
 */

import { memo, useEffect, useRef } from "react";
import { detectStars, drawTwinkle, makeMapper, type TwinkleStar } from "@/components/spaceScene";

// Görselde ölçülen geometri (4K kaynak pikseli, y aşağı)
const HOLE = { x: 1915, y: 990, r: 80 };
const DISK = { x: 1915, y: 1028, ang: (-20 * Math.PI) / 180, flat: 0.055 };
const MOBILE_CROP = { x0: 1308, w: 1215, outW: 1080, outH: 1920 };

type Mote = { k: number; t: number; w: number; size: number; a: number };
type Glint = { r: number; a0: number; len: number; t: number; speed: number; dir: number };
type Swirl = { r: number; a: number; w: number; len: number; alpha: number };
type Sparkle = { x: number; y: number; t: number; speed: number; size: number };

/** Dört kollu yıldız parıltısı (ince ışık çizgileri) */
function drawSparkle(ctx: CanvasRenderingContext2D, x: number, y: number, len: number, a: number) {
  if (len < 1.5) return;
  for (const [dx, dy, l] of [[1, 0, len], [0, 1, len], [0.707, 0.707, len * 0.45], [0.707, -0.707, len * 0.45]] as const) {
    const g = ctx.createLinearGradient(x - dx * l, y - dy * l, x + dx * l, y + dy * l);
    g.addColorStop(0, "rgba(200, 235, 255, 0)");
    g.addColorStop(0.5, `rgba(235, 248, 255, ${a})`);
    g.addColorStop(1, "rgba(200, 235, 255, 0)");
    ctx.strokeStyle = g;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - dx * l, y - dy * l);
    ctx.lineTo(x + dx * l, y + dy * l);
    ctx.stroke();
  }
}

function GalaxyHoleBackground() {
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
    let motes: Mote[] = [];
    let glints: Glint[] = [];
    let swirls: Swirl[] = [];
    let sparks: Sparkle[] = [];
    let hot = 0;

    // kaynak pikselinden ekrana
    const S = (sx: number, sy: number) => map.p((sx - 1920) / 2160, (1080 - sy) / 2160);
    const L = (l: number) => map.len(l / 2160);

    const ca = Math.cos(DISK.ang);
    const sa = Math.sin(DISK.ang);
    // disk elipsi üzerindeki nokta (k: kara delik yarıçapı cinsinden), ön yarı: sin(t) > 0 (aşağı)
    const diskS = (k: number, t: number): [number, number] => {
      const ex = Math.cos(t) * k * HOLE.r;
      const ey = Math.sin(t) * k * HOLE.r * DISK.flat;
      return [DISK.x + ca * ex - sa * ey, DISK.y + sa * ex + ca * ey];
    };

    // disk ve kara delik bölgesinden uzak rastgele bir konum (ekran oranı)
    const newSparkle = (initial: boolean): Sparkle => {
      let x = 0;
      let y = 0;
      for (let k = 0; k < 8; k++) {
        x = Math.random();
        y = Math.random();
        const [hx, hy] = S(HOLE.x, HOLE.y);
        if (Math.hypot(x * W - hx, y * H - hy) > Math.min(W, H) * 0.28) break;
      }
      return { x, y, t: initial ? Math.random() : 0, speed: 0.006 + Math.random() * 0.01, size: 6 + Math.random() * 10 };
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
      motes = Array.from({ length: isMobile ? 140 : 340 }, () => {
        const k = 1.5 + Math.pow(Math.random(), 1.4) * 11;
        return { k, t: Math.random() * Math.PI * 2, w: 0.011 / Math.pow(k / 1.5, 1.2), size: Math.random() * 1.2 + 0.6, a: Math.random() * 0.5 + 0.4 };
      });
      // görseldeki dairesel ışık izleriyle aynı merkezde dönen yaylar
      swirls = Array.from({ length: isMobile ? 12 : 24 }, () => {
        const r = 1.7 + Math.random() * 4.6;
        return { r, a: Math.random() * Math.PI * 2, w: (0.006 / Math.pow(r / 1.7, 1.2)) * (Math.random() < 0.5 ? 1 : 0.8), len: 0.5 + Math.random() * 1.1, alpha: 0.1 + Math.random() * 0.16 };
      });
      sparks = Array.from({ length: isMobile ? 10 : 22 }, () => newSparkle(true));
      glints = [];
    };

    const findStars = () => {
      const toS = (fx: number, fy: number): [number, number] => [isMobile ? MOBILE_CROP.x0 + fx * MOBILE_CROP.w : fx * 3840, fy * 2160];
      stars = detectStars(
        img,
        (fx, fy) => {
          const [sx, sy] = toS(fx, fy);
          return Math.hypot(sx - HOLE.x, sy - HOLE.y) > HOLE.r * 8;
        },
        isMobile ? 70 : 200
      ).map((st) => {
        const [sx, sy] = toS(st.x, st.y);
        return { ...st, x: (sx - 1920) / 2160, y: (1080 - sy) / 2160 };
      });
    };

    let raf = 0;
    let frame = 0;
    const draw = () => {
      frame++;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = "lighter";

      for (const st of stars) {
        const tw = reduceMotion ? 0.25 : Math.max(0, Math.sin(frame * st.tw * 1.4 + st.ph)) ** 3;
        if (tw < 0.02) continue;
        const [x, y] = map.p(st.x, st.y);
        drawTwinkle(ctx, x, y, 1 + st.b * 1.4, 0.6 * tw);
        if (st.b > 0.62) drawSparkle(ctx, x, y, (5 + st.b * 9) * tw, 0.75 * tw);
      }

      // Uzayda rastgele yanıp sönen parıltılar
      for (let i = 0; i < sparks.length; i++) {
        const sk = sparks[i];
        if (!reduceMotion) {
          sk.t += sk.speed;
          if (sk.t >= 1) sparks[i] = newSparkle(false);
        }
        const f = reduceMotion ? 0.5 : Math.sin(Math.min(1, sk.t) * Math.PI) ** 2;
        if (f < 0.02) continue;
        const x = sk.x * W;
        const y = sk.y * H;
        drawTwinkle(ctx, x, y, 1.2, 0.7 * f);
        drawSparkle(ctx, x, y, sk.size * f, 0.85 * f);
      }

      // Foton halkası nabzı
      const [hx, hy] = S(HOLE.x, HOLE.y);
      const pulse = reduceMotion ? 0.5 : 0.6 + Math.sin(frame * 0.035) * 0.3 + Math.sin(frame * 0.091) * 0.12;
      const hr = L(HOLE.r * 1.3);
      const g = ctx.createRadialGradient(hx, hy, hr * 0.75, hx, hy, hr * 1.9);
      g.addColorStop(0, `rgba(255, 236, 220, ${0.24 * pulse})`);
      g.addColorStop(0.4, `rgba(140, 200, 255, ${0.07 * pulse})`);
      g.addColorStop(1, "rgba(140, 200, 255, 0)");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(hx, hy, hr * 1.9, 0, Math.PI * 2);
      ctx.fill();

      // Dönen dairesel ışık yayları (kütleçekimiyle bükülmüş ışık)
      for (const sw of swirls) {
        if (!reduceMotion) sw.a += sw.w;
        const R = sw.r * HOLE.r;
        const seg = 16;
        for (let i = 0; i < seg; i++) {
          const a0 = sw.a - sw.len * (1 - i / seg);
          const a1 = sw.a - sw.len * (1 - (i + 1) / seg);
          const [x0, y0] = S(HOLE.x + Math.cos(a0) * R, HOLE.y + Math.sin(a0) * R);
          const [x1, y1] = S(HOLE.x + Math.cos(a1) * R, HOLE.y + Math.sin(a1) * R);
          const f = Math.sin((i / seg) * Math.PI);
          ctx.strokeStyle = `rgba(185, 215, 255, ${sw.alpha * f})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
      }

      // Diskin iç kenarında dönen sıcak nokta (önden geçerken parlar, arkada gölgede kaybolur)
      if (!reduceMotion) hot = (hot + 0.012) % (Math.PI * 2);
      for (let j = 0; j < 2; j++) {
        const ht = hot + j * Math.PI;
        const [hsx, hsy] = diskS(1.9, ht);
        const hFront = Math.sin(ht) > 0;
        if (!hFront && Math.hypot(hsx - HOLE.x, hsy - HOLE.y) < HOLE.r * 1.05) continue;
        const [px, py] = S(hsx, hsy);
        const hr2 = L(HOLE.r * 0.55);
        const side = 0.55 + 0.45 * Math.cos(ht); // yaklaşan taraf daha parlak
        const hg = ctx.createRadialGradient(px, py, 0, px, py, hr2);
        hg.addColorStop(0, `rgba(255, 245, 230, ${0.55 * side})`);
        hg.addColorStop(0.3, `rgba(255, 200, 160, ${0.18 * side})`);
        hg.addColorStop(1, "rgba(255, 200, 160, 0)");
        ctx.fillStyle = hg;
        ctx.beginPath();
        ctx.arc(px, py, hr2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Disk parçacıkları
      for (const m of motes) {
        if (!reduceMotion) m.t = (m.t + m.w) % (Math.PI * 2);
        const [sx, sy] = diskS(m.k, m.t);
        const front = Math.sin(m.t) > 0;
        if (!front && Math.hypot(sx - HOLE.x, sy - HOLE.y) < HOLE.r * 1.05) continue;
        const [x, y] = S(sx, sy);
        if (x < -20 || x > W + 20 || y < -20 || y > H + 20) continue;
        const [qx, qy] = S(...diskS(m.k, m.t - m.w * 14));
        const near = 1 - Math.min(1, (m.k - 1.5) / 11);
        ctx.strokeStyle = `rgba(255, ${Math.round(205 + near * 40)}, ${Math.round(175 + near * 60)}, ${m.a * (0.3 + near * 0.7)})`;
        ctx.lineWidth = m.size;
        ctx.beginPath();
        ctx.moveTo(qx, qy);
        ctx.lineTo(x, y);
        ctx.stroke();
      }

      // Bükülmüş dairesel izler boyunca süzülen ışık
      if (!reduceMotion && frame % 16 === 0 && glints.length < (isMobile ? 4 : 9)) {
        glints.push({ r: 2.6 + Math.random() * 3.4, a0: Math.random() * Math.PI * 2, len: 0.35 + Math.random() * 0.5, t: 0, speed: 0.008 + Math.random() * 0.008, dir: Math.random() < 0.5 ? 1 : -1 });
      }
      if (reduceMotion && glints.length === 0) glints.push({ r: 3.6, a0: 3.6, len: 0.6, t: 0.5, speed: 0, dir: 1 });
      glints = glints.filter((gl) => gl.t <= 1);
      for (const gl of glints) {
        if (!reduceMotion) gl.t += gl.speed;
        const head = gl.a0 + gl.dir * gl.t * 1.1;
        const fade = Math.sin(Math.min(1, gl.t) * Math.PI);
        const R = gl.r * HOLE.r;
        const seg = 20;
        for (let i = 0; i < seg; i++) {
          const a0 = head - gl.dir * gl.len * (1 - i / seg);
          const a1 = head - gl.dir * gl.len * (1 - (i + 1) / seg);
          const [x0, y0] = S(HOLE.x + Math.cos(a0) * R, HOLE.y + Math.sin(a0) * R);
          const [x1, y1] = S(HOLE.x + Math.cos(a1) * R, HOLE.y + Math.sin(a1) * R);
          ctx.strokeStyle = `rgba(210, 235, 255, ${(i / seg) * 0.7 * fade})`;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.lineTo(x1, y1);
          ctx.stroke();
        }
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
        dim.style.opacity = String(p * 0.62);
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
      <div className="gh-dolly absolute inset-0">
        <picture>
          <source media="(max-width: 767px)" srcSet="/backgrounds/ion-galaksi-mobile.webp" />
          <img
            ref={imgRef}
            src="/backgrounds/ion-galaksi-desktop.webp"
            alt=""
            aria-hidden="true"
            decoding="async"
            fetchPriority="high"
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
      </div>
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(3,3,8,0.6)_100%)]" />
      <div ref={dimRef} className="absolute inset-0 bg-[#030308]" style={{ opacity: 0 }} />
    </>
  );
}

export default memo(GalaxyHoleBackground);
