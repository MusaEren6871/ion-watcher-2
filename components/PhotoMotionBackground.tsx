"use client";

/**
 * Fotoğraf hareketli arka plan (WAF / ONE sitelerindeki yöntem):
 * görsel sabittir ve tarayıcı tarafından tam çözünürlükte çizilir (hep net). Üstüne aynı shader'la iki katman:
 *  - akış katmanı (normal karışım): hareket eden bölgede görselin kendi malzemesi akar, dışı saydam;
 *  - ışık katmanı ("screen" karışımı): yalnızca ışık ekler.
 * Sahne (görsel, kesitler, shader) `components/scene*.ts` dosyasında. Dikey ekranlar dikey kesiti alır.
 * Kaydırınca okunurluk için arka plan kararır. prefers-reduced-motion veya WebGL yoksa: yalnızca görsel.
 */

import { memo, useEffect, useRef, useState } from "react";
import { PM_VERT } from "@/components/photoMotion";

export type Scene = {
  name: string;
  desktop: string;
  mobile: string;
  imgW: number;
  imgH: number;
  /** görsellerin asıl görseldeki yeri (px: x0, y0, w, h) */
  cropDesktop: readonly [number, number, number, number];
  cropMobile: readonly [number, number, number, number];
  frag: string;
  /** kesilen yönde görselin hangi noktası korunur (0..1, object-position); varsayılan orta */
  focus?: readonly [number, number];
  /** logonun arkasında okunurluk için hafif karartma (CSS background) */
  logoDim?: string;
  /** kaydırınca en fazla karartma */
  scrollDim?: number;
};

