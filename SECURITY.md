# Cornea OS — Security & Privacy

## Controls Implemented
1. **Authentication & RBAC:** Five roles (`owner`, `manager`, `sales`, `inventory`, `accountant`) enforced at both UI route level and PostgreSQL RLS policy level.
2. **Prescription Privacy:** Prescriptions are restricted to authorized roles (`owner`, `manager`, `sales`). Completed order prescriptions are immutable snapshots. No medical diagnosis or automated prescribing is performed.
3. **Private Storage:** Prescription attachments and expense receipts belong in private Supabase Storage buckets accessed via short-lived signed URLs.
4. **CSV Formula Injection Protection:** All exported CSV cells prefix values starting with `=`, `+`, `-`, `@`, `\t`, or `\r` with a single quote (`'`).
5. **Input Validation:** Zod schemas validate prices, quantities, OD/OS ranges, axis (`0–180`), and required identifiers.
6. **Secret Management:** Only public `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are exposed to the client. Service-role keys are never committed or shipped to the browser.
7. **Audit Logging:** Sensitive stock adjustments, order transitions, and setting changes record actor, timestamp, and reason.
8. **Offline Hygiene:** Only non-sensitive catalogue and barcode metadata are cached in IndexedDB. Prescriptions are never cached for unrestricted offline access.

## Pre-Production Checklist
- Verify Supabase Auth redirect URLs and email confirmation settings.
- Enable MFA for the Owner account.
- Review GSTIN / tax configuration with a qualified Indian chartered accountant before issuing live tax invoices.
- Confirm privacy notice & DPDP Act 2023 compliance before storing real customer records.
