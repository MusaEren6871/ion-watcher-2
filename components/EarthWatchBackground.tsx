"use client";

/**
 * ARKA PLAN SEÇENEĞİ 2 — YÖRÜNGEDEN GEZEGEN (WATCHER)
 * Kullanıcının gezegen görseli sabit durur (büyüme/kayma yok). İki katman:
 * 1) WebGL (`components/earthWatchShader.ts`): görselin kendi ışığı canlanır — gece tarafında şehir ışıkları
 *    ve şimşekler, aydınlık kenarda nabız gibi atan atmosfer, kenarda doğan güneşin ışın patlaması,
 *    yıldız parıltısı, ay ışıltısı, kayan yıldız.
 * 2) 2B tuval: gezegenin çevresinde eğik yörüngeler ve üzerlerinde dönen uydular (ara sıra sinyal halkası
 *    yayar). Gezegenin üzerine çizgi çizilmez: yörünge ve izler yalnızca uzayda görünür.
 * Kaydırınca okunurluk için arka plan kararır. prefers-reduced-motion veya WebGL yoksa: yalnızca görsel.
 */

import { memo, useEffect, useRef, useState } from "react";
import { EARTH_FRAG, EARTH_VERT } from "@/components/earthWatchShader";

// Asıl görsel 3840x2160; gezegen ölçüleri (px)
const IMG_W = 3840;
const IMG_H = 2160;
const PC_X = 2542;
const PC_Y = 1324;
const PR = 918;
// Görsellerin asıl görseldeki yeri (px: x0, y0, w, h)
const CROP_DESKTOP = [0, 0, IMG_W, IMG_H] as const;
const CROP_MOBILE = [1350, 0, 1215, IMG_H] as const;

