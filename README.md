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

## Halaman

- Publik: `/`, `/berita`, `/berita/:id`, `/umkm`, `/umkm/:id`, `/register`
- Admin: `/admin/login`, `/admin/dashboard`, `/admin/berita`, `/admin/umkm`

Token admin disimpan di cookie dengan masa berlaku mengikuti `exp` JWT dari backend. Semua request admin memakai header `Authorization: Bearer <token>`.
