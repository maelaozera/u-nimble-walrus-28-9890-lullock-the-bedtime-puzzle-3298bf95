// Lullock — konfigurasi: palet, cincin, peredupan, napas, audio.
// Satu puzzle berputar lambat yang makin redup dan makin sunyi menuju tidur.
// Tidak ada skor, tidak ada timer, tidak ada fail state, tidak ada aksi cepat.
export const CONFIG = {
  canvas: { width: 1280, height: 800 },
  center: { x: 640, y: 430 },

  palette: {
    skyTop: '#141a44',
    skyMid: '#232a5e',
    skyBottom: '#343a70',
    hill: '#12163a',
    moon: '#f4ead2',
    moonGlow: '#e8d9a8',
    star: '#dfe6ff',
    firefly: '#cfe8a8',
    ring: '#8f9bd6',
    ringSelected: '#c3ccf2',
    ringSettled: '#f2c879',
    lantern: '#ffd9a0',
    lanternCore: '#fff3d6',
    constellation: '#aab6e8',
    text: '#e9ecff',
    textSoft: '#b9c1e8',
    breath: '#cfe0ff',
    dimVeil: '#05071a',
  },

  // Tiga cincin lentera. Setiap cincin membawa lentera pada sudut relatif
  // yang sama polanya dengan rasi bintangnya; rasi itu terletak pada
  // `target` (offset putaran). Menyelaraskan berarti memutar cincin
  // sampai tiap lentera duduk tepat di atas bintangnya.
  rings: [
    {
      radius: 150,
      lanterns: [0.0, 2.094, 4.189],
      target: 0.9,
      label: 'Cincin dalam',
    },
    {
      radius: 235,
      lanterns: [0.3, 1.9, 3.35, 4.9],
      target: -0.65,
      label: 'Cincin tengah',
    },
    {
      radius: 320,
      lanterns: [0.1, 1.35, 2.6, 3.85, 5.15],
      target: 2.1,
      label: 'Cincin luar',
    },
  ],

  // Seberapa dekat (radian) lentera harus ke bintangnya agar terkunci.
  alignTolerance: 0.09,
  // Di dalam jarak ini cincin tertarik pelan ke posisi selaras (magnet lembut).
  magnetRadius: 0.22,
  magnetPull: 0.55,
  // Kecepatan putar lewat keyboard, radian per detik — sengaja pelan.
  keyRotateSpeed: 0.45,

  // Tiap penyelarasan meredupkan adegan satu tingkat dan melembutkan suara.
  dim: {
    brightness: [1.0, 0.8, 0.62, 0.45],
    veilAlpha: [0.0, 0.14, 0.3, 0.46],
    volume: [0.5, 0.36, 0.24, 0.14],
  },

  breathing: {
    inhaleMs: 4000,
    exhaleMs: 6000,
    cycles: 3,
    inhaleLabel: 'Tarik napas…',
    exhaleLabel: 'Hembuskan…',
  },

  audio: {
    padFrequencies: [110.0, 164.81, 220.0],
    padDetune: [0, 4, -3],
    lfoHz: 0.07,
    chimeNotes: [523.25, 659.25, 783.99],
  },

  stars: { count: 110, seed: 20261129 },
  fireflies: { count: 26 },
};

// ---- turunan kecil yang dipakai render dan audio ----

// Kecerahan adegan pada tingkat redup tertentu (0 = awal terang, 3 = paling redup).
export function brightnessAt(dimLevel) {
  const steps = CONFIG.dim.brightness;
  return steps[Math.max(0, Math.min(steps.length - 1, dimLevel))];
}

// Volume pad pada tingkat redup tertentu.
export function volumeAt(dimLevel) {
  const steps = CONFIG.dim.volume;
  return steps[Math.max(0, Math.min(steps.length - 1, dimLevel))];
}

// Selisih sudut terpendek antara dua sudut, dalam (-PI, PI].
export function angleGap(a, b) {
  let d = a - b;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d <= -Math.PI) d += Math.PI * 2;
  return d;
}
