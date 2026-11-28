# BlueHR — Employee Management System

A Next.js 15 + TypeScript + MySQL starter for employee records, authentication, attendance, fingerprint-device events, leave approvals, payroll drafts and an optional AI HR assistant.

## Requirements
- Node.js 20+
- MySQL 8+
- A supported fingerprint terminal or vendor gateway for real biometric attendance (optional)
- OpenAI API key for live AI responses (optional)

## Setup
1. Copy `.env.example` to `.env.local` and configure the MySQL credentials and a strong `SESSION_SECRET`.
2. Create the schema: `mysql -u root -p < database/schema.sql`
3. Install dependencies: `npm install`
4. Create the first administrator using a one-time secure bootstrap script or insert a bcrypt hash into `users`. Example generation: `node -e "require('bcryptjs').hash('ChangeThisPassword!',12).then(console.log)"`, then insert the hash:
   ```sql
   INSERT INTO users(email,password_hash,role) VALUES('admin@example.com','PASTE_BCRYPT_HASH','admin');
   ```
5. Run: `npm run dev`
6. Visit `http://localhost:3000` and sign in.

## Main API routes
- `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET|POST /api/employees`
- `GET|POST /api/attendance`
- `POST /api/biometric/events` — signed device gateway callback
- `GET|POST /api/payroll`
- `GET|POST /api/leave`
- `PATCH /api/leave/:id/review`
- `POST /api/ai/hr-assistant`

## Fingerprint integration
The browser application does not directly capture fingerprints. Connect a vendor attendance terminal or local gateway that performs fingerprint matching on the device and sends a signed event to `POST /api/biometric/events`. Configure `BIOMETRIC_WEBHOOK_SECRET`; send the HMAC-SHA256 hex digest of the exact raw JSON body in `x-device-signature`. Payload:
```json
{"deviceId":"gate-01","employeeCode":"EMP-0001","event":"check_in","timestamp":"2026-11-17T08:30:00.000Z","verificationRef":"vendor-event-123"}
```
Use the manufacturer's SDK/API to build the gateway adapter. Do not store raw fingerprint images or templates in BlueHR. Device timestamps, duplicate-event handling, IP allowlisting, retries and vendor-specific signatures should be hardened for the chosen device before production.

## Payroll notes
The included payroll endpoint creates a draft using each active employee's basic salary. It currently initializes allowances, overtime and deductions to zero. Configure statutory tax, EPF/ETF or other local rules with a qualified payroll/accounting professional before using for real payments. Payroll approval, payment execution and downloadable payslip generation are extension tasks.

## Security and production checklist
- Use HTTPS and set `COOKIE_SECURE=true`; use a long random session secret.
- Add CSRF protection/rate limiting, password reset and MFA before public deployment.
- Add data retention policies, backups, monitoring, audit review and least-privilege DB credentials.
- Validate authorization and tenant/department scope for every new route.
- Review local employment, biometric privacy, payroll and data-protection laws.
- Run dependency audits and integration tests with a staging database and the actual fingerprint device.
