# Test plan
- Authentication: valid/invalid credentials, inactive user, expired/revoked session, cookie flags.
- Authorization: employee cannot access HR payroll; HR can create employees; unauthenticated API calls return 401.
- Employee API: required fields, duplicate employee code/email, malformed values.
- Attendance: check-in/out state, timezone correctness, device retries and duplicate vendor events.
- Biometric webhook: missing/incorrect signature rejected; valid HMAC accepted; unknown employee rejected.
- Leave: valid date ranges, review transitions, unauthorized reviewer.
- Payroll: unique month, empty employee set, decimal rounding, negative net-pay prevention, statutory calculations.
- AI: missing API key fallback, provider timeout, prompt injection attempts, no private employee data leakage.
- Operations: backup restore, database outage, log redaction, rate limiting and HTTPS cookie behavior.
