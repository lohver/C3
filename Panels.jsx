// Panels.jsx — All 8 C3 app panels — PRIZM 3.0

// ─── Shared helpers ──────────────────────────────────────────────────────────

function SectionLabel({ children, darkMode }) {
  return (
    <div style={{
      fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: 10,
      color: darkMode ? 'rgba(255,255,255,0.38)' : 'rgba(0,0,0,0.38)',
      letterSpacing: 1, textTransform: 'uppercase',
      padding: '12px 16px 6px',
    }}>{children}</div>
  );
}

function StatusChip({ label, color, bg }) {
  return (
    <span style={{
      fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 500,
      color, background: bg || color + '22',
      borderRadius: 16, padding: '2px 8px', letterSpacing: 0.5, textTransform: 'uppercase',
      whiteSpace: 'nowrap',
    }}>{label}</span>
  );
}

function PanelDivider({ darkMode }) {
  return <div style={{ height: 1, background: darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)', margin: '0 16px' }} />;
}

// ─── 1. Incident Management ───────────────────────────────────────────────────

const INCIDENTS = [
  { id: 'INC-001', title: 'Flood — Sector 3B', severity: 'critical', status: 'Active', updated: '09:51', assignee: 'CMD Alpha', loc: 'Grid 4.2N / 8.7E' },
  { id: 'INC-002', title: 'Medical Emergency — Camp 7', severity: 'high', status: 'Active', updated: '09:44', assignee: 'Field Team 2', loc: 'Camp 7 Medical Bay' },
  { id: 'INC-003', title: 'Supply Route Blocked', severity: 'medium', status: 'Pending', updated: '09:20', assignee: 'Logistics Alpha', loc: 'Route 12 North' },
  { id: 'INC-004', title: 'Shelter Overcapacity', severity: 'medium', status: 'Active', updated: '08:55', assignee: 'CMD Beta', loc: 'Shelter H2' },
  { id: 'INC-005', title: 'Water Contamination Report', severity: 'high', status: 'Investigating', updated: '08:30', assignee: 'Field Team 1', loc: 'Zone 5 Well' },
  { id: 'INC-006', title: 'Comms Tower Outage', severity: 'low', status: 'Resolved', updated: '07:15', assignee: 'Tech Unit', loc: 'Tower N-12' },
];

const SEV_COLOR = { critical: '#F35962', high: '#FF9B4E', medium: '#FFC700', low: '#71A7FF' };
const STATUS_COLOR = { Active: '#30D847', Pending: '#FF9B4E', Investigating: '#00DCFF', Resolved: 'rgba(255,255,255,0.3)' };

function IncidentPanel({ darkMode }) {
  const [selected, setSelected] = React.useState(null);
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#2C2C2C' : '#F5F5F5';

  return (
    <div>
      {/* Summary bar */}
      <div style={{ display: 'flex', gap: 8, padding: '12px 16px', flexWrap: 'wrap' }}>
        {[['Critical', 1, '#F35962'], ['High', 2, '#FF9B4E'], ['Medium', 2, '#FFC700'], ['Low', 1, '#71A7FF']].map(([l, n, c]) => (
          <div key={l} style={{ flex: 1, minWidth: 60, background: surface, borderRadius: 4, padding: '8px 10px', display: 'flex', flexDirection: 'column', gap: 2 }}>
            <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 18, fontWeight: 500, color: c, lineHeight: 1 }}>{n}</span>
            <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: textSec, textTransform: 'uppercase', letterSpacing: 0.5 }}>{l}</span>
          </div>
        ))}
      </div>

      <SectionLabel darkMode={darkMode}>Active Incidents</SectionLabel>

      {INCIDENTS.map((inc, i) => (
        <React.Fragment key={inc.id}>
          <div
            onClick={() => setSelected(selected === inc.id ? null : inc.id)}
            style={{
              padding: '10px 16px', cursor: 'pointer',
              background: selected === inc.id ? 'rgba(27,101,248,0.12)' : 'transparent',
              transition: 'background 0.15s',
              borderLeft: `3px solid ${SEV_COLOR[inc.severity] || 'transparent'}`,
            }}
            onMouseEnter={e => { if (selected !== inc.id) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'; }}
            onMouseLeave={e => { if (selected !== inc.id) e.currentTarget.style.background = 'transparent'; }}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                  <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: SEV_COLOR[inc.severity], fontWeight: 500 }}>{inc.id}</span>
                  <StatusChip label={inc.status} color={STATUS_COLOR[inc.status] || '#888'} />
                </div>
                <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, fontWeight: 500, color: textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{inc.title}</div>
                <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: textSec, marginTop: 2 }}>{inc.loc}</div>
              </div>
              <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: textSec, flexShrink: 0, marginTop: 2 }}>{inc.updated}</span>
            </div>

            {selected === inc.id && (
              <div style={{ marginTop: 10, padding: 10, background: darkMode ? '#1E1E1E' : '#EBEBEB', borderRadius: 4, display: 'flex', flexDirection: 'column', gap: 6 }}>
                {[['Assignee', inc.assignee], ['Location', inc.loc], ['Last Update', inc.updated], ['Severity', inc.severity.toUpperCase()]].map(([k, v]) => (
                  <div key={k} style={{ display: 'flex', gap: 8 }}>
                    <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: textSec, width: 80, flexShrink: 0 }}>{k}</span>
                    <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 11, color: textPri }}>{v}</span>
                  </div>
                ))}
                <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
                  <button style={{ flex: 1, height: 28, background: '#1B65F8', border: 'none', borderRadius: 4, color: '#fff', fontFamily: "'Roboto',sans-serif", fontSize: 12, fontWeight: 500, cursor: 'pointer', letterSpacing: 0.46 }}>UPDATE</button>
                  <button style={{ flex: 1, height: 28, background: 'transparent', border: '1px solid rgba(255,255,255,0.2)', borderRadius: 4, color: textSec, fontFamily: "'Roboto',sans-serif", fontSize: 12, fontWeight: 500, cursor: 'pointer' }}>RESOLVE</button>
                </div>
              </div>
            )}
          </div>
          {i < INCIDENTS.length - 1 && <PanelDivider darkMode={darkMode} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── 2. Notification Centre ──────────────────────────────────────────────────

const NOTIFICATIONS = [
  { id: 1, type: 'critical', icon: 'warning', title: 'Flood levels rising — Sector 3B', body: 'Water level exceeded safe threshold. Immediate evacuation recommended.', time: '09:51', read: false },
  { id: 2, type: 'warning',  icon: 'local_hospital', title: 'Medical supplies low at Camp 7', body: 'Stock of Type O blood and trauma kits critically low.', time: '09:44', read: false },
  { id: 3, type: 'info',     icon: 'people', title: 'Field Team 3 checked in', body: '14 personnel confirmed at Rally Point Bravo.', time: '09:30', read: false },
  { id: 4, type: 'warning',  icon: 'route', title: 'Route 12 North impassable', body: 'Debris blockage confirmed by ground team. Rerouting advised.', time: '09:20', read: true },
  { id: 5, type: 'info',     icon: 'check_circle', title: 'INC-006 resolved', body: 'Comms Tower N-12 restored by Tech Unit.', time: '07:15', read: true },
  { id: 6, type: 'info',     icon: 'cloud', title: 'Weather update', body: 'Heavy rain forecast for next 6 hours. Wind 40 km/h.', time: '07:00', read: true },
];

const NOTIF_COLORS = { critical: '#F35962', warning: '#FF9B4E', info: '#71A7FF' };

function NotificationPanel({ darkMode }) {
  const [items, setItems] = React.useState(NOTIFICATIONS);
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const unread = items.filter(n => !n.read).length;

  function markAll() { setItems(items.map(n => ({ ...n, read: true }))); }

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', padding: '10px 16px', gap: 8 }}>
        <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 12, color: textSec, flex: 1 }}>{unread} unread</span>
        {unread > 0 && <button onClick={markAll} style={{ background: 'none', border: 'none', color: '#1B65F8', fontFamily: "'Roboto',sans-serif", fontSize: 12, fontWeight: 500, cursor: 'pointer', letterSpacing: 0.46 }}>MARK ALL READ</button>}
      </div>

      {items.map((n, i) => (
        <React.Fragment key={n.id}>
          <div
            onClick={() => setItems(items.map(item => item.id === n.id ? { ...item, read: true } : item))}
            style={{
              padding: '10px 16px', cursor: 'pointer',
              background: !n.read ? (darkMode ? 'rgba(27,101,248,0.08)' : 'rgba(27,101,248,0.05)') : 'transparent',
              transition: 'background 0.15s', display: 'flex', gap: 12, alignItems: 'flex-start',
            }}
            onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'}
            onMouseLeave={e => e.currentTarget.style.background = !n.read ? (darkMode ? 'rgba(27,101,248,0.08)' : 'rgba(27,101,248,0.05)') : 'transparent'}
          >
            <div style={{ width: 32, height: 32, borderRadius: 4, background: NOTIF_COLORS[n.type] + '22', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <span className="material-icons" style={{ fontSize: 16, color: NOTIF_COLORS[n.type] }}>{n.icon}</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, fontWeight: n.read ? 400 : 500, color: textPri, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{n.title}</span>
                {!n.read && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1B65F8', flexShrink: 0 }} />}
              </div>
              <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 12, color: textSec, lineHeight: 1.4 }}>{n.body}</div>
              <div style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: darkMode ? 'rgba(255,255,255,0.3)' : 'rgba(0,0,0,0.3)', marginTop: 4 }}>{n.time}</div>
            </div>
          </div>
          {i < items.length - 1 && <PanelDivider darkMode={darkMode} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── 3. Chat / Comms ─────────────────────────────────────────────────────────

const CHANNELS = [
  { id: 'ops', label: 'OPS — All Units', unread: 3 },
  { id: 'cmd', label: 'Command Channel', unread: 0 },
  { id: 'log', label: 'Logistics', unread: 2 },
  { id: 'med', label: 'Medical Team', unread: 0 },
];

const MESSAGES = {
  ops: [
    { from: 'CMD Alpha', role: 'Incident Commander', time: '09:50', text: 'All units confirm status. Flood water advancing north on Sector 3B.', self: false },
    { from: 'Field Team 2', role: 'Field Officer', time: '09:51', text: 'Confirmed. We have eyes on the waterline. Requesting evacuation support at Grid 4.2N.', self: false },
    { from: 'You', role: 'Field Officer', time: '09:52', text: 'En route. ETA 8 minutes.', self: true },
    { from: 'CMD Alpha', role: 'Incident Commander', time: '09:53', text: 'Copy. Logistics, confirm supply convoy status on Route 12.', self: false },
  ],
  cmd: [
    { from: 'CMD Alpha', role: 'Incident Commander', time: '09:40', text: 'SITREP at 10:00. All section leads to report.', self: false },
  ],
  log: [
    { from: 'Logistics Alpha', role: 'Logistics', time: '09:20', text: 'Route 12 North is blocked. Rerouting via Bypass C.', self: false },
    { from: 'You', role: 'Field Officer', time: '09:22', text: 'Acknowledged. Keep us posted on ETA.', self: true },
  ],
  med: [],
};

function ChatPanel({ darkMode }) {
  const [channel, setChannel] = React.useState('ops');
  const [input, setInput] = React.useState('');
  const [messages, setMessages] = React.useState(MESSAGES);
  const msgEndRef = React.useRef(null);
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const divider = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  function send() {
    if (!input.trim()) return;
    setMessages(prev => ({
      ...prev,
      [channel]: [...(prev[channel] || []), { from: 'You', role: 'Field Officer', time: new Date().toTimeString().slice(0, 5), text: input.trim(), self: true }],
    }));
    setInput('');
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Channel list */}
      <div style={{ borderBottom: `1px solid ${divider}`, flexShrink: 0 }}>
        {CHANNELS.map(ch => (
          <div
            key={ch.id}
            onClick={() => setChannel(ch.id)}
            style={{
              display: 'flex', alignItems: 'center', padding: '9px 16px', gap: 8,
              cursor: 'pointer', background: channel === ch.id ? 'rgba(27,101,248,0.14)' : 'transparent',
              borderLeft: channel === ch.id ? '3px solid #1B65F8' : '3px solid transparent',
              transition: 'background 0.15s',
            }}
            onMouseEnter={e => { if (channel !== ch.id) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'; }}
            onMouseLeave={e => { if (channel !== ch.id) e.currentTarget.style.background = 'transparent'; }}
          >
            <span className="material-icons" style={{ fontSize: 16, color: channel === ch.id ? '#71A7FF' : textSec }}>tag</span>
            <span style={{ flex: 1, fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri }}>{ch.label}</span>
            {ch.unread > 0 && <div style={{ minWidth: 18, height: 18, borderRadius: 9, background: '#1B65F8', fontSize: 10, fontFamily: "'Inter',sans-serif", fontWeight: 700, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' }}>{ch.unread}</div>}
          </div>
        ))}
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 12 }}>
        {(messages[channel] || []).map((msg, i) => (
          <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: msg.self ? 'flex-end' : 'flex-start' }}>
            {!msg.self && (
              <div style={{ display: 'flex', gap: 6, alignItems: 'baseline', marginBottom: 3 }}>
                <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 11, fontWeight: 500, color: '#71A7FF' }}>{msg.from}</span>
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: textSec }}>{msg.role}</span>
                <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 9, color: darkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)' }}>{msg.time}</span>
              </div>
            )}
            <div style={{
              maxWidth: '85%', padding: '8px 12px', borderRadius: msg.self ? '12px 12px 4px 12px' : '12px 12px 12px 4px',
              background: msg.self ? '#1B65F8' : (darkMode ? '#2C2C2C' : '#EBEBEB'),
              fontFamily: "'Roboto',sans-serif", fontSize: 13, lineHeight: 1.5,
              color: msg.self ? '#fff' : textPri,
            }}>{msg.text}</div>
            {msg.self && <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 9, color: darkMode ? 'rgba(255,255,255,0.25)' : 'rgba(0,0,0,0.25)', marginTop: 2 }}>{msg.time}</span>}
          </div>
        ))}
        {(messages[channel] || []).length === 0 && (
          <div style={{ textAlign: 'center', color: textSec, fontFamily: "'Roboto',sans-serif", fontSize: 13, marginTop: 24 }}>No messages yet.</div>
        )}
        <div ref={msgEndRef} />
      </div>

      {/* Input */}
      <div style={{ padding: '10px 12px', borderTop: `1px solid ${divider}`, display: 'flex', gap: 8, alignItems: 'center', flexShrink: 0 }}>
        <input
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          placeholder="Message..."
          style={{
            flex: 1, height: 36, background: darkMode ? '#2C2C2C' : '#F0F0F0',
            border: '1px solid transparent', borderRadius: 24, padding: '0 14px',
            fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri,
            outline: 'none', transition: 'border-color 0.15s',
          }}
          onFocus={e => e.target.style.borderColor = '#1B65F8'}
          onBlur={e => e.target.style.borderColor = 'transparent'}
        />
        <div
          onClick={send}
          style={{
            width: 36, height: 36, borderRadius: '50%', background: input.trim() ? '#1B65F8' : (darkMode ? '#2C2C2C' : '#E0E0E0'),
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            cursor: 'pointer', transition: 'background 0.15s', flexShrink: 0,
          }}
        >
          <span className="material-icons" style={{ fontSize: 18, color: input.trim() ? '#fff' : textSec }}>send</span>
        </div>
      </div>
    </div>
  );
}

