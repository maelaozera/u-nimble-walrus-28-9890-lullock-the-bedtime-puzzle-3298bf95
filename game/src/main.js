// Lullock — boot: kanvas, loop tetap, wiring input + audio + shot.
import { CONFIG } from './config.js';
import {
  createWorld,
  startSession,
  updateWorld,
  rotateSelected,
  rotateRing,
  selectRing,
  cycleSelection,
  restartWorld,
} from './world.js';
import { drawWorld } from './render.js';
import { createInput, pollKeys } from './input.js';
import {
  createAudio,
  ensureAudio,
  setCalm,
  playChime,
  toggleMute,
  muteLabel,
} from './audio.js';
import { applyShot, shotFromUrl, seedFromUrl } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const muteButton = document.getElementById('mute');

let world = createWorld(seedFromUrl(window.location.search));
const audio = createAudio();
const shot = shotFromUrl(window.location.search);
if (shot) applyShot(world, shot);

const input = createInput(canvas, {
  onRotate: (index, delta) => {
    rotateRing(world, index, delta);
  },
  onRotateSelected: (delta) => {
    rotateSelected(world, delta);
  },
  onSelect: (index) => {
    selectRing(world, index);
  },
  onCycleSelection: (direction) => {
    cycleSelection(world, direction);
  },
  onConfirm: () => {
    ensureAudio(audio);
    startSession(world);
  },
  onToggleMute: () => {
    ensureAudio(audio);
    toggleMute(audio);
    syncMuteButton();
  },
  onRestart: () => {
    world = restartWorld(world);
    if (shot) applyShot(world, shot);
  },
});

if (muteButton) {
  muteButton.addEventListener('click', () => {
    ensureAudio(audio);
    toggleMute(audio);
    syncMuteButton();
  });
}

function syncMuteButton() {
  if (muteButton) muteButton.textContent = muteLabel(audio);
}

let lastNow = performance.now();

function frame(now) {
  const dt = Math.min(0.05, Math.max(0, (now - lastNow) / 1000));
  lastNow = now;
  pollKeys(input, dt);
  const settledBefore = world.settledCount;
  updateWorld(world, dt, (ring) => {
    playChime(audio);
    setCalm(audio, world.dim);
  });
  if (world.settledCount !== settledBefore && audio.started) {
    setCalm(audio, world.dim);
  }
  drawWorld(ctx, world);
  requestAnimationFrame(frame);
}

syncMuteButton();
requestAnimationFrame(frame);

// ---- diagnostik ringan (dipakai saat menguji ?shot= di browser) ----
// Membiarkan penguji membaca state dunia dari konsol tanpa mengubah game.
window.__lullock = {
  get world() {
    return world;
  },
  get audio() {
    return audio;
  },
};