function PhotoMotionBackground({ scene }: { scene: Scene }) {
  const flowRef = useRef<HTMLCanvasElement>(null);
  const lightRef = useRef<HTMLCanvasElement>(null);
  const imgRef = useRef<HTMLImageElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);
  const [fx, fy] = scene.focus ?? [0.5, 0.5];

  useEffect(() => {
    const flowCv = flowRef.current;
    const lightCv = lightRef.current;
    const img = imgRef.current;
    const dim = dimRef.current;
    if (!flowCv || !lightCv || !img || !dim) return;
    const maxDim = scene.scrollDim ?? 0.45;

    let scrollRaf = 0;
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const h = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
        dim.style.opacity = String(h * maxDim);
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
      // <picture> yön değişince (ekran çevirme, pencere boyutu) öbür kesite geçer; ölçüler o an yüklü görselden okunur
      const currentCrop = () => (img.naturalWidth < img.naturalHeight ? scene.cropMobile : scene.cropDesktop);
      const work = document.createElement("canvas");

      const makeLayer = (cv: HTMLCanvasElement, mode: number) => {
        const gl = cv.getContext("webgl", {
          antialias: false,
          alpha: mode === 0,
          premultipliedAlpha: true,
          preserveDrawingBuffer: false,
        });
        if (!gl || gl.isContextLost()) return null;
        const compile = (type: number, src: string) => {
          const sh = gl.createShader(type)!;
          gl.shaderSource(sh, src);
          gl.compileShader(sh);
          if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
            console.warn(`${scene.name} shader derlenemedi:`, gl.getShaderInfoLog(sh));
            return null;
          }
          return sh;
        };
        const vs = compile(gl.VERTEX_SHADER, PM_VERT);
        const fs = compile(gl.FRAGMENT_SHADER, scene.frag);
        if (!vs || !fs) return null;
        const prog = gl.createProgram()!;
        gl.attachShader(prog, vs);
        gl.attachShader(prog, fs);
        gl.linkProgram(prog);
        if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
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
        const uK = gl.getUniformLocation(prog, "uK");
        const uCrop = gl.getUniformLocation(prog, "uCrop");
        gl.uniform2f(gl.getUniformLocation(prog, "uPos"), fx, fy);
        gl.uniform2f(gl.getUniformLocation(prog, "uImgSize"), scene.imgW, scene.imgH);
        gl.uniform1f(gl.getUniformLocation(prog, "uMode"), mode);
        gl.uniform1i(gl.getUniformLocation(prog, "uImg"), 0);
        const tex = gl.createTexture();
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

        // Doku ekranda kaplayacağı boyuta tarayıcının kaliteli küçültmesiyle indirilir
        // (mipmap olmadan büyük oranlı küçültme ayrıntıyı kırpar).
        let texW = 0;
        let texSrc = "";
        const upload = () => {
          const iw = img.naturalWidth;
          const ih = img.naturalHeight;
          const k = Math.min(1, Math.max(cv.width / iw, cv.height / ih) * 1.15);
          const w = Math.round(iw * k);
          const h = Math.round(ih * k);
          if (texSrc === img.currentSrc && Math.abs(w - texW) < 32) return;
          texW = w;
          texSrc = img.currentSrc;
          if (k >= 0.999) {
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
          } else {
            work.width = w;
            work.height = h;
            const ctx = work.getContext("2d")!;
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.drawImage(img, 0, 0, w, h);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, work);
          }
          gl.uniform2f(uTex, w, h);
        };
        const setSize = (w: number, h: number) => {
          if (cv.width !== w || cv.height !== h) {
            cv.width = w;
            cv.height = h;
          }
          const crop = currentCrop();
          gl.viewport(0, 0, w, h);
          gl.uniform4f(uCrop, crop[0] / scene.imgW, crop[1] / scene.imgH, crop[2] / scene.imgW, crop[3] / scene.imgH);
          gl.uniform2f(uRes, w, h);
          gl.uniform1f(uK, Math.max(w / crop[2], h / crop[3]));
          upload();
        };
        const draw = (t: number) => {
          gl.uniform1f(uTime, t);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };
        return { setSize, draw };
      };

      const flowL = makeLayer(flowCv, 0);
      const lightL = makeLayer(lightCv, 1);
      if (!flowL || !lightL) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const PIXEL_CAP = 2.6e6;
      let scale = 1;
      let frameMs = 1000 / 60;
      const resize = () => {
        let w = lightCv.clientWidth * dpr * scale;
        let h = lightCv.clientHeight * dpr * scale;
        const over = Math.sqrt((w * h) / PIXEL_CAP);
        if (over > 1) {
          w /= over;
          h /= over;
        }
        const W = Math.max(2, Math.floor(w));
        const H = Math.max(2, Math.floor(h));
        flowL.setSize(W, H);
        lightL.setSize(W, H);
      };
      resize();

      const t0 = performance.now() - 6000;
      let lastDraw = 0;
      let acc = 0;
      let frames = 0;
      let first = true;
      let warmUntil = 0;
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        const since = now - lastDraw;
        // yüksek tazelemeli ekranlarda (120/144 Hz) her ikinci kare çizilir; eşik ekran karesine göre gevşek
        if (since < frameMs - 7) return;
        lastDraw = now;
        const t = (now - t0) / 1000;
        flowL.draw(t);
        lightL.draw(t);
        if (first) {
          first = false;
          warmUntil = now + 2500;
          setLive(true);
          return;
        }
        // açılıştaki takılmalar (yükleme, derleme) ölçülmez: çözünürlük boşuna düşüp görüntü yumuşamasın
        if (now < warmUntil) return;
        // kare hızı gerçekten tutmuyorsa (~38 fps altı) önce efekt çözünürlüğü, en sonda kare hızı düşer
        if (since < 100) {
          acc += since;
          frames++;
        }
        if (acc > 1500) {
          if (acc / frames > Math.max(frameMs * 1.3, 26)) {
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
      img.addEventListener("load", resize); // öbür kesit yüklendi: kesit, doku ve ölçek birlikte yenilenir
      document.addEventListener("visibilitychange", onVisibility);
      flowCv.addEventListener("webglcontextlost", onLost);
      lightCv.addEventListener("webglcontextlost", onLost);
      cleanupGl = () => {
        clearTimeout(resizeTimer);
        window.removeEventListener("resize", onResize);
        img.removeEventListener("load", resize);
        document.removeEventListener("visibilitychange", onVisibility);
        flowCv.removeEventListener("webglcontextlost", onLost);
        lightCv.removeEventListener("webglcontextlost", onLost);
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
  }, [scene, fx, fy]);

  return (
    <>
      <picture>
        {/* dikey ekranlar (telefon ve dikey tablet) dikey kesiti alır */}
        <source media="(orientation: portrait)" srcSet={scene.mobile} />
        <img
          ref={imgRef}
          src={scene.desktop}
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: `${fx * 100}% ${fy * 100}%` }}
        />
      </picture>
      {/* akış katmanı: hareket eden bölgede görselin kendi malzemesi */}
      <canvas
        ref={flowRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-1000"
        style={{ opacity: live ? 1 : 0 }}
        aria-hidden="true"
      />
      {/* ışık katmanı: siyah zemin üzerinde yalnızca ışık, "screen" ile biner */}
      <canvas
        ref={lightRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-1000"
        style={{ opacity: live ? 1 : 0, mixBlendMode: "screen" }}
        aria-hidden="true"
      />
      {scene.logoDim && <div className="absolute inset-0" style={{ background: scene.logoDim }} />}
      <div ref={dimRef} className="absolute inset-0 bg-[#030308]" style={{ opacity: 0 }} />
    </>
  );
}

export default memo(PhotoMotionBackground);
