// DataCatalog.jsx — Whole-of-Government data catalog with agency-tagged data sources

// ─── Agency definitions with brand colors ──────────────────────────────────
const AGENCIES = {
  MOH:      { name: 'Ministry of Health',                    color: '#E63946' },
  SCDF:     { name: 'Singapore Civil Defence Force',         color: '#D62828' },
  SPF:      { name: 'Singapore Police Force',                color: '#1D3557' },
  PUB:      { name: "Public Utilities Board",                color: '#0077B6' },
  NEA:      { name: 'National Environment Agency',           color: '#52B788' },
  LTA:      { name: 'Land Transport Authority',              color: '#E63946' },
  EMA:      { name: 'Energy Market Authority',               color: '#F77F00' },
  IMDA:     { name: 'Infocomm Media Development Authority',  color: '#7209B7' },
  CAAS:     { name: 'Civil Aviation Authority of Singapore', color: '#118AB2' },
  SGSECURE: { name: 'SG Secure',                             color: '#006D77' },
};

// ─── Mock data generators (deterministic-ish for stable display) ────────────
function makeRng(seed) {
  let s = seed;
  return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; };
}

// ─── Data Catalog — full registry of available data sources ─────────────────
const DATA_CATALOG = [
  // ── Healthcare
  {
    id: 'hospital-beds',
    name: 'Hospital Bed Availability',
    agency: 'MOH',
    category: 'Healthcare',
    icon: 'local_hospital',
    description: 'Real-time bed availability across public hospitals',
    dataType: 'list',
    roleAccess: ['commander', 'medical', 'all'],
    getData: () => ({
      items: [
        { label: 'SGH',  value: 23,  total: 200, sub: 'beds free' },
        { label: 'NUH',  value: 12,  total: 180, sub: 'beds free' },
        { label: 'CGH',  value: 45,  total: 220, sub: 'beds free' },
        { label: 'TTSH', value: 8,   total: 160, sub: 'beds free' },
        { label: 'KTPH', value: 31,  total: 175, sub: 'beds free' },
      ],
      lastUpdated: '2 min ago',
    }),
  },
  {
    id: 'icu-capacity',
    name: 'ICU Capacity',
    agency: 'MOH',
    category: 'Healthcare',
    icon: 'monitor_heart',
    description: 'Critical care bed availability — public hospitals',
    dataType: 'kpi',
    roleAccess: ['commander', 'medical', 'all'],
    getData: () => ({
      value: 42,
      unit: 'beds',
      label: 'Available ICU beds',
      trend: -8,
      trendLabel: 'vs 1h ago',
      sparkline: [55, 52, 50, 48, 47, 45, 44, 42],
      tone: 'caution',
    }),
  },
  {
    id: 'ambulance-fleet',
    name: 'Ambulance Fleet Status',
    agency: 'SCDF',
    category: 'Healthcare',
    icon: 'emergency',
    description: 'Ambulance availability and dispatch status',
    dataType: 'status',
    roleAccess: ['commander', 'medical', 'all'],
    getData: () => ({
      states: [
        { label: 'Available', value: 12, color: '#30D847' },
        { label: 'Dispatched', value: 7, color: '#FFC700' },
        { label: 'En Route',   value: 4, color: '#1B65F8' },
        { label: 'Maintenance', value: 2, color: '#888' },
      ],
      total: 25,
    }),
  },

  // ── Public Safety
  {
    id: 'crowd-density',
    name: 'Crowd Density — Sector 3B',
    agency: 'SPF',
    category: 'Public Safety',
    icon: 'groups',
    description: 'Real-time crowd estimation from CCTV analytics',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 2340,
      unit: 'people',
      label: 'Active in zone',
      trend: 15,
      trendLabel: 'vs avg',
      sparkline: [1800, 1900, 2050, 2100, 2150, 2200, 2280, 2340],
      tone: 'caution',
    }),
  },
  {
    id: 'shelter-occupancy',
    name: 'Shelter Occupancy',
    agency: 'SCDF',
    category: 'Public Safety',
    icon: 'home',
    description: 'Civil defence shelter capacity utilisation',
    dataType: 'list',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      items: [
        { label: 'Shelter H2', value: 412, total: 400, sub: 'OVER capacity' },
        { label: 'Shelter D1', value: 340, total: 400, sub: 'occupied' },
        { label: 'Shelter A4', value: 156, total: 300, sub: 'occupied' },
        { label: 'Shelter B7', value: 89,  total: 250, sub: 'occupied' },
      ],
      lastUpdated: 'Just now',
    }),
  },
  {
    id: 'police-incidents',
    name: 'Active Police Incidents',
    agency: 'SPF',
    category: 'Public Safety',
    icon: 'local_police',
    description: 'Open police incident reports in operational area',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 14,
      unit: 'cases',
      label: 'Open incidents',
      trend: 3,
      trendLabel: 'last hour',
      sparkline: [9, 10, 10, 11, 12, 12, 13, 14],
      tone: 'neutral',
    }),
  },

  // ── Environment
  {
    id: 'rainfall',
    name: 'Rainfall — 24h',
    agency: 'PUB',
    category: 'Environment',
    icon: 'water_drop',
    description: 'Cumulative rainfall by sector (mm)',
    dataType: 'chart',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      bars: [
        { label: '00', value: 5 },  { label: '03', value: 12 },
        { label: '06', value: 28 }, { label: '09', value: 45 },
        { label: '12', value: 68 }, { label: '15', value: 82 },
        { label: '18', value: 76 }, { label: '21', value: 54 },
      ],
      unit: 'mm',
      total: 370,
      label: 'Total 24h',
    }),
  },
  {
    id: 'water-levels',
    name: 'Water Level Sensors',
    agency: 'PUB',
    category: 'Environment',
    icon: 'waves',
    description: 'Drainage and canal water levels',
    dataType: 'list',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      items: [
        { label: 'Bukit Timah Canal',  value: 1.8, total: 2.5, sub: 'm above threshold' },
        { label: 'Stamford Canal',     value: 0.9, total: 2.0, sub: 'm above threshold' },
        { label: 'Geylang River',      value: 1.4, total: 2.5, sub: 'm above threshold' },
        { label: 'Kallang Basin',      value: 0.6, total: 2.0, sub: 'm above threshold' },
      ],
      lastUpdated: '30s ago',
    }),
  },
  {
    id: 'air-quality',
    name: 'Air Quality (PSI)',
    agency: 'NEA',
    category: 'Environment',
    icon: 'air',
    description: 'Pollutant Standards Index by region',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 68,
      unit: 'PSI',
      label: 'Central region — Moderate',
      trend: 4,
      trendLabel: 'vs prev hour',
      sparkline: [55, 58, 60, 62, 64, 65, 67, 68],
      tone: 'good',
    }),
  },
  {
    id: 'weather-forecast',
    name: 'Weather Forecast',
    agency: 'NEA',
    category: 'Environment',
    icon: 'cloud',
    description: '24h weather outlook and warnings',
    dataType: 'status',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      states: [
        { label: 'Now: Heavy Rain', value: '🌧', color: '#1B65F8' },
        { label: '+3h: Thunderstorm', value: '⛈', color: '#7209B7' },
        { label: '+6h: Rain', value: '🌧', color: '#1B65F8' },
        { label: '+12h: Cloudy', value: '☁', color: '#888' },
      ],
    }),
  },

  // ── Transport
  {
    id: 'traffic-conditions',
    name: 'Traffic Conditions',
    agency: 'LTA',
    category: 'Transport',
    icon: 'traffic',
    description: 'Real-time traffic congestion by expressway',
    dataType: 'list',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      items: [
        { label: 'PIE',  value: 45, total: 100, sub: '% congested' },
        { label: 'CTE',  value: 78, total: 100, sub: '% congested' },
        { label: 'AYE',  value: 32, total: 100, sub: '% congested' },
        { label: 'BKE',  value: 56, total: 100, sub: '% congested' },
        { label: 'KPE',  value: 23, total: 100, sub: '% congested' },
      ],
      lastUpdated: '1 min ago',
    }),
  },
  {
    id: 'road-closures',
    name: 'Road Closures',
    agency: 'LTA',
    category: 'Transport',
    icon: 'block',
    description: 'Active road closures and diversions',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 7,
      unit: 'closures',
      label: 'Active road closures',
      trend: 2,
      trendLabel: 'last hour',
      sparkline: [3, 4, 4, 5, 5, 6, 7, 7],
      tone: 'warning',
    }),
  },
  {
    id: 'mrt-disruptions',
    name: 'MRT/Bus Disruptions',
    agency: 'LTA',
    category: 'Transport',
    icon: 'subway',
    description: 'Public transport service disruptions',
    dataType: 'status',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      states: [
        { label: 'EW Line', value: 'OK',  color: '#30D847' },
        { label: 'NS Line', value: 'OK',  color: '#30D847' },
        { label: 'NE Line', value: 'DELAY', color: '#FFC700' },
        { label: 'CC Line', value: 'OK',  color: '#30D847' },
        { label: 'DT Line', value: 'OK',  color: '#30D847' },
      ],
    }),
  },

  // ── Utilities
  {
    id: 'power-grid',
    name: 'Power Grid Status',
    agency: 'EMA',
    category: 'Utilities',
    icon: 'bolt',
    description: 'National grid load and stability',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 78,
      unit: '%',
      label: 'Grid load — Stable',
      trend: 2,
      trendLabel: 'vs avg',
      sparkline: [72, 73, 75, 76, 76, 77, 77, 78],
      tone: 'good',
    }),
  },
  {
    id: 'telecoms-status',
    name: 'Telecoms Network Status',
    agency: 'IMDA',
    category: 'Utilities',
    icon: 'cell_tower',
    description: 'Mobile network operator service status',
    dataType: 'status',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      states: [
        { label: 'Singtel',   value: 'OK',  color: '#30D847' },
        { label: 'StarHub',   value: 'OK',  color: '#30D847' },
        { label: 'M1',        value: 'OK',  color: '#30D847' },
        { label: 'Simba',     value: 'DEGRADED', color: '#FFC700' },
      ],
    }),
  },

  // ── Aviation
  {
    id: 'drone-airspace',
    name: 'Drone Airspace Clearance',
    agency: 'CAAS',
    category: 'Aviation',
    icon: 'flight',
    description: 'UAV operating zones and restrictions',
    dataType: 'status',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      states: [
        { label: 'Zone 3B', value: 'CLEAR',     color: '#30D847' },
        { label: 'Zone 3A', value: 'CLEAR',     color: '#30D847' },
        { label: 'Zone 4A', value: 'RESTRICTED', color: '#F35962' },
        { label: 'Zone 5C', value: 'CLEAR',     color: '#30D847' },
      ],
    }),
  },

  // ── Civil Defence
  {
    id: 'cd-deployment',
    name: 'CD Asset Deployment',
    agency: 'SCDF',
    category: 'Civil Defence',
    icon: 'fire_truck',
    description: 'Civil defence resource allocation',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 34,
      unit: 'assets',
      label: 'Deployed in operational area',
      trend: 6,
      trendLabel: 'last hour',
      sparkline: [22, 24, 26, 28, 30, 31, 33, 34],
      tone: 'neutral',
    }),
  },
  {
    id: 'volunteer-mobilization',
    name: 'Volunteer Mobilization',
    agency: 'SGSECURE',
    category: 'Civil Defence',
    icon: 'volunteer_activism',
    description: 'Active community volunteer responders',
    dataType: 'kpi',
    roleAccess: ['commander', 'all'],
    getData: () => ({
      value: 156,
      unit: 'volunteers',
      label: 'Active responders',
      trend: 23,
      trendLabel: 'last 30 min',
      sparkline: [98, 110, 120, 130, 138, 145, 150, 156],
      tone: 'good',
    }),
  },
];