type V3 = [number, number, number];
const norm = (v: V3): V3 => {
  const l = Math.hypot(v[0], v[1], v[2]) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

// Yörüngeler: yarıçap (gezegen yarıçapı birimi), düzlem normali, açısal hız
const ORBITS = [
  { r: 1.2, n: norm([0.18, 0.96, 0.22]), w: 0.16, sats: [0, Math.PI * 0.9] },
  { r: 1.42, n: norm([-0.35, 0.88, 0.32]), w: -0.11, sats: [1.7, 4.3] },
  { r: 1.7, n: norm([0.5, 0.8, -0.33]), w: 0.075, sats: [3.1] },
].map((o) => {
  const u = norm(cross(o.n, [0, 0, 1]));
  const v = cross(o.n, u);
  return { ...o, u, v };
});

function EarthWatchBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const fx = fxRef.current;
    const img = imgRef.current;
    const dim = dimRef.current;
    if (!canvas || !fx || !img || !dim) return;

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const h = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
        dim.style.opacity = String(h * 0.45);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return () => {
        cancelAnimationFrame(scrollRaf);
        window.removeEventListener("scroll", onScroll);
      };
    }

    let disposed = false;
    let raf = 0;
    let cleanupGl: (() => void) | null = null;

    const start = () => {
      if (disposed || !img.naturalWidth) return;
      const gl = canvas.getContext("webgl", { antialias: false, alpha: false, preserveDrawingBuffer: false });
      const ctx = fx.getContext("2d");
      if (!gl || gl.isContextLost() || !ctx) return;
      const compile = (type: number, src: string) => {
        const sh = gl.createShader(type)!;
        gl.shaderSource(sh, src);
        gl.compileShader(sh);
        if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
          console.warn("Gezegen shader derlenemedi:", gl.getShaderInfoLog(sh));
          return null;
        }
        return sh;
      };
      const vs = compile(gl.VERTEX_SHADER, EARTH_VERT);
      const fs = compile(gl.FRAGMENT_SHADER, EARTH_FRAG);
      if (!vs || !fs) return;
      const prog = gl.createProgram()!;
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, "a");
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const uRes = gl.getUniformLocation(prog, "uRes");
      const uTex = gl.getUniformLocation(prog, "uTex");
      const uTime = gl.getUniformLocation(prog, "uTime");
      const crop = img.naturalWidth < img.naturalHeight ? CROP_MOBILE : CROP_DESKTOP;
      gl.uniform4f(gl.getUniformLocation(prog, "uCrop"), crop[0] / IMG_W, crop[1] / IMG_H, crop[2] / IMG_W, crop[3] / IMG_H);
      gl.uniform1i(gl.getUniformLocation(prog, "uImg"), 0);

      const tex = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

      // Doku, ekranda kaplayacağı boyuta tarayıcının kaliteli küçültmesiyle indirilir
      const work = document.createElement("canvas");
      let texW = 0;
      const upload = () => {
        const iw = img.naturalWidth;
        const ih = img.naturalHeight;
        const cover = Math.max(canvas.width / iw, canvas.height / ih);
        const k = Math.min(1, cover * 1.15);
        const w = Math.round(iw * k);
        const h = Math.round(ih * k);
        if (Math.abs(w - texW) < 32 && texW) return;
        texW = w;
        if (k >= 0.999) {
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
        } else {
          work.width = w;
          work.height = h;
          const wctx = work.getContext("2d")!;
          wctx.imageSmoothingEnabled = true;
          wctx.imageSmoothingQuality = "high";
          wctx.drawImage(img, 0, 0, w, h);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, work);
        }
        gl.uniform2f(uTex, w, h);
      };

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const PIXEL_CAP = 2.6e6;
      let scale = 1;
      let frameMs = 1000 / 60;
      // 2B katman için asıl görsel -> ekran (tuval pikseli) eşlemesi
      let mapK = 1;
      let mapX = 0;
      let mapY = 0;
      const resize = () => {
        const cw = canvas.clientWidth;
        const ch = canvas.clientHeight;
        let w = cw * dpr * scale;
        let h = ch * dpr * scale;
        const over = Math.sqrt((w * h) / PIXEL_CAP);
        if (over > 1) {
          w /= over;
          h /= over;
        }
        w = Math.max(2, Math.floor(w));
        h = Math.max(2, Math.floor(h));
        if (canvas.width !== w || canvas.height !== h) {
          canvas.width = w;
          canvas.height = h;
        }
        gl.viewport(0, 0, w, h);
        gl.uniform2f(uRes, w, h);
        upload();
        const fw = Math.floor(cw * dpr);
        const fh = Math.floor(ch * dpr);
        if (fx.width !== fw || fx.height !== fh) {
          fx.width = fw;
          fx.height = fh;
        }
        mapK = Math.max(fw / crop[2], fh / crop[3]);
        mapX = (fw - crop[2] * mapK) / 2 - crop[0] * mapK;
        mapY = (fh - crop[3] * mapK) / 2 - crop[1] * mapK;
      };
      resize();

      // gezegen birimindeki 3B nokta -> ekran
      const proj = (P: V3): [number, number] => [mapX + (PC_X + P[0] * PR) * mapK, mapY + (PC_Y - P[1] * PR) * mapK];
      const hidden = (P: V3) => P[2] < 0 && P[0] * P[0] + P[1] * P[1] < 1;
      // gezegenin üzerine çizgi çizilmez (önden geçen yörünge ve iz kısımları da)
      const overDisk = (P: V3) => P[0] * P[0] + P[1] * P[1] < 1.0;

      const pings: { x: number; y: number; t0: number }[] = [];
      let nextPing = 2;

      const drawFx = (t: number) => {
        const W = fx.width;
        const H = fx.height;
        ctx.clearRect(0, 0, W, H);
        ctx.globalCompositeOperation = "lighter";
        const u = PR * mapK; // gezegen yarıçapı (px)
        const lw = Math.max(1, u / 600);

        // yörüngeler ve uydular
        for (const o of ORBITS) {
          const pt = (a: number): V3 => [
            o.r * (Math.cos(a) * o.u[0] + Math.sin(a) * o.v[0]),
            o.r * (Math.cos(a) * o.u[1] + Math.sin(a) * o.v[1]),
            o.r * (Math.cos(a) * o.u[2] + Math.sin(a) * o.v[2]),
          ];
          ctx.lineWidth = lw;
          const N = 160;
          let prev = pt(0);
          for (let i = 1; i <= N; i++) {
            const cur = pt((i / N) * Math.PI * 2);
            if (!overDisk(prev) && !overDisk(cur)) {
              const front = cur[2] > 0 ? 1 : 0.45;
              const [x0, y0] = proj(prev);
              const [x1, y1] = proj(cur);
              ctx.strokeStyle = `rgba(52,220,255,${0.16 * front})`;
              ctx.beginPath();
              ctx.moveTo(x0, y0);
              ctx.lineTo(x1, y1);
              ctx.stroke();
            }
            prev = cur;
          }
          for (const ph of o.sats) {
            const a = ph + t * o.w;
            const P = pt(a);
            if (hidden(P)) continue;
            // iz
            const dirSign = Math.sign(o.w);
            for (let k = 1; k <= 24; k++) {
              const Pa = pt(a - dirSign * k * 0.018);
              const Pb = pt(a - dirSign * (k - 1) * 0.018);
              if (overDisk(Pa) || overDisk(Pb)) break;
              const [xa, ya] = proj(Pa);
              const [xb, yb] = proj(Pb);
              ctx.strokeStyle = `rgba(120,230,255,${0.5 * (1 - k / 24)})`;
              ctx.lineWidth = lw * 1.6;
              ctx.beginPath();
              ctx.moveTo(xa, ya);
              ctx.lineTo(xb, yb);
              ctx.stroke();
            }
            const [x, y] = proj(P);
            const g = ctx.createRadialGradient(x, y, 0, x, y, u * 0.06);
            g.addColorStop(0, "rgba(140,235,255,0.55)");
            g.addColorStop(1, "rgba(52,220,255,0)");
            ctx.fillStyle = g;
            ctx.fillRect(x - u * 0.06, y - u * 0.06, u * 0.12, u * 0.12);
            ctx.fillStyle = "rgba(255,255,255,0.95)";
            ctx.beginPath();
            ctx.arc(x, y, lw * 2.2, 0, Math.PI * 2);
            ctx.fill();
            const blink = Math.sin(t * 5 + ph * 3) > 0.6 ? 1 : 0;
            if (blink) {
              ctx.fillStyle = "rgba(52,220,255,0.9)";
              ctx.beginPath();
              ctx.arc(x + lw * 4, y, lw * 1.6, 0, Math.PI * 2);
              ctx.fill();
            }
            if (t > nextPing && !overDisk(P)) {
              pings.push({ x, y, t0: t });
              nextPing = t + 2.5 + Math.random() * 2.5;
            }
          }
        }

        // sinyal halkaları
        for (let i = pings.length - 1; i >= 0; i--) {
          const pg = pings[i];
          const age = t - pg.t0;
          if (age > 2) {
            pings.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = `rgba(52,220,255,${0.6 * (1 - age / 2)})`;
          ctx.lineWidth = lw * 1.4;
          ctx.beginPath();
          ctx.arc(pg.x, pg.y, u * (0.02 + age * 0.12), 0, Math.PI * 2);
          ctx.stroke();
        }

        ctx.globalCompositeOperation = "source-over";
      };

      const t0 = performance.now() - 5000;
      let lastDraw = 0;
      let acc = 0;
      let frames = 0;
      let first = true;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const since = now - lastDraw;
        if (since < frameMs - 2) return;
        lastDraw = now;
        const t = (now - t0) / 1000;
        gl.uniform1f(uTime, t);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        drawFx(t);
        if (first) {
          first = false;
          setLive(true);
          return;
        }
        if (since < 100) {
          acc += since;
          frames++;
        }
        if (acc > 1500) {
          if (acc / frames > frameMs * 1.3) {
            if (scale > 0.5) {
              scale *= 0.85;
              resize();
            } else frameMs = 1000 / 30;
          }
          acc = 0;
          frames = 0;
        }
      };
      raf = requestAnimationFrame(frame);

      let resizeTimer = 0;
      const onResize = () => {
        clearTimeout(resizeTimer);
        resizeTimer = window.setTimeout(resize, 150);
      };
      const onVisibility = () => {
        if (document.hidden) {
          cancelAnimationFrame(raf);
          raf = 0;
        } else if (!raf) {
          raf = requestAnimationFrame(frame);
        }
      };
      const onLost = (e: Event) => {
        e.preventDefault();
        cancelAnimationFrame(raf);
        raf = 0;
        setLive(false);
      };
      window.addEventListener("resize", onResize, { passive: true });
      document.addEventListener("visibilitychange", onVisibility);
      canvas.addEventListener("webglcontextlost", onLost);
      cleanupGl = () => {
        clearTimeout(resizeTimer);
        window.removeEventListener("resize", onResize);
        document.removeEventListener("visibilitychange", onVisibility);
        canvas.removeEventListener("webglcontextlost", onLost);
      };
    };

    if (img.complete && img.naturalWidth) start();
    else img.addEventListener("load", start, { once: true });

    return () => {
      disposed = true;
      img.removeEventListener("load", start);
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      cleanupGl?.();
    };
  }, []);

  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet="/backgrounds/ion-yorunge-mobile.webp" />
        <img
          ref={imgRef}
          src="/backgrounds/ion-yorunge-desktop.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      </picture>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-700"
        style={{ opacity: live ? 1 : 0 }}
        aria-hidden="true"
      />
      <canvas
        ref={fxRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-700"
        style={{ opacity: live ? 1 : 0 }}
        aria-hidden="true"
      />
      {/* logonun arkasında hafif karartma (aydınlık bulutların önünde okunurluk) */}
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(ellipse 22% 34% at 50% 48%, rgba(2,4,10,0.38) 0%, rgba(2,4,10,0.18) 55%, transparent 100%)" }}
      />
      <div ref={dimRef} className="absolute inset-0 bg-[#030308]" style={{ opacity: 0 }} />
    </>
  );
}

export default memo(EarthWatchBackground);
