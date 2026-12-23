# ASTRA — Explore The Universe
*Learn Beyond The Stars* — aplikasi edukasi astronomi interaktif 1 halaman.

Stack: React + Vite + TypeScript, Tailwind, Framer Motion, React Three Fiber/drei, Zustand, Lucide.
Semua visual (planet, cincin Saturnus, atmosfer, galaksi, lubang hitam) dibuat prosedural — tanpa aset gambar eksternal.

## Menjalankan
    npm install
    npm run dev          # pengembangan
    npm run build        # produksi (dist/)
    npm run build:single # satu file HTML mandiri (dist-single/index.html)

## Struktur
- src/store.ts — Zustand (activeMode, selectedObject, xp, level, completedQuizzes, scaleMode; progres disimpan di localStorage)
- src/data/ — objek langit, modul Academy, tahap Cosmic Journey, data Cosmic Daily (offline)
- src/scene/ — viewport 3D (Explore, Deep Space, Cosmic Journey, starfield, kamera)
- src/lab/ — Space Lab (simulasi gravitasi N-body 2D, canvas)
- src/ui/ — HUD: TopBar, Dock, drawer objek, panel, Academy, Daily, toast
