# Incident simulation runbook

## Overlapping leases / incorrect availability
Reproduce by attempting to insert two active leases for one unit with intersecting date ranges. PostgreSQL constraint `leases_no_active_overlap` rejects the second insert with exclusion violation `23P01`. Confirm the API maps this to HTTP 409 `LEASE_OVERLAP`.

## Duplicate applications
Submit the same `(unit_id, applicant_id)` twice. The unique constraint and `ON CONFLICT DO NOTHING` return a conflict response rather than duplicate application records.

## Rent mismatch
Compare each rent schedule amount against the signed lease monthly rent and payment ledger. Reconcile only with an idempotency key and immutable payment/provider references; never edit a succeeded payment silently.

## Document exposure
Verify every document read checks both role and ownership/lease relationship. This starter does not yet implement document storage; treat this scenario as a required extension, not a completed feature.

## Failed lease workflow
A lease is created in `draft`; it cannot be activated until it transitions to `pending_signature`. Require approval and completed contract-signing evidence before activation. Record actor, timestamp and reason in an audit log as a production extension.
