// AppStore.jsx — GC3 App Store for role-specific and unit-specific applications

const AGENCY_META = {
  SCDF:    { color: '#F35962', label: 'SCDF' },
  SPF:     { color: '#1B65F8', label: 'SPF' },
  HSA:     { color: '#30D847', label: 'HSA' },
  MOH:     { color: '#30D847', label: 'MOH' },
  SAF:     { color: '#7B5E2E', label: 'SAF' },
  DSTA:    { color: '#9B59B6', label: 'DSTA' },
  IMDA:    { color: '#00DCFF', label: 'IMDA' },
  PUB:     { color: '#0099CC', label: 'PUB' },
  EMA:     { color: '#FFC700', label: 'EMA' },
  CSA:     { color: '#FF6B35', label: 'CSA' },
  MHA:     { color: '#1B65F8', label: 'MHA' },
  SGSecure:{ color: '#F35962', label: 'SGSecure' },
  NEA:     { color: '#30D847', label: 'NEA' },
  LTA:     { color: '#FFC700', label: 'LTA' },
  ALL:     { color: '#71A7FF', label: 'All Agencies' },
};

const APP_CATALOG = [
  // Emergency Services
  { id: 'scdf-fireops',  cat: 'Emergency Services', name: 'SCDF FireOps',     icon: 'local_fire_department', desc: 'Fire station readiness, hydrant network, hazmat protocols, and on-demand building floor plans.', agencies: ['SCDF', 'MHA'],          installed: true,  featured: true },
  { id: 'spf-tacops',    cat: 'Emergency Services', name: 'SPF TacOps',       icon: 'local_police',           desc: 'Patrol deployment, traffic control points, crowd density estimates, and CCTV access.',         agencies: ['SPF', 'MHA'],           installed: true },
  { id: 'hsa-medops',    cat: 'Emergency Services', name: 'HSA MedOps',       icon: 'local_hospital',         desc: 'Hospital bed availability, blood bank levels, ambulance dispatch, and mass casualty triage.',  agencies: ['HSA', 'MOH', 'SCDF'],   installed: false, featured: true },
  { id: 'uss',           cat: 'Emergency Services', name: 'USS',              icon: 'fire_truck',             desc: 'Unified Suppression System for building fire operations. Real-time 3D thermal mapping with autonomous drone swarm and suppression vehicle coordination.', agencies: ['SAF', 'SCDF', 'DSTA'],   installed: false, featured: true },

  // Civil Defense & Logistics
  { id: 'shelter-mgr',   cat: 'Civil Defense & Logistics', name: 'Shelter Manager',    icon: 'home_work',          desc: 'Shelter capacity, occupancy, supply inventory, and evacuee registration intake.',         agencies: ['SCDF', 'MHA', 'ALL'],   installed: true, featured: true },
  { id: 'evac-planner',  cat: 'Civil Defense & Logistics', name: 'Evacuation Planner', icon: 'alt_route',          desc: 'Route optimization with live traffic and incident overlays. Bus and transport allocation.', agencies: ['LTA', 'SCDF', 'SPF'],   installed: false },
  { id: 'stockpile',     cat: 'Civil Defense & Logistics', name: 'Stockpile Tracker',  icon: 'inventory',          desc: 'Strategic reserves (water, rations, PPE, fuel) across depots with burn-rate forecasting.', agencies: ['SCDF', 'SAF', 'MHA'],   installed: false },

  // Intelligence & Surveillance
  { id: 'drone-fleet',   cat: 'Intelligence & Surveillance', name: 'Drone Fleet Console', icon: 'flight',           desc: 'UAV mission planning, geofencing, battery and swap scheduling, sensor payload selection.', agencies: ['DSTA', 'SAF', 'SPF'],   installed: true, featured: true },
  { id: 'sensor-grid',   cat: 'Intelligence & Surveillance', name: 'Sensor Grid',         icon: 'sensors',          desc: 'IoT readings — water level, air quality, seismic, gas — with anomaly detection.',         agencies: ['NEA', 'PUB', 'DSTA'],   installed: false },
  { id: 'osint',         cat: 'Intelligence & Surveillance', name: 'OSINT Monitor',       icon: 'public',           desc: 'Social media sentiment, viral incident reports, and misinformation flags.',              agencies: ['IMDA', 'MHA', 'SPF'],   installed: false },

  // Coordination & Comms
  { id: 'sgsecure',      cat: 'Coordination & Comms', name: 'SGSecure Broadcast', icon: 'campaign',                desc: 'Targeted public alerts by geography (cell broadcast, SMS, app push).',                  agencies: ['SGSecure', 'MHA', 'IMDA'], installed: true },
  { id: 'liaison',       cat: 'Coordination & Comms', name: 'Inter-Agency Liaison', icon: 'forum',                 desc: 'Cross-agency request board (e.g., SCDF → SPF for cordon support).',                    agencies: ['ALL'],                  installed: true, featured: true },
  { id: 'media-desk',    cat: 'Coordination & Comms', name: 'Media Desk',          icon: 'mic',                    desc: 'Press release drafting, media pool coordination, and shared talking points.',           agencies: ['MHA', 'IMDA'],          installed: false },

  // Critical Infrastructure
  { id: 'power-grid',    cat: 'Critical Infrastructure', name: 'Power Grid Monitor', icon: 'electric_bolt',         desc: 'EMA / SP Group outage map with live restoration ETAs.',                                  agencies: ['EMA'],                  installed: false },
  { id: 'water-network', cat: 'Critical Infrastructure', name: 'Water Network',     icon: 'water_drop',             desc: 'PUB pressure and quality, contamination risk, and supply rerouting controls.',           agencies: ['PUB'],                  installed: false },
  { id: 'telco-status',  cat: 'Critical Infrastructure', name: 'Telco Status',      icon: 'cell_tower',             desc: 'IMDA and operator coverage, cell tower load, and restoration priority.',                 agencies: ['IMDA'],                 installed: false },

  // Scenario Playbooks
  { id: 'flood-pb',      cat: 'Scenario Playbooks', name: 'Flood Response',    icon: 'flood',                       desc: 'Pre-built workflows: evacuation zones, pump deployment, water level thresholds.',         agencies: ['PUB', 'SCDF', 'NEA'],   installed: true },
  { id: 'hazmat-pb',     cat: 'Scenario Playbooks', name: 'Hazmat / CBRN',     icon: 'science',                     desc: 'Plume modeling, decontamination zones, and exposure tracking.',                          agencies: ['SCDF', 'NEA', 'SAF'],   installed: false },
  { id: 'pandemic-pb',   cat: 'Scenario Playbooks', name: 'Pandemic Response', icon: 'coronavirus',                 desc: 'Contact tracing, quarantine zones, and healthcare capacity.',                            agencies: ['MOH', 'HSA', 'MHA'],    installed: false },
  { id: 'cyber-pb',      cat: 'Scenario Playbooks', name: 'Cyber Incident',    icon: 'security',                    desc: 'CSA threat feed, system isolation map, and recovery checklist.',                         agencies: ['CSA', 'IMDA', 'DSTA'],  installed: false },
  { id: 'terror-pb',     cat: 'Scenario Playbooks', name: 'Terror Response',   icon: 'gpp_maybe',                   desc: 'Lockdown zones, suspect tracking, and joint task force comms.',                          agencies: ['SPF', 'SAF', 'MHA'],    installed: false },
];

