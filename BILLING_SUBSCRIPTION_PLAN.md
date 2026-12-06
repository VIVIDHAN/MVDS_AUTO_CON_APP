# MVDS App — Automated Usage Billing, Razorpay Gateway & Subscription Paywall Plan

**Target:** `MVDS App` (`backend/` Node.js/Express + `mvds_db` MySQL + `MVDSApp/` React Native)  
**Server:** `Lytic_Server_01` (`https://lytic.co.in/api/mvds`)

---

## 1. Database Schema (`mvds_db`)
1. **`subscriptions` table:**
   - `id`, `client_name` (`Mani Auto Consulting`), `from_date` (`DATE`), `to_date` (`DATE`), `amount_due` (`DECIMAL(10,2)` — `₹1` for initial live test, `₹1,299` for first production cycle, then auto-calculated monthly), `usage_breakdown_json` (`TEXT`), `status` (`ACTIVE`, `PAST_DUE`, `LOCKED`), `updated_at`.
2. **`payments` table:**
   - `id`, `subscription_id`, `amount`, `currency` (`INR`), `razorpay_order_id`, `razorpay_payment_id`, `razorpay_signature`, `status` (`CREATED`, `PAID`, `FAILED`), `paid_at`, `created_at`.

---

## 2. Automated Monthly Server & Usage Bill Calculator (`backend`)
- **Cron / Monthly Rollover Job (1st of every month or on `to_date` expiry):**
  - Calculates MVDS usage from `mvds_db` (`vehicles` count, uploaded `images_json` storage size in MB, and monthly API requests).
  - Sets next cycle `amount_due = BASE_SERVER_FEE + USAGE_COST` (e.g., base server share + storage/DB tier) and marks subscription `PAST_DUE` once `CURDATE() > to_date`.
- **Subscription Guard Middleware:**
  - Protects `/api/vehicles`, `/api/dashboard/*`, etc. — if `CURDATE() > to_date` or `status !== 'ACTIVE'`, returns `HTTP 402 Payment Required` with `{ locked: true, amount_due, from_date, to_date }`.

---

## 3. Razorpay Payment Gateway Integration (`backend` + `MVDSApp`)
- **Backend Endpoints (`/api/billing/*`):**
  - `GET /api/billing/status` — Returns current `from_date`, `to_date`, `amount_due`, `status`, and usage summary.
  - `POST /api/billing/create-order` — Creates a Razorpay Order (`amount * 100` paise) and inserts a `CREATED` row in `payments`.
  - `POST /api/billing/verify` — Verifies Razorpay HMAC-SHA256 `razorpay_signature` (and/or Razorpay Webhook), marks `payments.status = 'PAID'`, extends `subscriptions.from_date` / `to_date` by `+30 days`, sets `status = 'ACTIVE'`, and unlocks the app instantly!
- **React Native (`MVDSApp`) Paywall Screen (`SubscriptionLockScreen.tsx`):**
  - Checked on app launch (`App.tsx`) and on any `402` API response.
  - Displays **"Pay Server Maintenance Amount to Continue Using MVDS"**, billing dates (`from_date` → `to_date`), itemized server usage, and a **"Pay ₹{amount_due} Now"** button opening Razorpay Checkout (UPI / Cards / NetBanking).
  - Immediately unlocks the dashboard upon payment verification.

---

## 4. Testing & Go-Live Sequence
1. **Emulator Test (`₹1`):** Seed `subscriptions` with `amount_due = 1.00` and expired `to_date` → launch `MVDSApp` in Android Emulator → confirm app is locked → pay `₹1` via Razorpay → verify `₹1` received and app unlocks immediately!
2. **Production Cutover (`₹1,299`):** Update `subscriptions.amount_due = 1299.00` for Deena Anna's first production cycle, deploy `mvds-backend` on `Lytic_Server_01`, and build the signed `.aab` for Google Play Store.
