# UMKM Manukan Wetan — Frontend

Website publik dan panel admin UMKM Manukan Wetan. Dibangun dengan React 19, Vite, TypeScript, Tailwind CSS v4, TanStack Query, dan Leaflet.

## Prasyarat

- Node.js >= 20 (atau Bun)
- Backend `umkm-backend-kkn110` berjalan

## Setup

1. Salin environment:
   ```bash
   cp .env.example .env
   ```
   Sesuaikan `VITE_BASE_URL` dengan alamat backend (default `http://localhost:3000`).
   Jika tidak diisi saat development, aplikasi memakai `http://localhost:3000`.

2. Install dependency:
   ```bash
   npm install
   ```

3. Jalankan:
   ```bash
   npm run dev
   ```

## Script

- `npm run dev` — jalankan development server
- `npm run build` — typecheck (`tsc -b`) + build produksi
- `npm run preview` — pratinjau hasil build
- `npm run lint` — jalankan ESLint
- `npm test` — jalankan unit test (Vitest)
- `npm run test:e2e` — jalankan seluruh E2E browser (butuh dev server & Chromium)
  - `npm run test:e2e:site`, `test:e2e:umkm`, `test:e2e:cart`, `test:e2e:admin` untuk subset

### E2E browser

E2E memakai CDP langsung tanpa Playwright/Puppeteer. Variabel opsional:

- `BASE_URL` — default `http://localhost:5173`
- `CHROME_PATH` — default `/opt/thorium-browser-avx2/thorium`
- `E2E_PROFILE_DIR` — default `/tmp/opencode` (profil & screenshot sementara)

## Halaman

- Publik: `/`, `/berita`, `/berita/:id`, `/umkm`, `/umkm/:id`, `/register`
- Admin: `/admin/login`, `/admin/dashboard`, `/admin/berita`, `/admin/umkm`

Token admin disimpan di cookie dengan masa berlaku mengikuti `exp` JWT dari backend. Semua request admin memakai header `Authorization: Bearer <token>`.