// Current user profile — drives access control.
// In production this would come from the auth/SSO layer.
const APP_USER_PROFILE = {
  name: 'Incident Commander',
  primaryAgency: 'SAF',
  agencies: ['SAF'], // Agencies the user belongs to
};

function userCanAccess(app, user = APP_USER_PROFILE) {
  if (app.agencies.includes('ALL')) return true;
  return app.agencies.some(a => user.agencies.includes(a));
}

const APP_CATEGORIES = [
  'All',
  'Emergency Services',
  'Civil Defense & Logistics',
  'Intelligence & Surveillance',
  'Coordination & Comms',
  'Critical Infrastructure',
  'Scenario Playbooks',
];

const ALL_AGENCIES = ['All', 'SCDF', 'SPF', 'HSA', 'MOH', 'SAF', 'DSTA', 'IMDA', 'PUB', 'EMA', 'CSA', 'MHA', 'SGSecure', 'NEA', 'LTA'];

function AgencyPill({ code, darkMode, size = 'sm' }) {
  const meta = AGENCY_META[code] || { color: '#888', label: code };
  const px = size === 'sm' ? '3px 7px' : '4px 9px';
  const fs = size === 'sm' ? 9 : 10;
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      padding: px,
      background: `${meta.color}1F`,
      border: `1px solid ${meta.color}55`,
      borderRadius: 3,
      fontSize: fs, fontWeight: 700,
      color: meta.color,
      fontFamily: "'Inter', sans-serif",
      letterSpacing: 0.3,
      whiteSpace: 'nowrap',
    }}>
      {meta.label}
    </div>
  );
}

