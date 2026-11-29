// Lullock — renderer canvas: langit malam, bulan, cincin lentera, rasi.
// Palet kontras rendah yang tetap terbaca saat adegan meredup.
import { CONFIG, brightnessAt } from './config.js';
import { ringGap } from './world.js';
import {
  breathScale,
  breathLabel,
  breathCaption,
  breathCenter,
  breathBaseRadius,
} from './breathing.js';

const { width: W, height: H } = CONFIG.canvas;
const { x: CX, y: CY } = CONFIG.center;

export function drawWorld(ctx, world) {
  const bright = brightnessAt(world.dim);
  drawSky(ctx, world, bright);
  drawMoon(ctx, world, bright);
  drawHills(ctx, bright);
  drawRings(ctx, world, bright);
  drawFireflies(ctx, world, bright);
  applyDimVeil(ctx, world);
  drawOverlayText(ctx, world, bright);
}

// ---- langit ----

function drawSky(ctx, world, bright) {
  const p = CONFIG.palette;
  const grad = ctx.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, shade(p.skyTop, bright));
  grad.addColorStop(0.55, shade(p.skyMid, bright));
  grad.addColorStop(1, shade(p.skyBottom, bright));
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  for (const star of world.stars) {
    const tw = 0.55 + 0.45 * Math.sin(world.time * star.speed + star.twinkle);
    ctx.globalAlpha = 0.75 * tw * (0.55 + 0.45 * bright);
    ctx.fillStyle = p.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawMoon(ctx, world, bright) {
  const p = CONFIG.palette;
  const mx = 1050;
  const my = 130;
  const glow = ctx.createRadialGradient(mx, my, 10, mx, my, 120);
  glow.addColorStop(0, withAlpha(p.moonGlow, 0.5 * bright + 0.1));
  glow.addColorStop(1, withAlpha(p.moonGlow, 0));
  ctx.fillStyle = glow;
  ctx.fillRect(mx - 130, my - 130, 260, 260);
  ctx.fillStyle = shade(p.moon, 0.65 + 0.35 * bright);
  ctx.beginPath();
  ctx.arc(mx, my, 52, 0, Math.PI * 2);
  ctx.fill();
  // Kawah bulan yang samar.
  ctx.fillStyle = withAlpha('#cbb98a', 0.5);
  ctx.beginPath();
  ctx.arc(mx - 16, my - 10, 9, 0, Math.PI * 2);
  ctx.arc(mx + 14, my + 14, 6, 0, Math.PI * 2);
  ctx.arc(mx + 18, my - 20, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawHills(ctx, bright) {
  const p = CONFIG.palette;
  ctx.fillStyle = shade(p.hill, 0.5 + 0.5 * bright);
  ctx.beginPath();
  ctx.moveTo(0, H);
  ctx.lineTo(0, 690);
  ctx.bezierCurveTo(280, 640, 520, 720, 820, 678);
  ctx.bezierCurveTo(1020, 652, 1150, 700, W, 672);
  ctx.lineTo(W, H);
  ctx.closePath();
  ctx.fill();
}

function drawFireflies(ctx, world, bright) {
  const p = CONFIG.palette;
  for (const f of world.fireflies) {
    const x = f.x + Math.sin(world.time * f.speed + f.phase) * f.drift;
    const y = f.y + Math.cos(world.time * f.speed * 0.8 + f.phase) * f.drift * 0.5;
    const glow = 0.35 + 0.3 * Math.sin(world.time * 0.9 + f.phase * 2);
    ctx.globalAlpha = Math.max(0, glow) * (0.5 + 0.5 * bright);
    ctx.fillStyle = p.firefly;
    ctx.beginPath();
    ctx.arc(x, y, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// ---- cincin, rasi, lentera ----

function drawRings(ctx, world, bright) {
  const p = CONFIG.palette;
  if (world.phase === 'breathing' || world.phase === 'sleep') {
    drawSettledRingsQuiet(ctx, world, bright);
    return;
  }
  world.rings.forEach((ring, index) => {
    const def = CONFIG.rings[index];
    const settled = ring.settled;
    const selected = world.selected === index && !settled && world.phase === 'play';

    // Garis cincin.
    ctx.strokeStyle = settled
      ? withAlpha(p.ringSettled, 0.85)
      : withAlpha(selected ? p.ringSelected : p.ring, selected ? 0.8 : 0.45);
    ctx.lineWidth = selected ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(CX, CY, ring.radius, 0, Math.PI * 2);
    ctx.stroke();

    // Rasi bintang: bintang-bintang redup dihubungkan garis tipis.
    const gap = ringGap(ring);
    const near = Math.max(0, 1 - gap / 0.9);
    ctx.strokeStyle = withAlpha(p.constellation, 0.25 + 0.45 * near);
    ctx.lineWidth = 1;
    ctx.beginPath();
    def.lanterns.forEach((rel, i) => {
      const a = def.target + rel;
      const x = CX + Math.cos(a) * ring.radius;
      const y = CY + Math.sin(a) * ring.radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.stroke();
    def.lanterns.forEach((rel) => {
      const a = def.target + rel;
      const x = CX + Math.cos(a) * ring.radius;
      const y = CY + Math.sin(a) * ring.radius;
      ctx.fillStyle = withAlpha(p.star, 0.5 + 0.5 * near);
      ctx.beginPath();
      ctx.arc(x, y, 3.5, 0, Math.PI * 2);
      ctx.fill();
    });

    // Lentera: makin dekat ke bintangnya, makin hangat cahayanya.
    ring.lanterns.forEach((rel) => {
      const a = ring.angle + rel;
      const x = CX + Math.cos(a) * ring.radius;
      const y = CY + Math.sin(a) * ring.radius;
      const starGap = Math.abs(((a - (def.target + rel)) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI);
      const warmth = settled ? 1 : Math.max(0, 1 - starGap / 0.6);
      const r = 7 + warmth * 4 + (ring.settleFlash > 0 ? ring.settleFlash * 5 : 0);
      const glow = ctx.createRadialGradient(x, y, 1, x, y, r * 3.2);
      glow.addColorStop(0, withAlpha(p.lantern, 0.55 + 0.4 * warmth));
      glow.addColorStop(1, withAlpha(p.lantern, 0));
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = settled ? p.ringSettled : p.lanternCore;
      ctx.beginPath();
      ctx.arc(x, y, r * 0.62, 0, Math.PI * 2);
      ctx.fill();
    });

    if (selected) {
      ctx.fillStyle = withAlpha(p.textSoft, 0.9);
      ctx.font = '15px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.fillText(def.label + ' — putar dengan ← →', CX, CY + ring.radius + 26);
    }
  });
}

// Saat napas dimulai, cincin yang selaras tinggal sebagai lingkaran emas redup.
function drawSettledRingsQuiet(ctx, world, bright) {
  const p = CONFIG.palette;
  world.rings.forEach((ring) => {
    ctx.strokeStyle = withAlpha(p.ringSettled, 0.35 * bright + 0.1);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(CX, CY, ring.radius, 0, Math.PI * 2);
    ctx.stroke();
  });
}

// ---- selubung redup ----

function applyDimVeil(ctx, world) {
  const veil = CONFIG.dim.veilAlpha[world.dim] || 0;
  if (veil <= 0) return;
  ctx.fillStyle = withAlpha(CONFIG.palette.dimVeil, veil);
  ctx.fillRect(0, 0, W, H);
}

// ---- teks layar: judul, petunjuk, napas, tidur ----

function drawOverlayText(ctx, world, bright) {
  const p = CONFIG.palette;
  ctx.textAlign = 'center';

  if (world.phase === 'title') {
    ctx.fillStyle = p.text;
    ctx.font = '64px Georgia, serif';
    ctx.fillText('Lullock', CX, 210);
    ctx.fillStyle = p.textSoft;
    ctx.font = '21px Georgia, serif';
    ctx.fillText('Puzzle tidur yang meredup — satu sesi, tiga rasi, lalu napas.', CX, 252);
    ctx.fillText('Putar cincinnya perlahan sampai tiap lentera bertemu bintangnya.', CX, 284);
    ctx.fillStyle = withAlpha(p.text, 0.65 + 0.35 * Math.sin(world.time * 1.4));
    ctx.font = '18px Georgia, serif';
    ctx.fillText('Klik atau tekan tombol apa saja untuk mulai', CX, 620);
    ctx.fillStyle = p.textSoft;
    ctx.font = '15px Georgia, serif';
    ctx.fillText('← → memutar · ↑ ↓ memilih cincin · seret dengan mouse · M bisu', CX, 660);
    return;
  }

  if (world.phase === 'play') {
    const settled = world.settledCount;
    ctx.fillStyle = p.textSoft;
    ctx.font = '17px Georgia, serif';
    ctx.fillText(
      settled === 0
        ? 'Selaraskan ketiga rasi — tidak ada skor, tidak ada waktu, tidak ada yang gagal.'
        : `Rasi selaras: ${settled} dari 3 — adegan makin redup, suara makin lembut.`,
      CX,
      64,
    );
    if (world.time < world.hintUntil && world.hint) {
      ctx.fillStyle = withAlpha(p.text, 0.9);
      ctx.font = '18px Georgia, serif';
      ctx.fillText(world.hint, CX, 748);
    }
    return;
  }

  if (world.phase === 'breathing') {
    const center = breathCenter();
    const radius = breathBaseRadius() * breathScale(world.breath);
    const glow = ctx.createRadialGradient(center.x, center.y, 10, center.x, center.y, radius + 70);
    glow.addColorStop(0, withAlpha(p.breath, 0.34));
    glow.addColorStop(1, withAlpha(p.breath, 0));
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius + 70, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = withAlpha(p.breath, 0.85);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(center.x, center.y, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = p.text;
    ctx.font = '40px Georgia, serif';
    ctx.fillText(breathLabel(world.breath), center.x, center.y + 14);
    ctx.fillStyle = p.textSoft;
    ctx.font = '19px Georgia, serif';
    ctx.fillText(breathCaption(world.breath), center.x, center.y + radius + 46);
    ctx.fillText('Semua rasi telah menyala. Kini bernapaslah pelan.', CX, 84);
    return;
  }

  // sleep
  ctx.fillStyle = p.text;
  ctx.font = '52px Georgia, serif';
  ctx.fillText('Selamat tidur', CX, 300);
  ctx.fillStyle = p.textSoft;
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Lullock meredup bersamamu. Sampai jumpa di pagi hari.', CX, 344);
  ctx.fillStyle = withAlpha(p.text, 0.6);
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Tekan R untuk mengulang sesi yang sama tenangnya.', CX, 700);
}

// ---- warna ----

function hexRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function shade(hex, factor) {
  const [r, g, b] = hexRgb(hex);
  const f = Math.max(0, Math.min(1, factor));
  return `rgb(${Math.round(r * f)}, ${Math.round(g * f)}, ${Math.round(b * f)})`;
}

function withAlpha(hex, alpha) {
  const [r, g, b] = hexRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${Math.max(0, Math.min(1, alpha))})`;
}
