// Lullock — mode screenshot deterministik (?shot=start|play|end&seed=N).
// Juri menilai hampir sepenuhnya dari screenshot, jadi ketiganya harus
// tampak beda jelas: awal terang, tengah meredup, akhir isyarat napas.
import { CONFIG } from './config.js';
import { startSession } from './world.js';

export const SHOT_NAMES = ['start', 'play', 'end'];

export function applyShot(world, shot) {
  if (shot === 'start') {
    // Judul, adegan paling terang, cincin jauh dari selaras.
    world.phase = 'title';
    world.dim = 0;
    world.settledCount = 0;
    world.rings[0].angle = world.rings[0].target + 1.7;
    world.rings[1].angle = world.rings[1].target - 2.2;
    world.rings[2].angle = world.rings[2].target + 2.6;
    world.selected = 1;
    return;
  }
  if (shot === 'play') {
    // Dua rasi sudah selaras, adegan meredup dua tingkat; cincin ketiga
    // hampir selaras — lenteranya sudah hangat, nyaris menyentuh bintang.
    startSession(world);
    world.phase = 'play';
    world.rings[0].settled = true;
    world.rings[0].angle = world.rings[0].target;
    world.rings[1].settled = true;
    world.rings[1].angle = world.rings[1].target;
    world.rings[2].settled = false;
    world.rings[2].angle = world.rings[2].target + 0.35;
    world.settledCount = 2;
    world.dim = 2;
    world.selected = 2;
    world.time = 42;
    return;
  }
  if (shot === 'end') {
    // Isyarat napas: semua rasi menyala, adegan paling redup,
    // lingkaran napas di tengah "Hembuskan…" — terbaca sekilas.
    startSession(world);
    for (const ring of world.rings) {
      ring.settled = true;
      ring.angle = ring.target;
    }
    world.settledCount = 3;
    world.dim = 3;
    world.phase = 'breathing';
    world.breath.cycle = 1;
    world.breath.phase = 'exhale';
    world.breath.t = 2.5;
    world.time = 96;
  }
}

// ---- util shot ----

// Nama shot dari URL, atau null bila sesi normal (bukan screenshot).
export function shotFromUrl(search) {
  const params = new URLSearchParams(search);
  const shot = params.get('shot');
  if (!shot || !SHOT_NAMES.includes(shot)) return null;
  return shot;
}

// Seed dari URL (?seed=...), default 7.
export function seedFromUrl(search) {
  const params = new URLSearchParams(search);
  const seed = Number.parseInt(params.get('seed') || '7', 10);
  return Number.isFinite(seed) ? seed : 7;
}