// ─── 4. Resource Tracking ────────────────────────────────────────────────────

const RESOURCES = [
  { id: 'RES-001', name: 'Search & Rescue Team A', type: 'Personnel', status: 'Deployed', location: 'Sector 3B', qty: 12 },
  { id: 'RES-002', name: 'Medical Unit 1',          type: 'Medical',   status: 'Deployed', location: 'Camp 7',    qty: 6 },
  { id: 'RES-003', name: 'Supply Truck #4',          type: 'Vehicle',   status: 'En Route', location: 'Route 12',  qty: 1 },
  { id: 'RES-004', name: 'Emergency Shelter Kit',    type: 'Supply',    status: 'Staged',   location: 'Depot A',   qty: 40 },
  { id: 'RES-005', name: 'Water Purification Unit',  type: 'Equipment', status: 'Deployed', location: 'Zone 5',    qty: 2 },
  { id: 'RES-006', name: 'Rescue Boat Alpha',        type: 'Vehicle',   status: 'Standby',  location: 'Base Camp', qty: 1 },
  { id: 'RES-007', name: 'Comm Relay Node',          type: 'Equipment', status: 'Deployed', location: 'Hill 22',   qty: 3 },
];

const RES_STATUS_COLOR = { Deployed: '#30D847', 'En Route': '#00DCFF', Staged: '#FF9B4E', Standby: 'rgba(255,255,255,0.4)' };
const RES_TYPE_COLOR = { Personnel: '#71A7FF', Medical: '#F35962', Vehicle: '#FF9B4E', Supply: '#30D847', Equipment: '#9747FF' };

