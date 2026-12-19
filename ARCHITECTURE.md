# Cornea OS — Architecture

## 1. Stack
- **Frontend:** React 18, TypeScript (strict mode), Vite, Tailwind CSS, React Router, TanStack Query, React Hook Form, Zod, Lucide Icons, Recharts.
- **Backend / Database:** Supabase (PostgreSQL, Auth, Storage, RLS, PL/pgSQL transactional RPCs).
- **Barcode:** `jsbarcode` (Code 128 generation), `@zxing/browser` (camera scanning fallback), native `BarcodeDetector` API where available, and keyboard-wedge USB/Bluetooth listener.
- **Offline:** IndexedDB (`idb`) product/barcode cache + pending draft sync queue + PWA manifest & service worker.
- **Documents:** Printable HTML/CSS & `jspdf` PDF invoices, barcode sticker sheets (A4 & thermal), and laboratory job cards.
- **Testing:** Vitest + React Testing Library + Playwright.

## 2. Data Layer Strategy
Cornea OS uses a clean repository pattern (`src/lib/data/repository.ts`):
- **Supabase Mode (Production):** Activated automatically when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are configured. Uses PostgreSQL with Row Level Security and atomic RPC functions.
- **Local Workspace Mode (Zero-config fallback):** Persists to browser `localStorage`/IndexedDB with strict tenant isolation between `live` (empty start) and `demo` (explicit fictional seed) workspaces so every screen, workflow, calculation, barcode, and print view works immediately on day one.

## 3. Directory Layout
```text
src/
  components/       # Reusable UI primitives, Layout shell, Barcode scanner modal
  contexts/         # Auth/RBAC, Theme (light/dark), Store workspace context
  lib/              # Types, validation (Zod), currency/CSV/barcode helpers, data layer, PDF export
  pages/            # One page per navigation module
supabase/
  migrations/       # Normalized PostgreSQL schema, RLS policies, atomic RPCs
```

## 4. Visual Design System
- Clean white & cool-grey surfaces (`#F8FAFC` / `#FFFFFF` light; `#090D16` / `#111827` dark).
- Deep navy typography (`#0F172A`), optical blue accent (`#0066CC`), restrained emerald success (`#059669`).
- Subtle 1px hairline borders, consistent rounded corners, minimal shadows, zero decorative clutter.
