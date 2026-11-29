// Lullock — input: keyboard (panah) dan mouse (seret cincin).
// Tidak ada aksi cepat: putaran keyboard sengaja pelan, seretan mengikuti jari.
import { CONFIG } from './config.js';

export function createInput(canvas, handlers) {
  const input = {
    keys: new Set(),
    dragging: false,
    dragRing: -1,
    lastAngle: 0,
    canvas,
    handlers,
  };

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    input.keys.add(event.code);
    const h = input.handlers;
    if (event.code === 'ArrowUp' || event.code === 'ArrowDown') {
      h.onCycleSelection(event.code === 'ArrowUp' ? -1 : 1);
      event.preventDefault();
    } else if (event.code === 'Tab') {
      h.onCycleSelection(1);
      event.preventDefault();
    } else if (event.code === 'Enter' || event.code === 'Space') {
      h.onConfirm();
      event.preventDefault();
    } else if (event.code === 'KeyM') {
      h.onToggleMute();
    } else if (event.code === 'KeyR') {
      h.onRestart();
    } else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    input.keys.delete(event.code);
  });

  canvas.addEventListener('pointerdown', (event) => {
    const pos = canvasPosition(canvas, event);
    const angle = pointerAngle(pos);
    const ringIndex = ringNearPoint(pos);
    input.dragging = true;
    input.dragRing = ringIndex;
    input.lastAngle = angle;
    input.handlers.onSelect(ringIndex);
    input.handlers.onConfirm();
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!input.dragging) return;
    const pos = canvasPosition(canvas, event);
    const angle = pointerAngle(pos);
    let delta = angle - input.lastAngle;
    while (delta > Math.PI) delta -= Math.PI * 2;
    while (delta <= -Math.PI) delta += Math.PI * 2;
    input.lastAngle = angle;
    if (input.dragRing >= 0) {
      input.handlers.onRotate(input.dragRing, delta);
    }
  });
  const endDrag = () => {
    input.dragging = false;
    input.dragRing = -1;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  return input;
}

// Putaran dari tombol panah yang masih ditekan, dipanggil tiap frame.
export function pollKeys(input, dt) {
  if (input.dragging) return;
  let delta = 0;
  if (input.keys.has('ArrowLeft')) delta -= CONFIG.keyRotateSpeed * dt;
  if (input.keys.has('ArrowRight')) delta += CONFIG.keyRotateSpeed * dt;
  if (delta !== 0) input.handlers.onRotateSelected(delta);
}

// Posisi pointer dalam koordinat logis canvas (1280x800).
function canvasPosition(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * CONFIG.canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * CONFIG.canvas.height,
  };
}

function pointerAngle(pos) {
  return Math.atan2(pos.y - CONFIG.center.y, pos.x - CONFIG.center.x);
}

// Cincin yang jari-jari lingkarnya paling dekat dengan titik pointer.
function ringNearPoint(pos) {
  const dx = pos.x - CONFIG.center.x;
  const dy = pos.y - CONFIG.center.y;
  const dist = Math.sqrt(dx * dx + dy * dy);
  let best = 0;
  let bestGap = Infinity;
  CONFIG.rings.forEach((def, index) => {
    const gap = Math.abs(dist - def.radius);
    if (gap < bestGap) {
      bestGap = gap;
      best = index;
    }
  });
  return best;
}

// ---- info kecil untuk main loop ----

// Benar bila pemain sedang menahan tombol putar atau menyeret cincin.
export function isTurning(input) {
  return (
    input.dragging ||
    input.keys.has('ArrowLeft') ||
    input.keys.has('ArrowRight')
  );
}