function ResourcePanel({ darkMode }) {
  const [filter, setFilter] = React.useState('All');
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#2C2C2C' : '#F5F5F5';
  const types = ['All', 'Personnel', 'Medical', 'Vehicle', 'Supply', 'Equipment'];
  const filtered = filter === 'All' ? RESOURCES : RESOURCES.filter(r => r.type === filter);

  return (
    <div>
      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 6, padding: '10px 16px', flexWrap: 'wrap' }}>
        {types.map(t => (
          <div key={t} onClick={() => setFilter(t)} style={{
            padding: '4px 10px', borderRadius: 16, cursor: 'pointer',
            fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 500,
            background: filter === t ? '#1B65F8' : surface,
            color: filter === t ? '#fff' : textSec,
            transition: 'background 0.15s, color 0.15s',
          }}>{t}</div>
        ))}
      </div>

      {/* Summary */}
      <div style={{ display: 'flex', gap: 8, padding: '0 16px 12px' }}>
        {[['Deployed', '#30D847'], ['En Route', '#00DCFF'], ['Standby', textSec]].map(([s, c]) => (
          <div key={s} style={{ flex: 1, background: surface, borderRadius: 4, padding: '6px 8px', textAlign: 'center' }}>
            <div style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 16, fontWeight: 500, color: c }}>
              {RESOURCES.filter(r => r.status === s).length}
            </div>
            <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: textSec, textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 2 }}>{s}</div>
          </div>
        ))}
      </div>

      {filtered.map((res, i) => (
        <React.Fragment key={res.id}>
          <div style={{ padding: '10px 16px', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <div style={{ width: 8, height: 8, borderRadius: '50%', background: RES_STATUS_COLOR[res.status] || '#888', marginTop: 5, flexShrink: 0 }} />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, fontWeight: 500, color: textPri }}>{res.name}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 3, flexWrap: 'wrap' }}>
                <StatusChip label={res.type} color={RES_TYPE_COLOR[res.type] || '#888'} />
                <StatusChip label={res.status} color={RES_STATUS_COLOR[res.status] || '#888'} />
              </div>
              <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: textSec, marginTop: 4 }}>
                {res.location} · Qty: {res.qty}
              </div>
            </div>
          </div>
          {i < filtered.length - 1 && <PanelDivider darkMode={darkMode} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── 5. Task Board ───────────────────────────────────────────────────────────

const TASKS_DATA = {
  todo: [
    { id: 't1', title: 'Set up secondary comms relay', priority: 'high', assignee: 'Tech Unit' },
    { id: 't2', title: 'Conduct welfare check — Zone 5', priority: 'medium', assignee: 'Field Team 1' },
  ],
  inprogress: [
    { id: 't3', title: 'Evacuate Sector 3B residents', priority: 'critical', assignee: 'CMD Alpha' },
    { id: 't4', title: 'Replenish Camp 7 medical supplies', priority: 'high', assignee: 'Logistics Alpha' },
    { id: 't5', title: 'Deploy water purification at Zone 5', priority: 'high', assignee: 'Field Team 2' },
  ],
  done: [
    { id: 't6', title: 'Restore Comms Tower N-12', priority: 'medium', assignee: 'Tech Unit' },
    { id: 't7', title: 'Brief incoming field teams', priority: 'low', assignee: 'CMD Beta' },
  ],
};

const TASK_PRI_COLOR = { critical: '#F35962', high: '#FF9B4E', medium: '#FFC700', low: '#71A7FF' };

function TaskPanel({ darkMode }) {
  const [tasks, setTasks] = React.useState(TASKS_DATA);
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#2C2C2C' : '#F0F0F0';
  const cols = [['todo', 'To Do'], ['inprogress', 'In Progress'], ['done', 'Done']];

  function advance(task, fromCol) {
    const order = ['todo', 'inprogress', 'done'];
    const next = order[order.indexOf(fromCol) + 1];
    if (!next) return;
    setTasks(prev => ({
      ...prev,
      [fromCol]: prev[fromCol].filter(t => t.id !== task.id),
      [next]: [...prev[next], task],
    }));
  }

  return (
    <div style={{ padding: '8px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {cols.map(([col, colLabel]) => (
        <div key={col}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
            <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 500, color: textSec, textTransform: 'uppercase', letterSpacing: 1, flex: 1 }}>{colLabel}</span>
            <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 11, color: textSec }}>{tasks[col].length}</span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {tasks[col].map(task => (
              <div key={task.id} style={{
                background: surface, borderRadius: 4, padding: '10px 12px',
                borderLeft: `3px solid ${TASK_PRI_COLOR[task.priority]}`,
                boxShadow: '0px 1px 3px rgba(0,0,0,0.15)',
              }}>
                <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri, lineHeight: 1.4, marginBottom: 6, textDecoration: col === 'done' ? 'line-through' : 'none', opacity: col === 'done' ? 0.5 : 1 }}>{task.title}</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <StatusChip label={task.priority} color={TASK_PRI_COLOR[task.priority]} />
                  <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: textSec, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{task.assignee}</span>
                  {col !== 'done' && (
                    <div onClick={() => advance(task, col)} style={{ cursor: 'pointer', color: '#1B65F8', display: 'flex' }}>
                      <span className="material-icons" style={{ fontSize: 16 }}>arrow_forward</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {tasks[col].length === 0 && <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 12, color: darkMode ? 'rgba(255,255,255,0.2)' : 'rgba(0,0,0,0.2)', padding: '6px 0', textAlign: 'center' }}>Empty</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── 6. SITREP ───────────────────────────────────────────────────────────────

function SitrepPanel({ darkMode }) {
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#2C2C2C' : '#F5F5F5';

  const sections = [
    { label: 'Situation Overview', content: 'Severe flooding in Sector 3B following sustained rainfall over 18 hours. Approximately 400 civilians remain in affected areas. Evacuation of high-risk zones is underway. Medical support active at Camp 7.' },
    { label: 'Current Actions', content: 'Search and Rescue Team A deployed to Sector 3B. Medical Unit 1 on station at Camp 7. Logistics rerouting via Bypass C due to Route 12 obstruction. Comms relay restored at Tower N-12.' },
    { label: 'Key Risks', content: 'Flood levels forecast to rise for next 6 hours. Camp 7 medical supplies critically low. Route 12 blockage impacting supply chain. Secondary comms relay not yet established.' },
    { label: 'Resource Status', content: '34 resources deployed across 5 zones. 128 personnel on ground. 12 critical supplies staged at Depot A. 2 rescue boats on standby.' },
    { label: 'Next Actions', content: 'Complete Sector 3B evacuation by 11:00. Resupply Camp 7 via air drop (pending weather clearance). Deploy secondary comms relay by 12:00. SITREP update at 10:00.' },
  ];

  return (
    <div style={{ padding: '8px 0' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px 12px' }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 11, color: '#71A7FF', letterSpacing: 1 }}>SITREP — 0953 HRS</div>
          <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, color: textSec, marginTop: 2 }}>OPERATION RELIEF HORIZON · Prepared by: CMD Alpha</div>
        </div>
        <button style={{ height: 28, padding: '0 12px', background: '#1B65F8', border: 'none', borderRadius: 4, color: '#fff', fontFamily: "'Roboto',sans-serif", fontSize: 11, fontWeight: 500, cursor: 'pointer', letterSpacing: 0.46 }}>EXPORT</button>
      </div>

      {sections.map((s, i) => (
        <div key={i} style={{ padding: '0 16px 14px' }}>
          <div style={{ fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: 10, color: '#1B65F8', letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>{s.label}</div>
          <div style={{ background: surface, borderRadius: 4, padding: '10px 12px', fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri, lineHeight: 1.6 }}>{s.content}</div>
        </div>
      ))}
    </div>
  );
}

// ─── 7. Map Layers ───────────────────────────────────────────────────────────

const MAP_LAYERS = [
  { id: 'incidents', label: 'Incident Markers',    icon: 'warning',          defaultOn: true,  color: '#F35962' },
  { id: 'personnel', label: 'Personnel Positions', icon: 'people',           defaultOn: true,  color: '#71A7FF' },
  { id: 'resources', label: 'Resource Locations',  icon: 'inventory_2',      defaultOn: true,  color: '#30D847' },
  { id: 'flood',     label: 'Flood Zone Overlay',  icon: 'water',            defaultOn: true,  color: '#00DCFF' },
  { id: 'routes',    label: 'Evac Routes',         icon: 'route',            defaultOn: false, color: '#FF9B4E' },
  { id: 'sectors',   label: 'Sector Boundaries',   icon: 'grid_on',          defaultOn: false, color: '#9747FF' },
  { id: 'shelters',  label: 'Shelter Locations',   icon: 'home',             defaultOn: true,  color: '#FFC700' },
  { id: 'comms',     label: 'Comms Infrastructure',icon: 'cell_tower',       defaultOn: false, color: '#A3A3A3' },
];

const BASE_MAPS = ['Dark Satellite', 'Street Map', 'Topographic'];

function LayersPanel({ darkMode }) {
  const [layers, setLayers] = React.useState(() => Object.fromEntries(MAP_LAYERS.map(l => [l.id, l.defaultOn])));
  const [baseMap, setBaseMap] = React.useState('Dark Satellite');
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#2C2C2C' : '#F5F5F5';

  function toggle(id) { setLayers(prev => ({ ...prev, [id]: !prev[id] })); }

  return (
    <div style={{ padding: '8px 0' }}>
      <SectionLabel darkMode={darkMode}>Base Map</SectionLabel>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, padding: '4px 16px 8px' }}>
        {BASE_MAPS.map(bm => (
          <div key={bm} onClick={() => setBaseMap(bm)} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
            borderRadius: 4, cursor: 'pointer', background: baseMap === bm ? 'rgba(27,101,248,0.14)' : surface,
            transition: 'background 0.15s',
          }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', border: `2px solid ${baseMap === bm ? '#1B65F8' : textSec}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              {baseMap === bm && <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#1B65F8' }} />}
            </div>
            <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri }}>{bm}</span>
          </div>
        ))}
      </div>

      <SectionLabel darkMode={darkMode}>Overlay Layers</SectionLabel>
      {MAP_LAYERS.map((layer, i) => (
        <React.Fragment key={layer.id}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '9px 16px', gap: 10, cursor: 'pointer' }} onClick={() => toggle(layer.id)}>
            <span className="material-icons" style={{ fontSize: 18, color: layers[layer.id] ? layer.color : textSec }}>{layer.icon}</span>
            <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri, flex: 1 }}>{layer.label}</span>
            {/* Toggle */}
            <div style={{
              width: 36, height: 20, borderRadius: 10,
              background: layers[layer.id] ? '#1B65F8' : (darkMode ? '#3D3D3D' : '#CACACA'),
              position: 'relative', transition: 'background 0.2s', flexShrink: 0,
            }}>
              <div style={{
                position: 'absolute', top: 2, left: layers[layer.id] ? 18 : 2,
                width: 16, height: 16, borderRadius: '50%', background: '#fff',
                transition: 'left 0.2s', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }} />
            </div>
          </div>
          {i < MAP_LAYERS.length - 1 && <PanelDivider darkMode={darkMode} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// ─── 8. Personnel Status ─────────────────────────────────────────────────────

const PERSONNEL = [
  { id: 'P001', name: 'Maj. Sarah Chen',    role: 'Incident Commander', team: 'CMD Alpha',   status: 'On Duty', location: 'Command Post', contact: 'OK' },
  { id: 'P002', name: 'Lt. David Okafor',   role: 'Field Officer',      team: 'Field Team 1', status: 'Deployed', location: 'Sector 3B',   contact: 'OK' },
  { id: 'P003', name: 'Cpl. Ana Rivera',    role: 'Medic',              team: 'Medical 1',   status: 'Deployed', location: 'Camp 7',      contact: 'OK' },
  { id: 'P004', name: 'Sgt. James Park',    role: 'Logistics Officer',  team: 'Logistics A', status: 'En Route', location: 'Route 12',    contact: 'OK' },
  { id: 'P005', name: 'Cpl. Priya Mehta',   role: 'Field Officer',      team: 'Field Team 2', status: 'Deployed', location: 'Grid 4.2N',  contact: 'OK' },
  { id: 'P006', name: 'Sgt. Tom Walsh',     role: 'Tech Specialist',    team: 'Tech Unit',   status: 'On Duty',  location: 'Base Camp',   contact: 'OK' },
  { id: 'P007', name: 'Lt. Mei Lin',        role: 'Field Officer',      team: 'Field Team 1', status: 'Deployed', location: 'Sector 3B',  contact: 'Intermittent' },
  { id: 'P008', name: 'Cpl. Raj Patel',     role: 'Driver',             team: 'Logistics A', status: 'En Route', location: 'Bypass C',    contact: 'OK' },
];

const PERS_STATUS_COLOR = { 'On Duty': '#71A7FF', Deployed: '#30D847', 'En Route': '#00DCFF', Standby: 'rgba(255,255,255,0.4)', 'Off Duty': 'rgba(255,255,255,0.2)' };
const CONTACT_COLOR = { OK: '#30D847', Intermittent: '#FF9B4E', 'No Contact': '#F35962' };

function PersonnelPanel({ darkMode }) {
  const [search, setSearch] = React.useState('');
  const [filter, setFilter] = React.useState('All');
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';

  const statuses = ['All', 'Deployed', 'On Duty', 'En Route'];
  const filtered = PERSONNEL.filter(p =>
    (filter === 'All' || p.status === filter) &&
    (search === '' || p.name.toLowerCase().includes(search.toLowerCase()) || p.team.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div>
      {/* Search */}
      <div style={{ padding: '10px 16px 6px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, background: darkMode ? '#2C2C2C' : '#F0F0F0', borderRadius: 4, padding: '0 10px' }}>
          <span className="material-icons" style={{ fontSize: 16, color: textSec }}>search</span>
          <input
            value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search personnel..."
            style={{ flex: 1, height: 34, background: 'transparent', border: 'none', fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPri, outline: 'none' }}
          />
        </div>
      </div>

      {/* Filter chips */}
      <div style={{ display: 'flex', gap: 6, padding: '6px 16px 8px', flexWrap: 'wrap' }}>
        {statuses.map(s => (
          <div key={s} onClick={() => setFilter(s)} style={{
            padding: '3px 10px', borderRadius: 16, cursor: 'pointer',
            fontFamily: "'Inter',sans-serif", fontSize: 11, fontWeight: 500,
            background: filter === s ? '#1B65F8' : (darkMode ? '#2C2C2C' : '#F0F0F0'),
            color: filter === s ? '#fff' : textSec, transition: 'all 0.15s',
          }}>{s}</div>
        ))}
      </div>

      <div style={{ padding: '0 16px 4px', fontFamily: "'Inter',sans-serif", fontSize: 10, color: textSec }}>{filtered.length} personnel</div>

      {filtered.map((p, i) => (
        <React.Fragment key={p.id}>
          <div style={{ display: 'flex', alignItems: 'center', padding: '9px 16px', gap: 10 }}>
            <div style={{
              width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
              background: darkMode ? '#3D3D3D' : '#E5E5E5',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <span className="material-icons" style={{ fontSize: 16, color: textSec }}>person</span>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, fontWeight: 500, color: textPri, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
              <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: textSec }}>{p.team} · {p.location}</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 3, flexShrink: 0 }}>
              <StatusChip label={p.status} color={PERS_STATUS_COLOR[p.status] || '#888'} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <div style={{ width: 5, height: 5, borderRadius: '50%', background: CONTACT_COLOR[p.contact] || '#888' }} />
                <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 9, color: CONTACT_COLOR[p.contact] || '#888' }}>{p.contact}</span>
              </div>
            </div>
          </div>
          {i < filtered.length - 1 && <PanelDivider darkMode={darkMode} />}
        </React.Fragment>
      ))}
    </div>
  );
}

// Dashboard Panel
function DashboardPanel({ darkMode }) {
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';

  return (
    <div style={{ padding: '16px' }}>
      <div style={{ fontSize: 14, color: textPri, fontWeight: 500 }}>Dashboard</div>
      <div style={{ fontSize: 12, color: textSec, marginTop: 8 }}>Welcome to the dashboard</div>
    </div>
  );
}

// Export all panels
Object.assign(window, {
  DashboardPanel, IncidentPanel, NotificationPanel, ChatPanel, ResourcePanel,
  TaskPanel, SitrepPanel, LayersPanel, PersonnelPanel,
  SectionLabel, StatusChip, PanelDivider,
});
