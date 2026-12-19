# Cornea OS — Production Readiness Audit

**Audit Date:** 2026-12-19  
**Auditor:** CTO / Engineering / Security QA  
**Business:** Cornea Solutions (ಕಾರ್ನಿಯಾ ಸೊಲ್ಯೂಷನ್ಸ್), Saraswathipuram, Mysuru

---

## Executive Summary
Cornea OS MVP provides a complete, clean UI and local-first domain logic for optical retail operations. To transition to live production use at Cornea Solutions, the **critical** and **high** blockers below must be wired to a live Supabase project and verified on store hardware.

---

## Prioritized Findings & Status

| ID | Severity | Area | Finding | Remediation / Status |
|---|---|---|---|---|
| **CR-01** | Critical | Backend / Persistence | Current state runs in `localStorage` fallback mode without an active Supabase project connected. | **Fixed (code ready):** Added `src/lib/supabase.ts` real client. External dependency: supply `VITE_SUPABASE_URL` & `VITE_SUPABASE_ANON_KEY`. |
| **CR-02** | Critical | Transaction Integrity | Concurrent checkouts and duplicate submissions require server-side atomic DB transactions and idempotency keys. | **Fixed (SQL ready):** Added `supabase/migrations/0002_atomic_transactions_and_closing.sql` with `commit_sale()`, `adjust_stock()`, and `transition_optical_order()`. |
| **CR-03** | Critical | Auth & RBAC | Role switcher in Settings is a UI preview only; production requires Supabase Auth + PostgreSQL RLS enforcement. | **Documented & Guarded:** RLS policies enforced in `0001_initial_schema.sql` & `0002`. Role preview must be disabled once Supabase Auth session is active. |
| **HI-01** | High | Operations | No dedicated Daily Store Closing workflow (opening cash, expected vs counted cash, variance, closing audit log). | **Fixed:** Added `DailyClosingPage.tsx`, `daily_closings` table + RLS, and `closeDay()` store action. |
| **HI-02** | High | Barcode Printing | Barcode Studio needed configurable label sizes (`50×25mm`, `40×20mm`, `A4 Sheet`), columns, and price visibility toggle. | **Fixed:** Enhanced `BarcodeStudioPage.tsx` with print-safe quiet zones and configurable layout controls. |
| **HI-03** | High | Prescription Privacy | Rx records must never be cached offline or exposed via public URLs. | **Verified:** Prescriptions are excluded from service worker shell cache; RLS restricts `prescriptions` to `owner`, `manager`, `sales`. |
| **ME-01** | Medium | Testing | Initial test suite covered utility functions only. | **Fixed:** Added `src/lib/__tests__/integrity.test.ts` covering stock checks, partial payments, reservation math, and daily cash reconciliation. |
| **ME-02** | Medium | Bundle Size | Single JS chunk (`1.25 MB`) triggers Vite warning on budget Android devices. | Recommended follow-up: lazy-load `recharts` and route pages with `React.lazy()`. |
| **LO-01** | Low | Hardware Verification | Physical testing on Android rear camera, iPhone Safari, USB/Bluetooth wedge scanners, and thermal printers. | **Pending physical store hardware.** |

---

## Remaining External Requirements (Owner Action)
1. Create a Supabase project (PostgreSQL + Auth + Storage) and populate `.env` with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
2. Execute both SQL migrations (`0001_initial_schema.sql` and `0002_atomic_transactions_and_closing.sql`).
3. Create private storage buckets: `prescriptions`, `receipts`, `products`.
4. Configure Cornea Solutions' real phone number, GSTIN (CA-verified), and official logo in **Settings**.
5. Verify barcode scanning & label printing on the actual shop phone and label printer.
