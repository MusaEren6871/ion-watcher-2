"use client";

/**
 * ARKA PLAN SEÇENEĞİ 2 — REAKTÖR TÜNELİ, KAYDIRMAYLA ÇALIŞIR
 * Reaktör çekirdeğine uzanan on iki yüzlü bir erişim tünelinin eksenindeyiz
 * (`components/coreTunnelShader.ts`). Kamera SABİT bakar: tünelin kaybolma noktası
 * logonun tam arkasındadır ve sis sayesinde koyudur; yakındaki kaburgalar logoyu çerçeveler.
 * Kaydırma tüneli "çalıştırır":
 *   - Volan: her kaydırma tünele hız verir; kaburgalar kameranın yanından akıp geçer.
 *     Kaydırma durunca yavaşça rölanti akışına iner. Yukarı kaydırma geri akıtır.
 *   - Hızlıyken tünel hafifçe yatar (roll), yavaşlayınca düzelir.
 *   - Güç dalgası: kaydırma hızı şeritleri, kanal ışıklarını ve uzaktaki çekirdeği parlatır;
 *     enerji darbeleri ve titreşimler hızlanır. Hızlı yükselir, yavaş söner.
 *   - Sayfada ilerledikçe tünelin taban parlaklığı artar.
 * Çözünürlük kare süresine göre ayarlanır.
 * prefers-reduced-motion veya WebGL yoksa: aynı kompozisyondaki 4K görsel.
 */

import { memo, useEffect, useRef, useState } from "react";
import { CORE_TUNNEL_FRAG, CORE_TUNNEL_VERT } from "@/components/coreTunnelShader";

const ease = (t: number) => t * t * (3 - 2 * t);

function CoreTunnelBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const dimRef = useRef<HTMLDivElement>(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    const dim = dimRef.current;
    if (!canvas || !dim) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let scrollRaf = 0;
    const progress = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      return max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
    };
    const onScroll = () => {
      if (scrollRaf) return;
      scrollRaf = requestAnimationFrame(() => {
        scrollRaf = 0;
        const h = Math.min(1, window.scrollY / (window.innerHeight * 0.9));
        dim.style.opacity = String(h * 0.42);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const bail = () => window.removeEventListener("scroll", onScroll);
    if (reduceMotion) return bail;

    const gl = canvas.getContext("webgl", { antialias: false, alpha: false, powerPreference: "high-performance", preserveDrawingBuffer: false });
    if (!gl || gl.isContextLost()) return bail;
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.warn("Reaktör tüneli shader derlenemedi:", gl.getShaderInfoLog(sh));
        return null;
      }
      return sh;
    };
    const vs = compile(gl.VERTEX_SHADER, CORE_TUNNEL_VERT);
    const fs = compile(gl.FRAGMENT_SHADER, CORE_TUNNEL_FRAG);
    if (!vs || !fs) return bail;
    const prog = gl.createProgram()!;
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return bail;
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, "a");
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = (name: string) => gl.getUniformLocation(prog, name);
    const uRes = U("uRes"), uOff = U("uOff"), uTime = U("uTime"), uFov = U("uFov");
    const uTravel = U("uTravel"), uSpin = U("uSpin"), uSurge = U("uSurge"), uPower = U("uPower");
    gl.uniform2f(uOff, 0, 0);

    const isMobile = window.innerWidth < 768;
    let scale = isMobile ? 0.7 : 0.8;
    const minScale = 0.35;
    const maxScale = 1;
    const resize = () => {
      const w = Math.max(2, Math.floor(canvas.clientWidth * scale));
      const h = Math.max(2, Math.floor(canvas.clientHeight * scale));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    let smooth = progress();
    let lastY = window.scrollY;
    const IDLE = 0.35; // rölanti akış hızı (birim/s; kaburga aralığı 1,6)
    let vel = IDLE; // volan: tünelin akış hızı
    let travel = 0; // kat edilen yol
    let spin = 0; // tünelin dönme açısı
    let surge = 0; // güç dalgası 0..1
    let engine = 7.3; // kaydırma hızıyla hızlanan iç zaman (darbeler, titreşim); yedek görselle aynı başlangıç
    let raf = 0;
    let last = performance.now();
    let acc = 0;
    let frames = 0;
    let first = true;
    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      smooth += (progress() - smooth) * (1 - Math.exp(-dt * 3.0));
      // volan: kaydırma miktarı (ekran yüksekliği cinsinden) hıza itki verir
      const y = window.scrollY;
      const dy = (y - lastY) / Math.max(1, window.innerHeight);
      lastY = y;
      vel = Math.max(-8, Math.min(8, vel + dy * 9));
      const idle = IDLE * Math.sign(vel || 1);
      vel = idle + (vel - idle) * Math.exp(-dt * 1.1);
      if (process.env.NODE_ENV !== "production") {
        // test: window.__tunnelAt = 0..1 ilerleme, window.__tunnelSpeed = akış hızı
        const w = window as unknown as { __tunnelAt?: number; __tunnelSpeed?: number };
        if (typeof w.__tunnelAt === "number") smooth = w.__tunnelAt;
        if (typeof w.__tunnelSpeed === "number") vel = w.__tunnelSpeed;
      }
      travel = (travel + vel * dt) % 16000;
      // hızlıyken hafif yatış (roll); yavaşlayınca düzelir
      const bank = Math.max(-0.22, Math.min(0.22, (vel - idle) * 0.03));
      spin += (bank - spin) * (1 - Math.exp(-dt * 2.5));
      const target = Math.min(1, Math.max(0, (Math.abs(vel) - IDLE) / 5));
      surge += (target - surge) * (1 - Math.exp(-dt * (target > surge ? 6 : 1.5)));
      engine += dt * (1 + 1.5 * surge);
      const base = ease(Math.min(1, smooth / 0.45));
      const portrait = canvas.width < canvas.height ? 1 : 0;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, engine);
      gl.uniform1f(uFov, 0.42 * (1 + 0.3 * portrait));
      gl.uniform1f(uTravel, travel);
      gl.uniform1f(uSpin, spin);
      gl.uniform1f(uSurge, surge);
      gl.uniform1f(uPower, 0.8 + 0.35 * base);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      if (first) {
        first = false;
        setLive(true);
      }
      if (dt < 0.06) {
        acc += dt;
        frames++;
      }
      if (acc > 1) {
        const ms = (acc / frames) * 1000;
        const prev = scale;
        if (ms > 22) scale = Math.max(minScale, scale * 0.88);
        else if (ms < 13) scale = Math.min(maxScale, scale * 1.05);
        if (Math.abs(scale - prev) > 1e-3) resize();
        acc = 0;
        frames = 0;
      }
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    const onResize = () => resize();
    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
      } else if (!raf) {
        last = performance.now();
        lastY = window.scrollY;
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
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(scrollRaf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onLost);
    };
  }, []);

  return (
    <>
      <picture>
        <source media="(max-width: 767px)" srcSet="/backgrounds/ion-tunel-mobile.webp" />
        <img
          src="/backgrounds/ion-tunel-desktop.webp"
          alt=""
          aria-hidden="true"
          decoding="async"
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover transition-opacity duration-700"
          style={{ opacity: live ? 0 : 1 }}
        />
      </picture>
      <canvas
        ref={canvasRef}
        className="absolute inset-0 h-full w-full transition-opacity duration-700"
        style={{ opacity: live ? 1 : 0 }}
        aria-hidden="true"
      />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgba(3,3,8,0.5)_100%)]" />
      <div ref={dimRef} className="absolute inset-0 bg-[#030308]" style={{ opacity: 0 }} />
    </>
  );
}

export default memo(CoreTunnelBackground);
