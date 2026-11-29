# Lullock — puzzle tidur yang meredup

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/maelaozera/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/maelaozera/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95?utm_source=github&utm_medium=readme&utm_campaign=u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

Satu sesi puzzle berputar lambat yang makin redup dan makin sunyi,
ditutup isyarat napas singkat. Tanpa skor, tanpa timer, tanpa fail state,
tanpa aksi cepat — dibuat untuk orang dewasa yang ingin tenang sebelum tidur.

## Cara bermain

Di bawah langit malam indigo ada tiga cincin lentera. Setiap cincin membawa
lentera-lentera kecil; di langit ada rasi bintang redup dengan pola yang sama.
Putar cincinnya perlahan sampai tiap lentera duduk tepat di atas bintangnya.

- **← / →** memutar cincin yang dipilih (pelan, sengaja begitu)
- **↑ / ↓ atau Tab** memilih cincin lain
- **Seret dengan mouse** memutar cincin yang disentuh
- **M** bisu / nyalakan suara, **R** mengulang sesi

Tiap rasi yang selaras mengunci dengan lonceng lembut, adegan meredup satu
tingkat, dan pad suara melembut. Setelah ketiga rasi menyala, layar isyarat
napas muncul: "Tarik napas…" 4 detik, "Hembuskan…" 6 detik, tiga kali,
lalu "Selamat tidur". Sesi penuh berlangsung beberapa menit yang tenang —
cukup lama untuk meredup, cukup singkat untuk tidak membosankan.

## Suara

Pad WebAudio (sine + LFO lambat) yang volumenya turun seiring progres,
tanpa file suara apa pun. Ada tombol bisu di pojok kanan atas.

## Menjalankan

Serve `game/` dengan server statis apa saja lalu buka di desktop Chrome:

```sh
node serve.ts
# open http://localhost:8080
```

## Layout

- `game/index.html` — halaman, satu canvas, tanpa referensi eksternal
- `game/src/main.js` — boot, loop, wiring input + audio + shot
- `game/src/world.js` — state sesi: cincin, penyelarasan, fase permainan
- `game/src/render.js` — renderer canvas: langit, bulan, cincin, napas
- `game/src/config.js` — palet, cincin, peredupan, napas, audio
- `game/src/input.js` — keyboard + seret mouse
- `game/src/audio.js` — pad WebAudio, lonceng, bisu
- `game/src/breathing.js` — logika isyarat napas 4 detik / 6 detik
- `game/src/shots.js` — state deterministik untuk screenshot (`?shot=`)
- `main.ts` — program hand-in: salin `game/` + `screenshots/`, tulis `dossier.json`
- `screenshots/` — 3 render asli dari game (awal, tengah meredup, napas akhir)
