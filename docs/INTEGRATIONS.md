# Integration boundaries

PostgreSQL remains the source of truth for property, unit, application, lease, rent, deposit, payment and maintenance records. Express owns business mutations. FastAPI owns stateless portfolio calculations and geographic distance calculations; it does not write authoritative property records.

External integrations are intentionally not represented as live providers in this educational build:
- Maps/geocoding: replace the Haversine approximation with a provider adapter and validate provider responses.
- Object storage: use private buckets, short-lived signed URLs, malware scanning and resource-level authorization.
- E-signature: use a sandbox adapter, verify webhook signatures and make callbacks idempotent.
- Payments: use provider sandbox tokens only; verify webhook signatures and persist provider event IDs with unique constraints.
- Notifications: queue email/SMS jobs with bounded retries and dead-letter/recovery handling.

Never log access tokens, identity documents, payment details or secrets. Use timeouts, retry only safe/idempotent operations, and record correlation IDs.
