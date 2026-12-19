# Cornea OS — Feature Completion Matrix (Local Release Candidate 1)

| Module / Feature | Status | Notes |
|---|---|---|
| **Desktop & Mobile App Shell** | Fully implemented and tested | Responsive sidebar, mobile bottom bar with central Scan button, Light/Dark mode, English-only branding. |
| **Local-First Persistence (Dexie IndexedDB)** | Fully implemented and tested | Isolated `cornea_os_live_db` and `cornea_os_demo_db` with `navigator.storage.persist()`. |
| **Overview Dashboard** | Fully implemented and tested | Live KPIs computed from stored records, Recharts category revenue chart, low-stock & expiry alerts. |
| **Inventory & Variant Management** | Fully implemented and tested | Auto internal SKUs (`CS-FRM-XXXXXX`), contact lens batch/expiry tracking, audited stock adjustments, CSV export. |
| **Barcode Studio Pro** | Fully implemented and tested | Code 128 generation, bulk selection, copies, presets (`50×25mm`, `40×20mm`, `A4 Sheet`), Brand/Price/SKU toggles, print preview. Physical printer check pending. |
| **Barcode Scanner (Camera / Wedge / Manual)** | Implemented, hardware test pending | Rear camera via `@zxing/browser`, USB/Bluetooth wedge, manual SKU lookup. Physical device test pending. |
| **Point of Sale & Billing** | Fully implemented and tested | Scan-to-cart, walk-in/registered customers, discounts, configurable tax, partial payments, expired-lens blocking, non-negative stock, printable bill. |
| **Optical Orders Lifecycle** | Fully implemented and tested | List & Kanban views, frame reservation, status transitions, advance/balance collection, WhatsApp ready-for-pickup template link. |
| **Customers CRM** | Fully implemented and tested | Search, marketing consent flag, outstanding balance tracking, WhatsApp link. |
| **Prescriptions (OD/OS)** | Fully implemented and tested | SPH/CYL/AXIS/ADD, PD, fitting height, Zod validation, role-restricted access, non-diagnostic notice. |
| **Repairs, Warranties & After-Sales** | Fully implemented and tested | Frame repairs, lens replacements, adjustments, nose pads, warranty claims with status workflow (`/repairs`). |
| **Suppliers & Laboratories** | Fully implemented and tested | Supplier/lab directory, payment terms, balance tracking. |
| **Purchases & Stock Receiving** | Fully implemented and tested | Receives stock into inventory and writes immutable `purchase_receipt` movements. |
| **Expenses** | Fully implemented and tested | Categorized store expenses (Rent, Electricity, Salaries, Lab, etc.). |
| **Daily Store Closing** | Fully implemented and tested | Opening cash, cash/UPI/card totals, cash expenses, expected vs counted cash, variance, closing history. |
| **Reports & CSV Exports** | Fully implemented and tested | Revenue, collections, gross profit, est. operating profit, receivables, payables, inventory value, formula-safe CSV exports. |
| **Backup & Restore** | Fully implemented and tested | Full JSON backup download & restore with validation. |
| **PWA & Offline Loading** | Implemented, device test pending | `manifest.webmanifest`, `icon.svg`, service worker shell cache. |
| **Supabase Cloud Backend & Auth** | Prepared, unverified | `src/lib/supabase.ts`, `src/lib/supabaseRepo.ts`, migrations `0001` & `0002` ready for credentials. |
