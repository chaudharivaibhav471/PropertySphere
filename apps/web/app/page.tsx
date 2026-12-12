
'use client';

import { useEffect, useMemo, useState } from 'react';

const API =
  process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4030/api/v1';

type Unit = {
  id?: string;
  unit_number: string;
  bedrooms: number;
  monthly_rent: number | string;
  status?: string;
};

type Property = {
  id: string;
  name: string;
  city: string;
  address: string;
  description: string;
  units?: Unit[];
};

const demo: Property[] = [
  {
    id: 'demo-a',
    name: 'Palm Residency',
    city: 'Pune',
    address: 'Baner Road, Pune',
    description: 'Modern homes near offices, schools and transit.',
    units: [
      {
        unit_number: 'A-101',
        bedrooms: 2,
        monthly_rent: 28000,
        status: 'available',
      },
    ],
  },
  {
    id: 'demo-b',
    name: 'Lakeview Heights',
    city: 'Mumbai',
    address: 'Powai, Mumbai',
    description: 'Premium homes with landscaped common areas.',
    units: [
      {
        unit_number: 'B-402',
        bedrooms: 3,
        monthly_rent: 65000,
        status: 'available',
      },
    ],
  },
];

export default function Home() {
  const [properties, setProperties] = useState<Property[]>(demo);
  const [email, setEmail] = useState('tenant@propertysphere.local');
  const [password, setPassword] = useState('Property123!');
  const [token, setToken] = useState('');
  const [user, setUser] = useState<any>(null);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState<'success' | 'error' | 'info'>('info');
  const [city, setCity] = useState('');
  const [unitId, setUnitId] = useState('');
  const [maintenanceUnit, setMaintenanceUnit] = useState('');
  const [title, setTitle] = useState('Leaking kitchen tap');
  const [description, setDescription] = useState(
    'The kitchen tap is leaking and needs inspection.'
  );
  const [busy, setBusy] = useState(false);

  const headers = useMemo((): Record<string, string> => {
    const h: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (token) {
      h.Authorization = `Bearer ${token}`;
    }

    return h;
  }, [token]);

  async function load() {
    try {
      const response = await fetch(`${API}/properties`);
      const result = await response.json();

      if (
        response.ok &&
        Array.isArray(result.data) &&
        result.data.length
      ) {
        setProperties(result.data);
      }
    } catch (error) {
      console.warn(
        'API unavailable; showing sample listings.',
        error
      );
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function login(e: any) {
    e.preventDefault();

    setBusy(true);
    setMessage('Signing in...');

    try {
      const response = await fetch(`${API}/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || 'Sign in failed'
        );
      }

      setToken(result.data.token);
      setUser(result.data.user);
      setMessage(`Signed in as ${result.data.user.role}.`);
    } catch (error: any) {
      setMessage(error.message || 'Unable to sign in');
    } finally {
      setBusy(false);
    }
  }

  async function action(path: string, body: any) {
    if (!token) {
      setMessageType('error');
      setMessage('Please sign in first.');
      return;
    }

    // Prevent a second submission while the first request is processing.
    if (busy) return;

    setBusy(true);
    setMessageType('info');
    setMessage('Submitting your request...');

    try {
      const response = await fetch(`${API}${path}`, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.error?.message || 'Request failed'
        );
      }

      setMessageType('success');
      setMessage(
        result.message ||
          (path === '/maintenance'
            ? 'Maintenance request created successfully!'
            : 'Rental application submitted successfully!')
      );
    } catch (error: any) {
      setMessageType('error');
      setMessage(error.message || 'Request failed. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  const visible = properties.filter((property) =>
    `${property.city} ${property.address}`
      .toLowerCase()
      .includes(city.toLowerCase())
  );

  return (
    <>
      <header className="top">
        <div>
          <strong>PropertySphere</strong>
          <div style={{ fontSize: 13, opacity: 0.8 }}>
            Property listings · Rental lifecycle · Facility management
          </div>
        </div>

        <span>PROJECT 13 · ADVANCED ASSESSMENT</span>
      </header>

      <main className="shell">
        <section className="hero">
          <span className="pill">
            REAL ESTATE MANAGEMENT WORKSPACE
          </span>

          <h1>Find a place. Manage every detail.</h1>

          <p style={{ maxWidth: 720, fontSize: 17, lineHeight: 1.6 }}>
            Discover properties, manage rental applications, track
            leases and keep every property running smoothly — all in
            one workspace.
          </p>

          <button
            className="btn"
            onClick={() =>
              document
                .getElementById('discover')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore properties
          </button>
        </section>

        <div className="grid" style={{ marginBottom: 20 }}>
          <div className="card">
            <div className="muted">Property portfolio</div>
            <div className="stat">{properties.length}</div>
            <span className="muted">
              Property records displayed
            </span>
          </div>

          <div className="card">
            <div className="muted">Rental workflow</div>
            <div className="stat">6 stages</div>
            <span className="muted">
              Inquiry → application → approval → lease
            </span>
          </div>

          <div className="card">
            <div className="muted">Facility operations</div>
            <div className="stat">24/7</div>
            <span className="muted">
              Maintenance request tracking
            </span>
          </div>
        </div>

        <div
          className="grid"
          style={{
            gridTemplateColumns:
              'minmax(0,1.5fr) minmax(280px,1fr)',
          }}
        >
          <section className="card" id="discover">
            <div className="row">
              <div>
                <h2 style={{ margin: '0 0 6px' }}>
                  Explore properties
                </h2>

                <p className="muted" style={{ margin: 0 }}>
                  Search available homes and review rental details.
                </p>
              </div>

              <span className="pill">LISTINGS</span>
            </div>

            <label>Search by city or area</label>

            <input
              placeholder="Try Pune or Mumbai"
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />

            <div className="grid">
              {visible.map((property) => (
                <article
                  className="card property"
                  key={property.id}
                >
                  <div className="row">
                    <span className="pill">RESIDENTIAL</span>
                    <span className="muted">
                      {property.city}
                    </span>
                  </div>

                  <h3>{property.name}</h3>

                  <div className="muted">
                    {property.address}
                  </div>

                  <p className="muted">
                    {property.description}
                  </p>

                  {(property.units || []).map((unit, index) => (
                    <div
                      key={unit.id || unit.unit_number || index}
                      className="notice"
                    >
                      <div className="row">
                        <b>{unit.unit_number}</b>

                        <span className="pill">
                          {unit.status || 'available'}
                        </span>
                      </div>

                      <div>
                        {unit.bedrooms} bedrooms ·{' '}
                        <b>
                          ₹
                          {Number(
                            unit.monthly_rent
                          ).toLocaleString('en-IN')}
                          /month
                        </b>
                      </div>

                      <button
                        className="btn"
                        onClick={() => {
                          if (unit.id) {
                            setUnitId(unit.id);
                            setMessage(
                              'Unit selected. Sign in to apply.'
                            );
                          } else {
                            setMessage(
                              'Sample listing only. Select a live database unit to apply.'
                            );
                          }
                        }}
                      >
                        Select rental option
                      </button>
                    </div>
                  ))}
                </article>
              ))}
            </div>

            {visible.length === 0 && (
              <p className="muted">
                No properties match this search.
              </p>
            )}
          </section>

          <aside className="card">
            <h2 style={{ marginTop: 0 }}>Secure sign in</h2>

            {user ? (
              <>
                <div className="notice">
                  Signed in as <b>{user.name}</b>
                  <br />

                  <span className="muted">
                    Role: {user.role}
                  </span>
                </div>

                <button
                  className="btn dark"
                  onClick={() => {
                    setToken('');
                    setUser(null);
                    setMessage('Signed out.');
                  }}
                >
                  Sign out
                </button>

                <hr
                  style={{
                    border: 0,
                    borderTop: '1px solid #e5eaf0',
                    margin: '20px 0',
                  }}
                />

                <h3>Tenant services</h3>

                <label>Unit ID (live database UUID)</label>

                <input
                  value={unitId}
                  onChange={(e) => setUnitId(e.target.value)}
                  placeholder="Select a live unit or paste UUID"
                />

                <button
                  className="btn"
                  disabled={busy || !unitId.trim()}
                  onClick={() =>
                    action('/applications', {
                      unit_id: unitId.trim(),
                    })
                  }
                >
                  Submit rental application
                </button>

                <h3 style={{ marginTop: 24 }}>
                  Maintenance request
                </h3>

                <label>Unit ID</label>

                <input
                  value={maintenanceUnit}
                  onChange={(e) =>
                    setMaintenanceUnit(e.target.value)
                  }
                  placeholder="Paste unit UUID"
                />

                <label>Issue title</label>

                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />

                <label>Description</label>

                <textarea
                  value={description}
                  onChange={(e) =>
                    setDescription(e.target.value)
                  }
                />

                <button
                  className="btn"
                  disabled={busy || !maintenanceUnit.trim()}
                  onClick={() =>
                    action('/maintenance', {
                      unit_id: maintenanceUnit.trim(),
                      title,
                      description,
                      priority: 'normal',
                    })
                  }
                >
                  Create maintenance request
                </button>
              </>
            ) : (
              <form onSubmit={login}>
                <p className="muted">
                  Sign in to access role-based rental workflows.
                </p>

                <label>Email address</label>

                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />

                <label>Password</label>

                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />

                <button
                  className="btn dark"
                  type="submit"
                  disabled={busy}
                  style={{ width: '100%' }}
                >
                  {busy ? 'Signing in...' : 'Sign in'}
                </button>
              </form>
            )}

            <div className="notice" style={{ marginTop: 18 }}>
              <b>Demo accounts</b>

              <p>Owner: owner@propertysphere.local</p>
              <p>Broker: broker@propertysphere.local</p>
              <p>Tenant: tenant@propertysphere.local</p>
              <p>Facility: facility@propertysphere.local</p>
              <p>Admin: admin@propertysphere.local</p>

              <b>Password: Property123!</b>
            </div>

            {message && (
              <div
                role="alert"
                aria-live="assertive"
                style={{
                  position: 'fixed',
                  top: 84,
                  right: 24,
                  zIndex: 9999,
                  width: 'min(420px, calc(100vw - 32px))',
                  padding: '16px 20px',
                  borderRadius: 12,
                  border: `1px solid ${
                    messageType === 'success'
                      ? '#86efac'
                      : messageType === 'error'
                        ? '#fca5a5'
                        : '#bfdbfe'
                  }`,
                  background:
                    messageType === 'success'
                      ? '#f0fdf4'
                      : messageType === 'error'
                        ? '#fef2f2'
                        : '#eff6ff',
                  color:
                    messageType === 'success'
                      ? '#166534'
                      : messageType === 'error'
                        ? '#991b1b'
                        : '#1e40af',
                  boxShadow: '0 12px 32px rgba(15, 23, 42, 0.18)',
                  fontWeight: 600,
                }}
              >
                {messageType === 'success'
                  ? '✓ '
                  : messageType === 'error'
                    ? '⚠ '
                    : 'ℹ '}
                {message}
                <button
                  type="button"
                  onClick={() => setMessage('')}
                  aria-label="Close notification"
                  style={{
                    float: 'right',
                    border: 0,
                    background: 'transparent',
                    color: 'inherit',
                    cursor: 'pointer',
                    fontSize: 18,
                    marginLeft: 12,
                  }}
                >
                  ×
                </button>
              </div>
            )}
          </aside>
        </div>

        <section className="card" style={{ marginTop: 20 }}>
          <h2>Rental lifecycle</h2>

          <div className="grid">
            {[
              'Inquiry',
              'Site visit',
              'Application',
              'Approval',
              'Lease signing',
              'Rent & maintenance',
            ].map((stage, index) => (
              <div key={stage} className="notice">
                <b>
                  0{index + 1} · {stage}
                </b>

                <p className="muted">
                  Track the {stage.toLowerCase()} stage with status
                  changes.
                </p>
              </div>
            ))}
          </div>
        </section>

        <footer className="muted">
          PropertySphere · Educational assessment platform ·
          Synthetic demo data only
        </footer>
      </main>
    </>
  );
}