function AppCard({ app, darkMode, isInSidebar, onToggle }) {
  const [hover, setHover] = React.useState(false);
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)';
  const surface = darkMode ? '#262626' : '#FAFAFA';
  const surfaceHover = darkMode ? '#2D2D2D' : '#F0F0F0';
  const border = darkMode ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)';
  const canAccess = userCanAccess(app);

  return (
    <div
      onClick={() => canAccess && onToggle && onToggle(app.id)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      style={{
        background: hover && canAccess ? surfaceHover : surface,
        border: `1px solid ${hover && canAccess ? '#1B65F8' : border}`,
        borderRadius: 8,
        padding: 14,
        cursor: canAccess ? 'pointer' : 'not-allowed',
        transition: 'all 0.15s',
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        position: 'relative',
        minHeight: 180,
        opacity: canAccess ? 1 : 0.55,
      }}
    >
      {!canAccess && (
        <div style={{
          position: 'absolute', top: 10, right: 10,
          display: 'inline-flex', alignItems: 'center', gap: 3,
          fontSize: 8, fontWeight: 700, color: '#FF9B4E',
          background: 'rgba(255,155,78,0.12)', border: '1px solid rgba(255,155,78,0.4)',
          padding: '2px 6px', borderRadius: 3, letterSpacing: 0.4,
        }}>
          <span className="material-icons" style={{ fontSize: 10 }}>lock</span>
          RESTRICTED
        </div>
      )}
      {canAccess && app.featured && (
        <div style={{
          position: 'absolute', top: 10, right: 10,
          fontSize: 8, fontWeight: 700, color: '#FFC700',
          background: 'rgba(255,199,0,0.12)', border: '1px solid rgba(255,199,0,0.4)',
          padding: '2px 6px', borderRadius: 3, letterSpacing: 0.4,
        }}>FEATURED</div>
      )}

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
        <div style={{
          width: 44, height: 44, borderRadius: 8,
          background: 'linear-gradient(135deg, #1B65F8 0%, #00DCFF 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
        }}>
          <span className="material-icons" style={{ fontSize: 24, color: '#fff' }}>{app.icon}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: textPri, fontFamily: "'Roboto', sans-serif", marginBottom: 2 }}>
            {app.name}
          </div>
          <div style={{ fontSize: 9, fontWeight: 600, color: textSec, textTransform: 'uppercase', letterSpacing: 0.4 }}>
            {app.cat}
          </div>
        </div>
      </div>

      <div style={{
        fontSize: 11, color: textSec, lineHeight: 1.5,
        fontFamily: "'Roboto', sans-serif",
        flex: 1,
      }}>
        {app.desc}
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {app.agencies.slice(0, 4).map(a => <AgencyPill key={a} code={a} darkMode={darkMode} />)}
        {app.agencies.length > 4 && (
          <div style={{ fontSize: 9, color: textSec, alignSelf: 'center' }}>+{app.agencies.length - 4}</div>
        )}
      </div>

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        borderTop: `1px solid ${border}`, paddingTop: 10, marginTop: 'auto',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span className="material-icons" style={{
            fontSize: 13,
            color: !canAccess ? '#FF9B4E' : isInSidebar ? '#30D847' : textSec
          }}>
            {!canAccess ? 'lock' : isInSidebar ? 'check_circle' : 'download'}
          </span>
          <span style={{
            fontSize: 10, fontWeight: 600,
            color: !canAccess ? '#FF9B4E' : isInSidebar ? '#30D847' : textSec,
            textTransform: 'uppercase', letterSpacing: 0.3
          }}>
            {!canAccess ? 'Agency Restricted' : isInSidebar ? 'Installed' : 'Available'}
          </span>
        </div>
        <button
          onClick={(e) => { e.stopPropagation(); if (canAccess) onToggle && onToggle(app.id); }}
          disabled={!canAccess}
          style={{
            padding: '5px 12px',
            background: !canAccess ? 'transparent' : isInSidebar ? 'transparent' : '#1B65F8',
            border: !canAccess
              ? `1px solid rgba(255,155,78,0.4)`
              : isInSidebar ? `1px solid ${border}` : '1px solid #1B65F8',
            borderRadius: 3,
            color: !canAccess ? '#FF9B4E' : isInSidebar ? textPri : '#fff',
            fontSize: 10, fontWeight: 700,
            cursor: canAccess ? 'pointer' : 'not-allowed',
            fontFamily: "'Roboto', sans-serif",
            letterSpacing: 0.3,
          }}
        >
          {!canAccess ? 'REQUEST ACCESS' : isInSidebar ? 'UNINSTALL' : 'INSTALL'}
        </button>
      </div>
    </div>
  );
}

