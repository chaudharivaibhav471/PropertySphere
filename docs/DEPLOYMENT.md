# Deployment checklist

The Compose file is for local assessment demonstration. For cloud deployment:
1. Build and publish immutable images for web, API and analytics.
2. Deploy web/API/analytics to separate services behind HTTPS ingress/reverse proxy.
3. Place PostgreSQL in a private network with TLS, managed backups and tested restore procedures.
4. Place Redis in a private network with authentication and TLS.
5. Configure environment-specific secrets in the host secret manager; never commit `.env`.
6. Restrict CORS to the deployed frontend origin; configure secure cookies or short-lived access tokens.
7. Add health/readiness checks, structured logs, metrics, alerting, rate limits and audit retention.
8. Configure object storage private by default and test document authorization.
9. Run migrations as a controlled release step; take a backup before schema changes.
10. Verify CI, staging smoke tests, rollback and incident contacts before production release.

No cloud URL or production readiness is claimed by this local project ZIP.
