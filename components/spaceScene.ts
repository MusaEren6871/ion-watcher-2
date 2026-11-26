/**
 * Uzay arka planları için ortak yardımcılar.
 * Görseller (ion-*.webp) bu proje için shader ile üretildi; sahne geometrisi
 * üretimdeki "p uzayında" tanımlı: p = (piksel - 0.5·çözünürlük) / yükseklik,
 * y yukarı. 4K kaynak: 3840x2160.
 */

export const SRC = { w: 3840, h: 2160 };

export type Crop = { x0: number; w: number; outW: number; outH: number }; // mobil kesit (kaynak px)

export type Mapper = {
  /** p uzayından ekrana (CSS px) */
  p: (x: number, y: number) => [number, number];
  /** p uzayındaki uzunluğu ekrana çevirir */
  len: (l: number) => number;
};

/** object-fit: cover + object-position için eşleyici */
export function makeMapper(W: number, H: number, crop: Crop | null, pos: [number, number] = [0.5, 0.5]): Mapper {
  const imgW = crop ? crop.outW : SRC.w;
  const imgH = crop ? crop.outH : SRC.h;
  const k = crop ? crop.outW / crop.w : 1; // kaynak px → görsel px
  const s = Math.max(W / imgW, H / imgH);
  const offX = (W - imgW * s) * pos[0];
  const offY = (H - imgH * s) * pos[1];
  const x0 = crop ? crop.x0 : 0;
  return {
    p: (x, y) => {
      const sx = SRC.w / 2 + x * SRC.h;
      const sy = SRC.h / 2 - y * SRC.h;
      return [offX + (sx - x0) * k * s, offY + sy * k * s];
    },
    len: (l) => l * SRC.h * k * s,
  };
}

export type TwinkleStar = { x: number; y: number; b: number; tw: number; ph: number };

/** Yüklenen görseldeki gerçek yıldızları (parlak, keskin noktalar) bulur. Koordinatlar görsel oranı (0..1). */
export function detectStars(img: HTMLImageElement, accept: (fx: number, fy: number) => boolean, max: number): TwinkleStar[] {
  const sw = 640;
  const sh = Math.round((sw * img.naturalHeight) / img.naturalWidth);
  const c = document.createElement("canvas");
  c.width = sw;
  c.height = sh;
  const x = c.getContext("2d", { willReadFrequently: true });
  if (!x) return [];
  x.drawImage(img, 0, 0, sw, sh);
  const d = x.getImageData(0, 0, sw, sh).data;
  const L = (px: number, py: number) => {
    const i = (py * sw + px) * 4;
    return d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11;
  };
  const out: TwinkleStar[] = [];
  for (let py = 3; py < sh - 3; py++) {
    for (let px = 3; px < sw - 3; px++) {
      const l = L(px, py);
      if (l < 120) continue;
      let isMax = true;
      let ring = 0;
      for (let dy = -3; dy <= 3 && isMax; dy++)
        for (let dx = -3; dx <= 3; dx++) {
          if (!dx && !dy) continue;
          const n = L(px + dx, py + dy);
          if (n > l) {
            isMax = false;
            break;
          }
          if (Math.abs(dx) === 3 || Math.abs(dy) === 3) ring += n;
        }
      if (!isMax || l - ring / 24 < 45) continue;
      const fx = px / sw;
      const fy = py / sh;
      if (!accept(fx, fy)) continue;
      out.push({ x: fx, y: fy, b: l / 255, tw: 0.008 + Math.random() * 0.03, ph: Math.random() * Math.PI * 2 });
    }
  }
  out.sort((a, b) => b.b - a.b);
  return out.slice(0, max);
}

/** Bir yıldızın parıltısını çizer (yalnızca parlaklık değişir, konum sabit) */
export function drawTwinkle(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, a: number) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, size * 3);
  g.addColorStop(0, `rgba(225, 248, 255, ${a})`);
  g.addColorStop(0.35, `rgba(52, 220, 255, ${a * 0.35})`);
  g.addColorStop(1, "rgba(52, 220, 255, 0)");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, size * 3, 0, Math.PI * 2);
  ctx.fill();
}

export type Meteor = { x: number; y: number; vx: number; vy: number; life: number };

export function drawMeteor(ctx: CanvasRenderingContext2D, m: Meteor) {
  const tx = m.x - m.vx * 12;
  const ty = m.y - m.vy * 12;
  const g = ctx.createLinearGradient(tx, ty, m.x, m.y);
  g.addColorStop(0, "rgba(255,255,255,0)");
  g.addColorStop(1, `rgba(215,248,255,${m.life * 0.8})`);
  ctx.strokeStyle = g;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(tx, ty);
  ctx.lineTo(m.x, m.y);
  ctx.stroke();
  m.x += m.vx;
  m.y += m.vy;
  m.life -= 0.022;
}