// ─── Tone -> color mapping ──────────────────────────────────────────────────
const TONE_COLORS = {
  good:    '#30D847',
  neutral: '#71A7FF',
  caution: '#FFC700',
  warning: '#FF9B4E',
  danger:  '#F35962',
};

// ─── Agency Badge component ─────────────────────────────────────────────────
function AgencyBadge({ agencyId }) {
  const agency = AGENCIES[agencyId];
  if (!agency) return null;
  return (
    <span
      title={agency.name}
      style={{
        display: 'inline-block',
        padding: '2px 6px',
        background: `${agency.color}22`,
        border: `1px solid ${agency.color}66`,
        borderRadius: 3,
        fontFamily: "'Roboto Mono', monospace",
        fontSize: 9,
        fontWeight: 700,
        color: agency.color,
        letterSpacing: 0.5,
      }}
    >
      {agencyId}
    </span>
  );
}

// ─── Sparkline mini-chart (SVG) ─────────────────────────────────────────────
function Sparkline({ data, color, width = 80, height = 24 }) {
  if (!data || data.length === 0) return null;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * height;
    return `${x},${y}`;
  }).join(' ');
  return (
    <svg width={width} height={height} style={{ display: 'block' }}>
      <polyline
        points={points}
        fill="none"
        stroke={color}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

// ─── Mini bar chart ─────────────────────────────────────────────────────────
function BarChart({ bars, color, height = 50 }) {
  if (!bars || bars.length === 0) return null;
  const max = Math.max(...bars.map(b => b.value)) || 1;
  return (
    <div style={{ display: 'flex', alignItems: 'flex-end', gap: 3, height, width: '100%' }}>
      {bars.map((bar, i) => (
        <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
          <div
            title={`${bar.label}: ${bar.value}`}
            style={{
              width: '100%',
              height: `${(bar.value / max) * (height - 12)}px`,
              background: color,
              borderRadius: '2px 2px 0 0',
              minHeight: 2,
            }}
          />
          <span style={{ fontSize: 8, opacity: 0.5, fontFamily: "'Roboto Mono', monospace" }}>
            {bar.label}
          </span>
        </div>
      ))}
    </div>
  );
}

// ─── DataCard — renders a single dashboard card based on dataType ───────────
function DataCard({ source, darkMode, onRemove }) {
  const data = source.getData();
  const agency = AGENCIES[source.agency];
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#262626' : '#FFFFFF';
  const border  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const tone    = TONE_COLORS[data.tone] || agency?.color || '#71A7FF';

  return (
    <div style={{
      background: surface,
      border: `1px solid ${border}`,
      borderRadius: 6,
      padding: 12,
      display: 'flex',
      flexDirection: 'column',
      gap: 10,
      position: 'relative',
      transition: 'border-color 0.15s, transform 0.15s',
    }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <span className="material-icons" style={{ fontSize: 18, color: agency?.color, flexShrink: 0 }}>
          {source.icon}
        </span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
            <AgencyBadge agencyId={source.agency} />
            <span style={{ fontSize: 9, color: textSec, fontFamily: "'Inter', sans-serif", textTransform: 'uppercase', letterSpacing: 0.4 }}>
              {source.category}
            </span>
          </div>
          <div style={{ fontFamily: "'Open Sans', sans-serif", fontSize: 12, fontWeight: 600, color: textPri, lineHeight: 1.3 }}>
            {source.name}
          </div>
        </div>
        <div
          onClick={onRemove}
          title="Remove from dashboard"
          style={{
            cursor: 'pointer',
            color: textSec,
            width: 22, height: 22, borderRadius: 3,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            transition: 'background 0.15s, color 0.15s',
            flexShrink: 0,
          }}
          onMouseEnter={e => { e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)'; e.currentTarget.style.color = '#F35962'; }}
          onMouseLeave={e => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = textSec; }}
        >
          <span className="material-icons" style={{ fontSize: 16 }}>close</span>
        </div>
      </div>

      {/* Body — varies by dataType */}
      {source.dataType === 'kpi' && (
        <div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 4 }}>
            <span style={{ fontFamily: "'Roboto Mono', monospace", fontSize: 26, fontWeight: 700, color: tone, lineHeight: 1 }}>
              {typeof data.value === 'number' ? data.value.toLocaleString() : data.value}
            </span>
            <span style={{ fontSize: 11, color: textSec, fontWeight: 500 }}>{data.unit}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 10, color: textSec, marginBottom: 2 }}>{data.label}</div>
              {typeof data.trend === 'number' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                  <span className="material-icons" style={{ fontSize: 12, color: data.trend > 0 ? '#F35962' : '#30D847' }}>
                    {data.trend > 0 ? 'trending_up' : 'trending_down'}
                  </span>
                  <span style={{ fontSize: 10, fontWeight: 600, color: data.trend > 0 ? '#F35962' : '#30D847' }}>
                    {data.trend > 0 ? '+' : ''}{data.trend}%
                  </span>
                  <span style={{ fontSize: 9, color: textSec }}>{data.trendLabel}</span>
                </div>
              )}
            </div>
            {data.sparkline && <Sparkline data={data.sparkline} color={tone} />}
          </div>
        </div>
      )}

      {source.dataType === 'list' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {data.items.slice(0, 5).map((item, i) => {
            const pct = item.total ? Math.min(100, (item.value / item.total) * 100) : 0;
            const isOver = item.total && item.value > item.total;
            return (
              <div key={i}>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 2 }}>
                  <span style={{ fontSize: 11, color: textPri, fontWeight: 500, fontFamily: "'Open Sans', sans-serif" }}>
                    {item.label}
                  </span>
                  <span style={{ fontSize: 11, fontFamily: "'Roboto Mono', monospace", fontWeight: 700, color: isOver ? '#F35962' : textPri }}>
                    {item.value}{item.total ? <span style={{ color: textSec, fontWeight: 400 }}>/{item.total}</span> : ''}
                  </span>
                </div>
                {item.total && (
                  <div style={{ height: 3, background: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.06)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${Math.min(100, pct)}%`, background: isOver ? '#F35962' : agency?.color || tone, transition: 'width 0.3s' }} />
                  </div>
                )}
                {item.sub && (
                  <div style={{ fontSize: 9, color: isOver ? '#F35962' : textSec, marginTop: 1 }}>{item.sub}</div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {source.dataType === 'status' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {data.states.map((state, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, padding: '4px 0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: state.color, flexShrink: 0 }} />
                <span style={{ fontSize: 11, color: textPri }}>{state.label}</span>
              </div>
              <span style={{
                fontSize: 10,
                fontFamily: "'Roboto Mono', monospace",
                fontWeight: 700,
                color: state.color,
                padding: '1px 6px',
                background: `${state.color}22`,
                border: `1px solid ${state.color}44`,
                borderRadius: 3,
              }}>
                {state.value}
              </span>
            </div>
          ))}
        </div>
      )}

      {source.dataType === 'chart' && (
        <div>
          <BarChart bars={data.bars} color={agency?.color || tone} height={50} />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: 10, color: textSec }}>{data.label}</span>
            <span style={{ fontSize: 11, fontFamily: "'Roboto Mono', monospace", fontWeight: 700, color: textPri }}>
              {data.total} {data.unit}
            </span>
          </div>
        </div>
      )}

      {/* Footer */}
      {data.lastUpdated && (
        <div style={{ fontSize: 9, color: textSec, fontFamily: "'Roboto Mono', monospace", marginTop: -2 }}>
          Updated {data.lastUpdated}
        </div>
      )}
    </div>
  );
}

// ─── DataCatalogModal — browse and add data sources ─────────────────────────
function DataCatalogModal({ darkMode, activeCardIds, onToggle, onClose }) {
  const [searchQuery, setSearchQuery] = React.useState('');
  const [filterCategory, setFilterCategory] = React.useState('all');
  const [filterAgency, setFilterAgency] = React.useState('all');

  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#1E1E1E' : '#FFFFFF';
  const surfaceAlt = darkMode ? '#262626' : '#F5F5F5';
  const border  = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';

  const categories = ['all', ...Array.from(new Set(DATA_CATALOG.map(s => s.category)))];
  const agencies   = ['all', ...Array.from(new Set(DATA_CATALOG.map(s => s.agency)))];

  const filtered = DATA_CATALOG.filter(s => {
    if (filterCategory !== 'all' && s.category !== filterCategory) return false;
    if (filterAgency   !== 'all' && s.agency   !== filterAgency)   return false;
    if (searchQuery && !`${s.name} ${s.description} ${s.agency} ${s.category}`.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    return true;
  });

  return ReactDOM.createPortal((
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 960, maxHeight: '85vh',
          background: surface, borderRadius: 8,
          border: `1px solid ${border}`,
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)',
          display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '16px 20px', borderBottom: `1px solid ${border}`,
          display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0,
        }}>
          <span className="material-icons" style={{ fontSize: 22, color: '#1B65F8' }}>storage</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: "'Open Sans',sans-serif", fontWeight: 700, fontSize: 15, color: textPri, letterSpacing: 0.3 }}>
              Data Catalog
            </div>
            <div style={{ fontSize: 11, color: textSec, marginTop: 2 }}>
              Whole-of-Government data sources · {filtered.length} of {DATA_CATALOG.length} sources
            </div>
          </div>
          <div
            onClick={onClose}
            style={{
              cursor: 'pointer', color: textSec,
              width: 30, height: 30, borderRadius: 4,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)'}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span className="material-icons">close</span>
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '12px 20px', borderBottom: `1px solid ${border}`, display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 8,
            background: surfaceAlt, borderRadius: 4, padding: '6px 10px',
            border: `1px solid ${border}`,
          }}>
            <span className="material-icons" style={{ fontSize: 16, color: textSec }}>search</span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search data sources..."
              style={{
                flex: 1, border: 'none', outline: 'none', background: 'transparent',
                color: textPri, fontFamily: "'Roboto', sans-serif", fontSize: 13,
              }}
            />
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: textSec, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4, marginRight: 4 }}>Category:</span>
            {categories.map(cat => (
              <FilterPill key={cat} label={cat === 'all' ? 'All' : cat} active={filterCategory === cat} onClick={() => setFilterCategory(cat)} darkMode={darkMode} />
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center' }}>
            <span style={{ fontSize: 10, color: textSec, fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.4, marginRight: 4 }}>Agency:</span>
            {agencies.map(ag => (
              <FilterPill
                key={ag}
                label={ag === 'all' ? 'All' : ag}
                active={filterAgency === ag}
                onClick={() => setFilterAgency(ag)}
                darkMode={darkMode}
                color={ag !== 'all' ? AGENCIES[ag]?.color : null}
              />
            ))}
          </div>
        </div>

        {/* Source grid */}
        <div style={{ flex: 1, overflow: 'auto', padding: 20 }}>
          {filtered.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 40, color: textSec, fontSize: 13 }}>
              No data sources match your filters.
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 12,
            }}>
              {filtered.map(source => {
                const isAdded = activeCardIds.has(source.id);
                const agency = AGENCIES[source.agency];
                return (
                  <div
                    key={source.id}
                    onClick={() => onToggle(source.id)}
                    style={{
                      background: surfaceAlt,
                      border: `1px solid ${isAdded ? agency?.color : border}`,
                      borderRadius: 6, padding: 12,
                      cursor: 'pointer',
                      display: 'flex', flexDirection: 'column', gap: 8,
                      transition: 'transform 0.15s, border-color 0.15s, box-shadow 0.15s',
                      position: 'relative',
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.transform = 'translateY(-2px)';
                      e.currentTarget.style.boxShadow = `0 4px 12px ${agency?.color}33`;
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = 'none';
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                      <div style={{
                        width: 36, height: 36, borderRadius: 4,
                        background: `${agency?.color}22`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        flexShrink: 0,
                      }}>
                        <span className="material-icons" style={{ fontSize: 20, color: agency?.color }}>
                          {source.icon}
                        </span>
                      </div>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                          <AgencyBadge agencyId={source.agency} />
                          <span style={{ fontSize: 9, color: textSec, textTransform: 'uppercase', letterSpacing: 0.4 }}>
                            {source.category}
                          </span>
                        </div>
                        <div style={{ fontFamily: "'Open Sans',sans-serif", fontWeight: 600, fontSize: 13, color: textPri, lineHeight: 1.3 }}>
                          {source.name}
                        </div>
                      </div>
                    </div>

                    <div style={{ fontSize: 11, color: textSec, lineHeight: 1.5, flex: 1 }}>
                      {source.description}
                    </div>

                    <div style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      paddingTop: 6, borderTop: `1px solid ${border}`,
                    }}>
                      <span style={{ fontSize: 9, color: textSec, fontFamily: "'Roboto Mono', monospace", textTransform: 'uppercase', letterSpacing: 0.4 }}>
                        {source.dataType}
                      </span>
                      <div style={{
                        display: 'inline-flex', alignItems: 'center', gap: 4,
                        padding: '3px 8px', borderRadius: 3,
                        background: isAdded ? `${agency?.color}22` : 'transparent',
                        border: `1px solid ${isAdded ? agency?.color : border}`,
                        color: isAdded ? agency?.color : textSec,
                        fontSize: 10, fontWeight: 600, letterSpacing: 0.3,
                      }}>
                        <span className="material-icons" style={{ fontSize: 12 }}>
                          {isAdded ? 'check' : 'add'}
                        </span>
                        {isAdded ? 'Added' : 'Add to Dashboard'}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '10px 20px', borderTop: `1px solid ${border}`,
          fontSize: 10, color: textSec, display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0,
        }}>
          <span className="material-icons" style={{ fontSize: 14 }}>info</span>
          Data sources are simulated for demonstration. Production deployment integrates with whole-of-government data exchange.
        </div>
      </div>
    </div>
  ), document.body);
}

function FilterPill({ label, active, onClick, darkMode, color }) {
  const accent = color || '#1B65F8';
  return (
    <div
      onClick={onClick}
      style={{
        cursor: 'pointer',
        padding: '4px 10px',
        borderRadius: 12,
        fontSize: 10, fontWeight: 600, letterSpacing: 0.3,
        fontFamily: "'Roboto Mono', monospace",
        background: active ? `${accent}22` : 'transparent',
        border: `1px solid ${active ? accent : (darkMode ? 'rgba(255,255,255,0.18)' : 'rgba(0,0,0,0.15)')}`,
        color: active ? accent : (darkMode ? 'rgba(255,255,255,0.7)' : 'rgba(0,0,0,0.6)'),
        transition: 'background 0.15s, border-color 0.15s, color 0.15s',
      }}
    >
      {label}
    </div>
  );
}

// ─── DashboardPanel — main dashboard with card grid ─────────────────────────
function DashboardPanel({ darkMode, activeCardIds, onToggleCard, sidebarExpanded }) {
  const [catalogOpen, setCatalogOpen] = React.useState(false);

  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const border  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const activeCards = DATA_CATALOG.filter(s => activeCardIds.has(s.id));

  return (
    <div style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* Header bar with browse button */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 12px',
        background: darkMode ? 'rgba(27,101,248,0.08)' : 'rgba(27,101,248,0.06)',
        border: `1px solid ${darkMode ? 'rgba(27,101,248,0.2)' : 'rgba(27,101,248,0.15)'}`,
        borderRadius: 4,
      }}>
        <div>
          <div style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 12, fontWeight: 600, color: textPri, letterSpacing: 0.3 }}>
            {activeCards.length} data {activeCards.length === 1 ? 'source' : 'sources'} active
          </div>
          <div style={{ fontSize: 10, color: textSec, marginTop: 1 }}>
            from {new Set(activeCards.map(c => c.agency)).size} {new Set(activeCards.map(c => c.agency)).size === 1 ? 'agency' : 'agencies'}
          </div>
        </div>
        <div
          onClick={() => setCatalogOpen(true)}
          style={{
            cursor: 'pointer',
            display: 'inline-flex', alignItems: 'center', gap: 6,
            padding: '6px 12px',
            background: '#1B65F8',
            color: '#fff', borderRadius: 4,
            fontSize: 11, fontWeight: 600, letterSpacing: 0.3,
            transition: 'background 0.15s',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#1554D9'}
          onMouseLeave={e => e.currentTarget.style.background = '#1B65F8'}
        >
          <span className="material-icons" style={{ fontSize: 14 }}>storage</span>
          Browse Data Catalog
        </div>
      </div>

      {/* Empty state */}
      {activeCards.length === 0 && (
        <div style={{
          padding: '32px 16px', textAlign: 'center',
          border: `1px dashed ${border}`, borderRadius: 6,
          color: textSec,
        }}>
          <span className="material-icons" style={{ fontSize: 36, opacity: 0.3, marginBottom: 8 }}>dashboard_customize</span>
          <div style={{ fontSize: 13, fontWeight: 600, color: textPri, marginBottom: 4 }}>
            Your dashboard is empty
          </div>
          <div style={{ fontSize: 11, lineHeight: 1.5 }}>
            Browse the Data Catalog to add data sources<br />from across whole-of-government agencies.
          </div>
        </div>
      )}

      {/* Card grid */}
      {activeCards.length > 0 && (
        <div style={{
          display: 'grid',
          gridTemplateColumns: sidebarExpanded ? 'repeat(auto-fill, minmax(280px, 1fr))' : '1fr',
          gap: 10,
        }}>
          {activeCards.map(source => (
            <DataCard
              key={source.id}
              source={source}
              darkMode={darkMode}
              onRemove={() => onToggleCard(source.id)}
            />
          ))}
        </div>
      )}

      {/* Modal */}
      {catalogOpen && (
        <DataCatalogModal
          darkMode={darkMode}
          activeCardIds={activeCardIds}
          onToggle={onToggleCard}
          onClose={() => setCatalogOpen(false)}
        />
      )}
    </div>
  );
}

Object.assign(window, { DashboardPanel, DataCatalogModal, DataCard, DATA_CATALOG, AGENCIES });
