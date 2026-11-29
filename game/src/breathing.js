// Lullock — isyarat napas penutup: tarik 4 detik, hembus 6 detik, 3 kali.
// Lingkaran tumbuh saat menarik napas, mengecil saat menghembuskan.
import { CONFIG } from './config.js';

export function createBreathing() {
  return {
    cycle: 0, // siklus yang sedang berjalan, 0-based
    phase: 'inhale', // 'inhale' | 'exhale'
    t: 0, // detik dalam fase ini
    done: false,
  };
}

// Maju satu langkah waktu; mengembalikan true bila seluruh napas selesai.
export function updateBreathing(breath, dt) {
  if (breath.done) return true;
  breath.t += dt;
  const cfg = CONFIG.breathing;
  if (breath.phase === 'inhale' && breath.t >= cfg.inhaleMs / 1000) {
    breath.phase = 'exhale';
    breath.t = 0;
  } else if (breath.phase === 'exhale' && breath.t >= cfg.exhaleMs / 1000) {
    breath.cycle += 1;
    breath.t = 0;
    if (breath.cycle >= cfg.cycles) {
      breath.done = true;
      return true;
    }
    breath.phase = 'inhale';
  }
  return false;
}

// 0..1: seberapa besar lingkaran napas saat ini (0 kecil, 1 penuh).
export function breathScale(breath) {
  const cfg = CONFIG.breathing;
  if (breath.phase === 'inhale') {
    const p = Math.min(1, breath.t / (cfg.inhaleMs / 1000));
    return 0.45 + 0.55 * easeInOut(p);
  }
  const p = Math.min(1, breath.t / (cfg.exhaleMs / 1000));
  return 1.0 - 0.55 * easeInOut(p);
}

// Kata yang ditampilkan pada fase napas ini.
export function breathLabel(breath) {
  const cfg = CONFIG.breathing;
  return breath.phase === 'inhale' ? cfg.inhaleLabel : cfg.exhaleLabel;
}

// Detik tersisa pada fase napas ini, untuk hitung mundur yang tenang.
export function breathSecondsLeft(breath) {
  const cfg = CONFIG.breathing;
  const total = breath.phase === 'inhale' ? cfg.inhaleMs / 1000 : cfg.exhaleMs / 1000;
  return Math.max(0, Math.ceil(total - breath.t));
}

function easeInOut(p) {
  return p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
}

// ---- info tampilan napas ----

// Teks kecil di bawah lingkaran: "Napas 1 dari 3" dan hitung mundur.
export function breathCaption(breath) {
  const cfg = CONFIG.breathing;
  const n = Math.min(breath.cycle + 1, cfg.cycles);
  return `Napas ${n} dari ${cfg.cycles} · ${breathSecondsLeft(breath)}`;
}

// Posisi lingkaran napas di layar (tengah, sedikit di atas pusat cincin).
export function breathCenter() {
  return { x: CONFIG.center.x, y: CONFIG.center.y - 10 };
}

// Radius dasar lingkaran napas dalam piksel.
export function breathBaseRadius() {
  return 150;
}
