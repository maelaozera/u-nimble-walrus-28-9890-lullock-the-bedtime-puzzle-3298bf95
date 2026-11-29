// Lullock — suara: pad WebAudio (sine + LFO lambat) yang melembut
// seiring progres, plus lonceng lembut tiap rasi selaras. Tanpa file suara.
import { CONFIG, volumeAt } from './config.js';

export function createAudio() {
  return {
    ctx: null,
    master: null,
    padGain: null,
    muted: false,
    dimLevel: 0,
    started: false,
  };
}

// Dipanggil pada gestur pertama pemain (klik / tombol): AudioContext
// tidak boleh berbunyi sebelum interaksi pengguna.
export function ensureAudio(audio) {
  if (audio.started) {
    if (audio.ctx && audio.ctx.state === 'suspended') audio.ctx.resume();
    return;
  }
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return;
  const ctx = new Ctx();
  audio.ctx = ctx;

  const master = ctx.createGain();
  master.gain.value = audio.muted ? 0 : volumeAt(audio.dimLevel);
  master.connect(ctx.destination);
  audio.master = master;

  // Pad: tiga sine rendah yang berdenyut sangat pelan lewat LFO.
  const padGain = ctx.createGain();
  padGain.gain.value = 0.9;
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  filter.Q.value = 0.4;
  padGain.connect(filter);
  filter.connect(master);

  CONFIG.audio.padFrequencies.forEach((freq, i) => {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.detune.value = CONFIG.audio.padDetune[i] || 0;
    const g = ctx.createGain();
    g.gain.value = i === 0 ? 0.5 : 0.22;
    osc.connect(g);
    g.connect(padGain);
    osc.start();
  });

  const lfo = ctx.createOscillator();
  lfo.type = 'sine';
  lfo.frequency.value = CONFIG.audio.lfoHz;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.25;
  lfo.connect(lfoGain);
  lfoGain.connect(padGain.gain);
  lfo.start();

  audio.padGain = padGain;
  audio.started = true;
}

// Suara melembut satu tingkat tiap rasi selaras.
export function setCalm(audio, dimLevel) {
  audio.dimLevel = dimLevel;
  if (!audio.master || !audio.ctx) return;
  const target = audio.muted ? 0 : volumeAt(dimLevel);
  audio.master.gain.setTargetAtTime(target, audio.ctx.currentTime, 1.2);
}

// Lonceng lembut: tiga nada sine yang memudar perlahan, tanpa ketukan.
export function playChime(audio) {
  if (!audio.ctx || !audio.master) return;
  const now = audio.ctx.currentTime;
  CONFIG.audio.chimeNotes.forEach((freq, i) => {
    const osc = audio.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const g = audio.ctx.createGain();
    const start = now + i * 0.16;
    g.gain.setValueAtTime(0, start);
    g.gain.linearRampToValueAtTime(0.16, start + 0.05);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
    osc.connect(g);
    g.connect(audio.master);
    osc.start(start);
    osc.stop(start + 2.6);
  });
}

export function toggleMute(audio) {
  audio.muted = !audio.muted;
  if (audio.master && audio.ctx) {
    const target = audio.muted ? 0 : volumeAt(audio.dimLevel);
    audio.master.gain.setTargetAtTime(target, audio.ctx.currentTime, 0.2);
  }
  return audio.muted;
}

// ---- label tombol bisu ----

export function muteLabel(audio) {
  return audio.muted ? 'Suara: bisu' : 'Suara: nyala';
}
