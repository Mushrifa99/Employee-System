# BlueHR project scope

## Problem addressed
Employee information is often fragmented across spreadsheets, paper attendance sheets and payroll files. BlueHR provides one controlled workspace for core employee records, attendance events, leave requests and payroll draft preparation.

## Roles
- Admin: full organization administration and account governance.
- HR: employee records, leave review and payroll preparation.
- Manager: workforce attendance visibility and leave review (scope restrictions should be configured for each organization).
- Employee: personal attendance and leave self-service (employee self-service routes/UI are a planned extension in this starter).

## Functional modules
1. Authentication and sessions
2. Employee directory
3. Attendance events (web and biometric gateway)
4. Leave requests and review
5. Payroll run drafts and payslip records
6. AI HR workflow assistant
7. Audit logging utility and reporting database foundations

## Architecture
Next.js App Router handles pages and API routes. MySQL stores users, employee profiles, sessions, attendance, leave, payroll and audit data. Server-side session checks enforce roles. The biometric device is integrated through a signed webhook gateway.

## Known implementation boundaries
This is a runnable foundation, not a certified payroll or biometric product. The first release has basic employee listing, attendance listing, leave review and payroll draft creation. Employee create API is available; a polished employee create/edit form, employee self-service leave submission, complete payroll adjustment/approval/payment workflow, payslip PDF export, notifications, recruitment, performance reviews, and vendor-specific fingerprint SDK adapter must be implemented and tested for the target organization.
