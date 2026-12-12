CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, role TEXT NOT NULL CHECK(role IN ('owner','broker','tenant','facility_manager','admin')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS properties (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), owner_id UUID NOT NULL REFERENCES users(id), name TEXT NOT NULL,
 property_type TEXT NOT NULL DEFAULT 'residential', address TEXT NOT NULL, city TEXT NOT NULL,
 latitude DOUBLE PRECISION, longitude DOUBLE PRECISION, description TEXT NOT NULL DEFAULT '', created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS units (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
 unit_number TEXT NOT NULL, bedrooms INT NOT NULL DEFAULT 1 CHECK(bedrooms>=0), bathrooms NUMERIC(3,1) NOT NULL DEFAULT 1 CHECK(bathrooms>=0),
 monthly_rent NUMERIC(12,2) NOT NULL CHECK(monthly_rent>=0), status TEXT NOT NULL DEFAULT 'available' CHECK(status IN ('available','listed','occupied','maintenance')),
 UNIQUE(property_id,unit_number)
);
CREATE TABLE IF NOT EXISTS listings (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), unit_id UUID NOT NULL REFERENCES units(id), title TEXT NOT NULL,
 description TEXT NOT NULL DEFAULT '', listing_status TEXT NOT NULL DEFAULT 'published' CHECK(listing_status IN ('draft','published','paused','rented')),
 published_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS inquiries (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), listing_id UUID NOT NULL REFERENCES listings(id), prospect_name TEXT NOT NULL,
 prospect_email TEXT NOT NULL, message TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'new', created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(listing_id,prospect_email)
);
CREATE TABLE IF NOT EXISTS applications (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), unit_id UUID NOT NULL REFERENCES units(id), applicant_id UUID NOT NULL REFERENCES users(id),
 status TEXT NOT NULL DEFAULT 'submitted' CHECK(status IN ('submitted','under_review','approved','rejected','withdrawn')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(unit_id,applicant_id)
);
CREATE TABLE IF NOT EXISTS leases (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), unit_id UUID NOT NULL REFERENCES units(id), tenant_id UUID NOT NULL REFERENCES users(id),
 application_id UUID UNIQUE REFERENCES applications(id), start_date DATE NOT NULL, end_date DATE NOT NULL,
 monthly_rent NUMERIC(12,2) NOT NULL CHECK(monthly_rent>=0), status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','pending_signature','active','ended','terminated')),
 CHECK(end_date>start_date)
);
-- Database-enforced protection against overlapping active leases for the same unit.
CREATE EXTENSION IF NOT EXISTS btree_gist;
DO $$ BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='leases_no_active_overlap') THEN
  ALTER TABLE leases ADD CONSTRAINT leases_no_active_overlap EXCLUDE USING gist
  (unit_id WITH =, daterange(start_date,end_date,'[)') WITH &&) WHERE (status='active');
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS rent_schedules (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), lease_id UUID NOT NULL REFERENCES leases(id) ON DELETE CASCADE,
 due_date DATE NOT NULL, amount NUMERIC(12,2) NOT NULL CHECK(amount>=0), status TEXT NOT NULL DEFAULT 'due' CHECK(status IN ('due','paid','overdue','waived')),
 UNIQUE(lease_id,due_date)
);
CREATE TABLE IF NOT EXISTS deposits (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), lease_id UUID NOT NULL REFERENCES leases(id), amount NUMERIC(12,2) NOT NULL CHECK(amount>=0),
 status TEXT NOT NULL DEFAULT 'held' CHECK(status IN ('held','partially_refunded','refunded','forfeited'))
);
CREATE TABLE IF NOT EXISTS payments (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), lease_id UUID NOT NULL REFERENCES leases(id), rent_schedule_id UUID REFERENCES rent_schedules(id),
 amount NUMERIC(12,2) NOT NULL CHECK(amount>0), provider_reference TEXT UNIQUE, status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','succeeded','failed','refunded')),
 idempotency_key TEXT NOT NULL UNIQUE, created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS maintenance_requests (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(), unit_id UUID NOT NULL REFERENCES units(id), tenant_id UUID REFERENCES users(id),
 title TEXT NOT NULL, description TEXT NOT NULL, priority TEXT NOT NULL DEFAULT 'normal' CHECK(priority IN ('low','normal','high','urgent')),
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','assigned','in_progress','resolved','closed')), created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_properties_city ON properties(city);
CREATE INDEX IF NOT EXISTS idx_units_status ON units(status);
CREATE INDEX IF NOT EXISTS idx_leases_unit_dates ON leases(unit_id,start_date,end_date);
CREATE INDEX IF NOT EXISTS idx_rent_due_status ON rent_schedules(due_date,status);
INSERT INTO users(id,name,email,password_hash,role) VALUES
('10000000-0000-4000-8000-000000000001','Aarav Owner','owner@propertysphere.local','demo-only','owner'),
('10000000-0000-4000-8000-000000000002','Mira Broker','broker@propertysphere.local','demo-only','broker'),
('10000000-0000-4000-8000-000000000003','Kabir Tenant','tenant@propertysphere.local','demo-only','tenant'),
('10000000-0000-4000-8000-000000000004','Riya Facility','facility@propertysphere.local','demo-only','facility_manager'),
('10000000-0000-4000-8000-000000000005','Admin User','admin@propertysphere.local','demo-only','admin') ON CONFLICT(email) DO NOTHING;
INSERT INTO properties(id,owner_id,name,property_type,address,city,latitude,longitude,description) VALUES
('20000000-0000-4000-8000-000000000001','10000000-0000-4000-8000-000000000001','Palm Residency','residential','Baner Road','Pune',18.5590,73.7868,'Modern apartments close to offices, schools and transit.'),
('20000000-0000-4000-8000-000000000002','10000000-0000-4000-8000-000000000001','Lakeview Heights','residential','Powai','Mumbai',19.1176,72.9060,'Premium homes with landscaped common areas.') ON CONFLICT DO NOTHING;
INSERT INTO units(id,property_id,unit_number,bedrooms,bathrooms,monthly_rent,status) VALUES
('30000000-0000-4000-8000-000000000001','20000000-0000-4000-8000-000000000001','A-101',2,2,28000,'available'),
('30000000-0000-4000-8000-000000000002','20000000-0000-4000-8000-000000000002','B-402',3,2,65000,'available') ON CONFLICT DO NOTHING;
INSERT INTO listings(unit_id,title,description) VALUES
('30000000-0000-4000-8000-000000000001','Bright 2 BHK in Baner','Well-connected apartment with natural light.'),
('30000000-0000-4000-8000-000000000002','Lakeview 3 BHK in Powai','Spacious apartment in a premium community.') ON CONFLICT DO NOTHING;