function AppStore({ darkMode, onClose, sidebarApps, onToggleApp }) {
  const sidebarSet = sidebarApps || new Set();
  const [category, setCategory] = React.useState('All');
  const [agency, setAgency]     = React.useState('All');
  const [query, setQuery]       = React.useState('');

  const bg       = darkMode ? '#1E1E1E' : '#FFFFFF';
  const panelBg  = darkMode ? '#161616' : '#F5F5F5';
  const border   = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const textPri  = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec  = darkMode ? 'rgba(255,255,255,0.5)'  : 'rgba(0,0,0,0.5)';
  const divider  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const inputBg  = darkMode ? '#262626' : '#FAFAFA';

  const filtered = APP_CATALOG.filter(app => {
    if (category !== 'All' && app.cat !== category) return false;
    if (agency !== 'All' && !app.agencies.includes(agency) && !app.agencies.includes('ALL')) return false;
    if (query && !(`${app.name} ${app.desc}`.toLowerCase().includes(query.toLowerCase()))) return false;
    return true;
  });

  const installedCount = sidebarSet.size;
  const accessibleCount = APP_CATALOG.filter(a => userCanAccess(a)).length;

  const modal = (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
      background: 'rgba(0,0,0,0.6)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 9999,
    }}>
      <div style={{
        background: bg, borderRadius: 12,
        width: '92%', maxWidth: 1280,
        height: '90vh',
        display: 'flex', flexDirection: 'column',
        boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
        border: `1px solid ${border}`,
        overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{
          padding: '20px 28px', borderBottom: `1px solid ${divider}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div style={{
              width: 40, height: 40, borderRadius: 8,
              background: 'linear-gradient(135deg, #1B65F8 0%, #00DCFF 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-icons" style={{ fontSize: 22, color: '#fff' }}>apps</span>
            </div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, color: textPri, fontFamily: "'Open Sans', sans-serif", letterSpacing: 0.3 }}>
                GC3 APP STORE
              </div>
              <div style={{ fontSize: 11, color: textSec, marginTop: 2, fontFamily: "'Roboto', sans-serif", display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span>{APP_CATALOG.length} apps · {accessibleCount} accessible · {installedCount} installed</span>
                <span style={{ color: textSec, opacity: 0.5 }}>·</span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <span className="material-icons" style={{ fontSize: 12 }}>person</span>
                  {APP_USER_PROFILE.name}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                  {APP_USER_PROFILE.agencies.map(a => <AgencyPill key={a} code={a} darkMode={darkMode} />)}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            style={{
              width: 36, height: 36, background: 'transparent', border: 'none',
              cursor: 'pointer', color: textSec,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              borderRadius: 4, transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span className="material-icons" style={{ fontSize: 22 }}>close</span>
          </button>
        </div>

        {/* Filters bar */}
        <div style={{
          padding: '14px 28px',
          borderBottom: `1px solid ${divider}`,
          display: 'flex', alignItems: 'center', gap: 14,
          flexShrink: 0, flexWrap: 'wrap',
        }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: inputBg, border: `1px solid ${border}`, borderRadius: 4,
            padding: '6px 10px', flex: '1 1 240px', maxWidth: 360,
          }}>
            <span className="material-icons" style={{ fontSize: 16, color: textSec }}>search</span>
            <input
              type="text"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search apps…"
              style={{
                background: 'transparent', border: 'none', outline: 'none',
                flex: 1, color: textPri, fontSize: 12, fontFamily: "'Roboto', sans-serif",
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: 10, color: textSec, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4 }}>Agency:</span>
            <select
              value={agency}
              onChange={e => setAgency(e.target.value)}
              style={{
                background: inputBg, color: textPri,
                border: `1px solid ${border}`, borderRadius: 4,
                padding: '6px 10px', fontSize: 11, fontWeight: 600,
                fontFamily: "'Roboto', sans-serif", cursor: 'pointer',
              }}
            >
              {ALL_AGENCIES.map(a => <option key={a} value={a}>{a}</option>)}
            </select>
          </div>
        </div>

        {/* Body: sidebar + grid */}
        <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* Category sidebar */}
          <div style={{
            width: 220, background: panelBg,
            borderRight: `1px solid ${divider}`,
            padding: '16px 0', flexShrink: 0,
            overflowY: 'auto',
          }}>
            <div style={{ fontSize: 9, fontWeight: 700, color: textSec, textTransform: 'uppercase', letterSpacing: 0.5, padding: '0 16px 8px' }}>
              Categories
            </div>
            {APP_CATEGORIES.map(c => {
              const active = c === category;
              const count = c === 'All' ? APP_CATALOG.length : APP_CATALOG.filter(a => a.cat === c).length;
              return (
                <div
                  key={c}
                  onClick={() => setCategory(c)}
                  style={{
                    padding: '8px 16px',
                    cursor: 'pointer',
                    background: active ? 'rgba(27,101,248,0.16)' : 'transparent',
                    borderLeft: active ? '3px solid #1B65F8' : '3px solid transparent',
                    color: active ? '#71A7FF' : textPri,
                    fontSize: 12, fontWeight: active ? 600 : 500,
                    fontFamily: "'Roboto', sans-serif",
                    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                >
                  <span>{c}</span>
                  <span style={{ fontSize: 10, color: textSec }}>{count}</span>
                </div>
              );
            })}

            <div style={{ borderTop: `1px solid ${divider}`, margin: '16px 0' }} />

            <div style={{ fontSize: 9, fontWeight: 700, color: textSec, textTransform: 'uppercase', letterSpacing: 0.5, padding: '0 16px 8px' }}>
              Agency Legend
            </div>
            <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['SCDF', 'SPF', 'HSA', 'SAF', 'DSTA', 'IMDA', 'PUB', 'CSA'].map(code => (
                <div key={code} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ width: 8, height: 8, borderRadius: 2, background: AGENCY_META[code].color }} />
                  <span style={{ fontSize: 10, color: textPri, fontFamily: "'Roboto', sans-serif" }}>{AGENCY_META[code].label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px' }}>
            <div style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              marginBottom: 14,
            }}>
              <div style={{ fontSize: 13, fontWeight: 700, color: textPri, fontFamily: "'Roboto', sans-serif" }}>
                {category === 'All' ? 'All Applications' : category}
                <span style={{ color: textSec, fontWeight: 500, marginLeft: 6 }}>({filtered.length})</span>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div style={{
                padding: '60px 20px', textAlign: 'center', color: textSec,
                fontSize: 13, fontFamily: "'Roboto', sans-serif",
              }}>
                <div style={{ fontSize: 32, marginBottom: 12, opacity: 0.4 }}>🔍</div>
                No applications match your filters.
              </div>
            ) : (
              <div style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: 14,
              }}>
                {filtered.map(app => (
                  <AppCard
                    key={app.id}
                    app={app}
                    darkMode={darkMode}
                    isInSidebar={sidebarSet.has(app.id)}
                    onToggle={onToggleApp}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '12px 28px', borderTop: `1px solid ${divider}`,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexShrink: 0, fontSize: 11, color: textSec, fontFamily: "'Roboto', sans-serif",
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span className="material-icons" style={{ fontSize: 14 }}>verified_user</span>
            <span>All apps are vetted by DSTA &amp; CSA prior to publication.</span>
          </div>
          <button
            onClick={onClose}
            style={{
              padding: '8px 18px',
              background: darkMode ? 'rgba(27,101,248,0.2)' : 'rgba(27,101,248,0.1)',
              border: `1px solid ${darkMode ? 'rgba(27,101,248,0.5)' : 'rgba(27,101,248,0.3)'}`,
              borderRadius: 4, cursor: 'pointer',
              fontFamily: "'Roboto', sans-serif",
              fontSize: 11, fontWeight: 600, color: textPri,
            }}
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return ReactDOM.createPortal(modal, document.body);
}

Object.assign(window, { AppStore, APP_CATALOG, AGENCY_META, APP_USER_PROFILE });
