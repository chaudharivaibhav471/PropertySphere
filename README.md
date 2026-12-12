# PropertySphere — Project 13

Property listings, rental lifecycle and facility management platform. This repository is an educational assessment implementation using synthetic data only.

## Stack
- Next.js 14, React 18, TypeScript and Tailwind CSS
- Node.js 20 / Express REST API, Zod validation and JWT demo authentication
- PostgreSQL 16 with relational constraints and an exclusion constraint preventing overlapping active leases
- FastAPI / Pydantic analytics and geospatial distance search
- Redis service provisioned for future background jobs/cache
- Docker Compose, OpenAPI reference, Postman collection and GitHub Actions

## Run on Windows PowerShell
1. Install Docker Desktop and start it.
2. Open PowerShell in the `PropertySphere_Project` directory.
3. Copy the environment template and start the stack:

```powershell
Copy-Item .env.example .env
docker compose up --build -d
docker compose ps
```

4. Open:
- Web: http://localhost:3030
- API health: http://localhost:4030/health
- FastAPI docs: http://localhost:8030/docs
- FastAPI health: http://localhost:8030/health

Stop without deleting database data:

```powershell
docker compose down
```

Do not use `docker compose down -v` unless you intentionally want to delete the local PostgreSQL volume.

## Demo accounts
All demo accounts use `Property123!`:

| Role | Email |
|---|---|
| Owner | owner@propertysphere.local |
| Broker | broker@propertysphere.local |
| Tenant | tenant@propertysphere.local |
| Facility manager | facility@propertysphere.local |
| Administrator | admin@propertysphere.local |

Demo login is intentionally isolated from production authentication. It uses fixed demo-only credentials and synthetic identities. Replace it with password hashing, managed identity, refresh-token rotation/revocation, and secure secrets before any real deployment.

## Implemented workflows
- Responsive property discovery with city/area filtering and sample property cards
- Demo JWT sign-in for owner, broker, tenant, facility manager and admin roles
- Property, unit and listing creation API endpoints with server-side validation and role checks
- Public inquiry submission with duplicate prevention
- Tenant application submission with duplicate prevention
- Lease creation as a draft, with approval gate when an application is referenced
- PostgreSQL exclusion constraint that rejects overlapping active leases for a unit
- Lease activation gate requiring the `pending_signature` state
- Maintenance request creation and role-protected maintenance queue
- FastAPI portfolio metrics: occupancy, annualized rent, rental yield, arrears and maintenance cost
- FastAPI radius search using Haversine distance calculations

## Assessment map
1. Property frontend — `apps/web`
2. Property APIs — `apps/api/src/server.js`
3. Relational database — `db/migrations/001_init.sql`
4. RBAC — Express auth and role middleware
5. Analytics — `services/analytics/main.py`
6. Geospatial search — `POST /search/nearby`
7. Rental lifecycle — applications and draft/active lease state gates
8. Integrations — adapter design documented in `docs/INTEGRATIONS.md`; external payment/e-sign/map providers are not live
9. Docker stack — `docker-compose.yml`
10. Git collaboration — use branches, PRs, reviews and tags in GitHub; local policy setup remains repository-owner work
11. CI/CD — `.github/workflows/ci.yml`
12. Workflow tests — analytics tests and API test scaffold
13. API docs — `openapi/openapi.yaml` and `postman/PropertySphere.postman_collection.json`
14. Deployment — see `docs/DEPLOYMENT.md`; no cloud deployment is included
15. Incident simulation — see `docs/INCIDENT_RUNBOOK.md`

## Tests
```powershell
# API syntax check
node --check apps/api/src/server.js

# FastAPI tests (locally, from services/analytics)
python -m pip install -r requirements.txt
pytest -q
```
The GitHub Actions workflow installs dependencies, checks Node syntax and runs FastAPI tests. A green workflow must be confirmed in GitHub after pushing; it is not claimed as already run here.

## Important limitations
This is a runnable educational foundation, not a production property-management system. The demo login is fixed and not a secure credential store. Redis is provisioned but no worker queue is wired yet. Payment, e-signature, object storage, email/SMS, map tiles and webhook integrations are adapter stubs/not live integrations. The frontend currently demonstrates discovery and tenant request entry; full owner/broker/facility dashboards and document management require further assessment work. API test coverage is not yet comprehensive. Cloud hosting, HTTPS, private networking, backups, restore drills and monitoring must be configured in the target environment. Do not use real tenant identity documents or payment data.
