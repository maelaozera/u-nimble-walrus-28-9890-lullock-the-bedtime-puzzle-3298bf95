// Lullock — dunia: state sesi, cincin, penyelarasan, fase permainan.
// Murni logika; tidak menggambar dan tidak menyentuh DOM.
import { CONFIG, angleGap } from './config.js';
import { createBreathing, updateBreathing } from './breathing.js';

// RNG deterministik (mulberry32) supaya ?shot=...&seed=... stabil.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function next() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createWorld(seed) {
  const rng = mulberry32(seed);
  const stars = [];
  for (let i = 0; i < CONFIG.stars.count; i += 1) {
    stars.push({
      x: rng() * CONFIG.canvas.width,
      y: rng() * CONFIG.canvas.height * 0.72,
      r: 0.6 + rng() * 1.5,
      twinkle: rng() * Math.PI * 2,
      speed: 0.4 + rng() * 0.9,
    });
  }
  const fireflies = [];
  for (let i = 0; i < CONFIG.fireflies.count; i += 1) {
    fireflies.push({
      x: 60 + rng() * (CONFIG.canvas.width - 120),
      y: 120 + rng() * (CONFIG.canvas.height - 260),
      phase: rng() * Math.PI * 2,
      drift: 6 + rng() * 14,
      speed: 0.12 + rng() * 0.2,
    });
  }
  const rings = CONFIG.rings.map((def, index) => ({
    index,
    radius: def.radius,
    lanterns: def.lanterns.slice(),
    target: def.target,
    // Mulai jauh dari target supaya pemain benar-benar memutar.
    angle: def.target + (index === 0 ? 1.7 : index === 1 ? -2.2 : 2.6),
    settled: false,
    settleFlash: 0,
  }));
  return {
    seed,
    time: 0,
    phase: 'title', // title -> play -> breathing -> sleep
    rings,
    selected: 1,
    dim: 0,
    settledCount: 0,
    breath: createBreathing(),
    stars,
    fireflies,
    hint: '',
    hintUntil: 0,
  };
}

export function startSession(world) {
  if (world.phase !== 'title') return;
  world.phase = 'play';
  showHint(world, 'Putar cincinnya perlahan — ← → atau seret dengan mouse', 6);
}

export function showHint(world, text, seconds) {
  world.hint = text;
  world.hintUntil = world.time + seconds;
}

// ---- putaran dan penyelarasan ----

// Jarak sudut cincin ke targetnya (0 berarti selaras sempurna).
export function ringGap(ring) {
  return Math.abs(angleGap(ring.angle, ring.target));
}

// Cincin dianggap selaras bila semua lenteranya dekat dengan bintangnya.
// Karena lentera dan bintang berbagi pola sudut yang sama, cukup satu offset.
export function ringAligned(ring) {
  return ringGap(ring) < CONFIG.alignTolerance;
}

export function rotateRing(world, index, delta) {
  const ring = world.rings[index];
  if (!ring || ring.settled || world.phase !== 'play') return;
  ring.angle += delta;
}

export function rotateSelected(world, delta) {
  rotateRing(world, world.selected, delta);
}

export function selectRing(world, index) {
  if (index < 0 || index >= world.rings.length) return;
  world.selected = index;
}

export function cycleSelection(world, direction) {
  const n = world.rings.length;
  let next = world.selected + direction;
  // Lewati cincin yang sudah selaras — tidak perlu diputar lagi.
  for (let i = 0; i < n; i += 1) {
    const wrapped = ((next % n) + n) % n;
    if (!world.rings[wrapped].settled) {
      world.selected = wrapped;
      return;
    }
    next += direction;
  }
}

// ---- update per frame ----

export function updateWorld(world, dt, onSettled) {
  world.time += dt;
  for (const ring of world.rings) {
    if (ring.settleFlash > 0) ring.settleFlash = Math.max(0, ring.settleFlash - dt);
  }

  if (world.phase === 'play') {
    for (const ring of world.rings) {
      if (ring.settled) continue;
      // Magnet lembut: bila sudah dekat, cincin merayap sendiri ke rasi.
      const gap = angleGap(ring.target, ring.angle);
      if (Math.abs(gap) < CONFIG.magnetRadius) {
        ring.angle += gap * CONFIG.magnetPull * dt;
      }
      if (ringAligned(ring)) {
        ring.settled = true;
        ring.angle = ring.target;
        ring.settleFlash = 1.2;
        world.settledCount += 1;
        world.dim = Math.min(3, world.settledCount);
        if (typeof onSettled === 'function') onSettled(ring);
        if (world.settledCount >= world.rings.length) {
          world.phase = 'breathing';
          showHint(world, '', 0);
        } else {
          showHint(world, 'Satu rasi menyala. Adegan meredup, suara melembut.', 5);
          cycleSelection(world, 1);
        }
      }
    }
  }

  if (world.phase === 'breathing') {
    const done = updateBreathing(world.breath, dt);
    if (done) world.phase = 'sleep';
  }
}

export function restartWorld(world) {
  const fresh = createWorld(world.seed);
  fresh.phase = 'play';
  return fresh;
}
