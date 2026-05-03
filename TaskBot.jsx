// TaskBot.jsx — Task Board with GC3 Insights + Smart Timeline (Gantt) view

// ─── Current user (drives "My Tasks" segregation) ──────────────────────────
const CURRENT_USER = 'Incident Commander';

// ─── Task seed data — times relative to "now" so demo always looks live ────
function makeInitialTasks() {
  const now = Date.now();
  const m = (mins) => now + mins * 60 * 1000;

  return [
    // ── Completed (past)
    { id: 't1', title: 'Establish command post',           assignee: 'Field Team 1',         priority: 'high',   status: 'done',        start: m(-240), end: m(-200) },
    { id: 't2', title: 'Initial flood zone aerial survey', assignee: 'UAV-01',                priority: 'high',   status: 'done',        start: m(-200), end: m(-150) },
    { id: 't3', title: 'Cordon Sector 3B perimeter',       assignee: 'PAT-01',                priority: 'high',   status: 'done',        start: m(-180), end: m(-120) },

    // ── In progress (overlapping NOW)
    { id: 't4', title: 'Coordinate flood response',        assignee: CURRENT_USER,            priority: 'high',   status: 'in-progress', start: m(-120), end: m(60) },
    { id: 't5', title: 'Evacuate Sector 3B residents',     assignee: 'BT-01',                 priority: 'high',   status: 'in-progress', start: m(-90),  end: m(45) },
    { id: 't6', title: 'Medical triage — Camp 7',          assignee: 'MED-01',                priority: 'high',   status: 'in-progress', start: m(-30),  end: m(75) },
    { id: 't7', title: 'Continuous aerial surveillance',   assignee: 'UAV-02',                priority: 'medium', status: 'in-progress', start: m(-60),  end: m(120) },

    // ── Planned (future)
    { id: 't8',  title: 'Resupply Shelter D1',             assignee: 'SUP-01',                priority: 'medium', status: 'planned',     start: m(30),   end: m(90) },
    { id: 't9',  title: 'Media release — incident update', assignee: CURRENT_USER,            priority: 'medium', status: 'planned',     start: m(60),   end: m(90) },
    { id: 't10', title: 'Coordinate with MOH on bed allocation', assignee: CURRENT_USER,      priority: 'high',   status: 'planned',     start: m(45),   end: m(105) },
    { id: 't11', title: 'Shelter H2 secondary evacuation', assignee: 'SCDF Team Alpha',       priority: 'high',   status: 'planned',     start: m(90),   end: m(180) },
    { id: 't12', title: 'Post-incident debrief',           assignee: CURRENT_USER,            priority: 'low',    status: 'planned',     start: m(240),  end: m(300) },
  ];
}

// ─── Status / priority colors ───────────────────────────────────────────────
const STATUS_COLORS = {
  done:          { bar: '#30D847', text: '#30D847', bg: 'rgba(48,216,71,0.15)',  label: 'COMPLETE' },
  'in-progress': { bar: '#FFC700', text: '#FFC700', bg: 'rgba(255,199,0,0.15)',  label: 'IN PROGRESS' },
  planned:       { bar: '#71A7FF', text: '#71A7FF', bg: 'rgba(113,167,255,0.10)', label: 'PLANNED' },
};
const PRIORITY_COLORS = { high: '#F35962', medium: '#FF9B4E', low: '#71A7FF' };

// ─── Helpers ────────────────────────────────────────────────────────────────
function formatTime(ts) {
  const d = new Date(ts);
  return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}
function formatTimeRange(start, end) {
  return `${formatTime(start)} – ${formatTime(end)}`;
}

// ─── GC3 Assistant Insights — rule-based task suggestions ───────────────────
function generateSuggestions() {
  return [
    {
      id: 's1',
      title: 'Evacuate Shelter H2 — over capacity',
      assignee: 'SCDF Team Bravo',
      priority: 'high',
      durationMin: 90,
      rationale: 'Shelter H2 currently 412/400 (3% over capacity). Secondary evacuation to Shelter A4 (156/300) recommended to balance load.',
      sources: ['Shelter Occupancy', 'Incident Mgmt'],
    },
    {
      id: 's2',
      title: 'Reroute SUP-01 via North Corridor',
      assignee: 'SUP-01',
      priority: 'medium',
      durationMin: 30,
      rationale: 'INC-003 blocking primary supply route. North Corridor adds 12 min but maintains delivery schedule for Shelter D1.',
      sources: ['Vehicle Status', 'Traffic Conditions', 'Incident Mgmt'],
    },
    {
      id: 's3',
      title: 'Pre-position MED-02 near Sector 3B',
      assignee: 'MED-02',
      priority: 'high',
      durationMin: 45,
      rationale: 'Water level rising +0.3m in Sector 3B. Anticipate additional casualties; current MED-01 capacity at 75%.',
      sources: ['Water Level Sensors', 'Vehicle Status', 'Hospital Beds'],
    },
  ];
}

// ─── GC3 Insights component ─────────────────────────────────────────────────
function TaskInsights({ darkMode, onAccept, dismissedIds, onDismiss }) {
  const [expanded, setExpanded] = React.useState(true);
  const suggestions = generateSuggestions().filter(s => !dismissedIds.has(s.id));

  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#262626' : '#FAFAFA';
  const border  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const accent  = '#1B65F8';

  if (suggestions.length === 0) {
    return (
      <div style={{
        margin: 12, padding: 12, borderRadius: 4,
        background: surface, border: `1px solid ${border}`,
        fontSize: 11, color: textSec, textAlign: 'center',
      }}>
        No active suggestions. New tasks will surface as the situation evolves.
      </div>
    );
  }

  return (
    <div style={{
      margin: 12,
      borderRadius: 4,
      background: darkMode ? 'rgba(27,101,248,0.06)' : 'rgba(27,101,248,0.04)',
      border: `1px solid ${darkMode ? 'rgba(27,101,248,0.18)' : 'rgba(27,101,248,0.15)'}`,
      overflow: 'hidden',
    }}>
      {/* Header */}
      <div
        onClick={() => setExpanded(prev => !prev)}
        style={{
          padding: '8px 12px', display: 'flex', alignItems: 'center', gap: 8,
          cursor: 'pointer', userSelect: 'none',
          borderBottom: expanded ? `1px solid ${border}` : 'none',
        }}
      >
        <svg width="16" height="16" viewBox="0 0 32 32" style={{ animation: 'orbit 4s linear infinite', flexShrink: 0 }}>
          <defs>
            <linearGradient id="aiGradTask" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" style={{ stopColor: '#1B65F8', stopOpacity: 1 }} />
              <stop offset="100%" style={{ stopColor: '#00DCFF', stopOpacity: 1 }} />
            </linearGradient>
          </defs>
          <circle cx="16" cy="16" r="4" fill="url(#aiGradTask)" />
          <circle cx="16" cy="5" r="2"  fill="#00DCFF" opacity="0.8" />
          <circle cx="27" cy="16" r="2" fill="#00DCFF" opacity="0.8" />
          <circle cx="16" cy="27" r="2" fill="#00DCFF" opacity="0.8" />
          <circle cx="5"  cy="16" r="2" fill="#00DCFF" opacity="0.8" />
          <circle cx="16" cy="16" r="13" fill="none" stroke="#00DCFF" strokeWidth="1" opacity="0.3" />
        </svg>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            GC3 Assistant Insights
          </div>
          <div style={{ fontSize: 10, color: textSec, marginTop: 1 }}>
            {suggestions.length} suggested {suggestions.length === 1 ? 'task' : 'tasks'} based on current situation
          </div>
        </div>
        <span className="material-icons" style={{ fontSize: 18, color: textSec, transform: expanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}>
          expand_more
        </span>
      </div>

      {/* Body */}
      {expanded && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, padding: 8 }}>
          {suggestions.map(s => (
            <div key={s.id} style={{
              padding: '8px 10px',
              background: surface,
              borderRadius: 3,
              border: `1px solid ${border}`,
              borderLeft: `3px solid ${PRIORITY_COLORS[s.priority]}`,
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: 6, marginBottom: 4 }}>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 12, fontWeight: 600, color: textPri, lineHeight: 1.3, marginBottom: 2 }}>
                    {s.title}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 9, fontFamily: "'Roboto Mono',monospace", color: PRIORITY_COLORS[s.priority], fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
                      {s.priority}
                    </span>
                    <span style={{ fontSize: 9, color: textSec }}>·</span>
                    <span style={{ fontSize: 10, color: textPri, fontFamily: "'Roboto Mono',monospace" }}>
                      {s.assignee}
                    </span>
                    <span style={{ fontSize: 9, color: textSec }}>·</span>
                    <span style={{ fontSize: 9, color: textSec }}>~{s.durationMin} min</span>
                  </div>
                </div>
              </div>
              <div style={{ fontSize: 10, color: textSec, lineHeight: 1.5, marginTop: 6, marginBottom: 8 }}>
                {s.rationale}
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginBottom: 8 }}>
                {s.sources.map((src, i) => (
                  <span key={i} style={{
                    fontSize: 8, fontWeight: 600, color: accent, letterSpacing: 0.3,
                    background: `${accent}20`, border: `1px solid ${accent}44`,
                    borderRadius: 8, padding: '1px 6px', textTransform: 'uppercase',
                  }}>
                    {src}
                  </span>
                ))}
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  onClick={() => onAccept(s)}
                  style={{
                    flex: 1, padding: '5px 10px', borderRadius: 3,
                    background: accent, color: '#fff', border: 'none',
                    fontSize: 10, fontWeight: 600, letterSpacing: 0.3,
                    cursor: 'pointer', fontFamily: "'Open Sans',sans-serif",
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.target.style.background = '#1554D9'}
                  onMouseLeave={e => e.target.style.background = accent}
                >
                  Accept
                </button>
                <button
                  onClick={() => onDismiss(s.id)}
                  style={{
                    padding: '5px 10px', borderRadius: 3,
                    background: 'transparent',
                    color: textSec, border: `1px solid ${border}`,
                    fontSize: 10, fontWeight: 600, letterSpacing: 0.3,
                    cursor: 'pointer', fontFamily: "'Open Sans',sans-serif",
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => { e.target.style.background = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)'; }}
                  onMouseLeave={e => { e.target.style.background = 'transparent'; }}
                >
                  Dismiss
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── Time-progress bar (small inline progress for Board view) ───────────────
function TimeProgressBar({ task, now }) {
  const total = task.end - task.start;
  const elapsed = Math.max(0, Math.min(total, now - task.start));
  const pct = task.status === 'done' ? 100 : (total > 0 ? (elapsed / total) * 100 : 0);
  const color = STATUS_COLORS[task.status]?.bar || '#888';
  return (
    <div style={{ height: 4, background: 'rgba(255,255,255,0.08)', borderRadius: 2, overflow: 'hidden' }}>
      <div style={{ height: '100%', width: `${pct}%`, background: color, transition: 'width 1s linear' }} />
    </div>
  );
}

// ─── Task Card (Board view — used for both My and Other) ───────────────────
function TaskCard({ task, darkMode, isMine, now, onAdvance }) {
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#262626' : '#FFFFFF';
  const border  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const status  = STATUS_COLORS[task.status];
  const pri     = PRIORITY_COLORS[task.priority];

  return (
    <div style={{
      padding: '10px 12px',
      background: surface,
      borderRadius: 4,
      border: `1px solid ${isMine ? '#1B65F8' : border}`,
      borderLeft: `3px solid ${pri}`,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{
            fontFamily: "'Open Sans',sans-serif", fontSize: 12, fontWeight: 600, color: textPri, lineHeight: 1.3,
            textDecoration: task.status === 'done' ? 'line-through' : 'none',
            opacity: task.status === 'done' ? 0.6 : 1,
          }}>
            {task.title}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 4, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 9, fontFamily: "'Roboto Mono',monospace", color: pri, fontWeight: 700, textTransform: 'uppercase', letterSpacing: 0.5 }}>
              {task.priority}
            </span>
            <span style={{ fontSize: 9, color: textSec }}>·</span>
            <span style={{ fontSize: 10, color: textPri, fontFamily: "'Roboto Mono',monospace" }}>
              {task.assignee}
            </span>
          </div>
        </div>
        <span style={{
          fontSize: 8, fontWeight: 700, color: status.text, letterSpacing: 0.4,
          background: status.bg, border: `1px solid ${status.text}55`,
          padding: '2px 6px', borderRadius: 3, flexShrink: 0,
        }}>
          {status.label}
        </span>
      </div>

      <div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
          <span style={{ fontSize: 10, color: textSec, fontFamily: "'Roboto Mono',monospace" }}>
            {formatTimeRange(task.start, task.end)}
          </span>
          {task.status !== 'done' && onAdvance && (
            <span
              onClick={() => onAdvance(task)}
              style={{ cursor: 'pointer', fontSize: 9, color: '#1B65F8', fontWeight: 600, fontFamily: "'Open Sans',sans-serif" }}
            >
              {task.status === 'planned' ? 'START →' : 'COMPLETE →'}
            </span>
          )}
        </div>
        <TimeProgressBar task={task} now={now} />
      </div>
    </div>
  );
}

// ─── Board View — list with My / All Other segregation ─────────────────────
function TaskBoard({ tasks, darkMode, now, onAdvance }) {
  const myTasks    = tasks.filter(t => t.assignee === CURRENT_USER);
  const otherTasks = tasks.filter(t => t.assignee !== CURRENT_USER);
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';

  // Sort: in-progress first, then planned, then done; within each by start time
  const order = (t) => ({ 'in-progress': 0, planned: 1, done: 2 })[t.status];
  const sorted = (arr) => [...arr].sort((a, b) => order(a) - order(b) || a.start - b.start);

  return (
    <div style={{ padding: '0 12px 12px 12px', display: 'flex', flexDirection: 'column', gap: 12 }}>
      {/* My Tasks */}
      <div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 4px', marginBottom: 6,
        }}>
          <span className="material-icons" style={{ fontSize: 14, color: '#1B65F8' }}>person</span>
          <span style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 11, fontWeight: 700, color: '#1B65F8', textTransform: 'uppercase', letterSpacing: 0.5 }}>
            My Tasks
          </span>
          <span style={{ fontSize: 10, color: textSec, fontFamily: "'Roboto Mono',monospace" }}>· {myTasks.length}</span>
        </div>
        {myTasks.length === 0 ? (
          <div style={{ padding: 12, textAlign: 'center', fontSize: 11, color: textSec }}>No tasks assigned to you.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sorted(myTasks).map(t => <TaskCard key={t.id} task={t} darkMode={darkMode} isMine={true} now={now} onAdvance={onAdvance} />)}
          </div>
        )}
      </div>

      {/* All Other Tasks */}
      <div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6,
          padding: '6px 4px', marginBottom: 6,
        }}>
          <span className="material-icons" style={{ fontSize: 14, color: textSec }}>groups</span>
          <span style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 11, fontWeight: 700, color: textSec, textTransform: 'uppercase', letterSpacing: 0.5 }}>
            All Other Tasks
          </span>
          <span style={{ fontSize: 10, color: textSec, fontFamily: "'Roboto Mono',monospace" }}>· {otherTasks.length}</span>
        </div>
        {otherTasks.length === 0 ? (
          <div style={{ padding: 12, textAlign: 'center', fontSize: 11, color: textSec }}>No other tasks.</div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {sorted(otherTasks).map(t => <TaskCard key={t.id} task={t} darkMode={darkMode} isMine={false} now={now} onAdvance={onAdvance} />)}
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Timeline (Gantt) View ─────────────────────────────────────────────────
function TaskTimeline({ tasks, darkMode, now, sidebarExpanded }) {
  const [zoom, setZoom] = React.useState('hours'); // 'hours' | 'days'
  const [searchQuery, setSearchQuery] = React.useState('');

  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#262626' : '#FFFFFF';
  const surfaceAlt = darkMode ? '#1E1E1E' : '#FAFAFA';
  const border  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';
  const gridLine = darkMode ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.05)';
  const accent  = '#00DCFF';

  // Time range for chart
  const ranges = {
    hours: { back: 4 * 60 * 60 * 1000, fwd: 6 * 60 * 60 * 1000, ticks: 10, tickFormat: (d) => `${String(d.getHours()).padStart(2,'0')}:00` },
    days:  { back: 24 * 60 * 60 * 1000, fwd: 3 * 24 * 60 * 60 * 1000, ticks: 8, tickFormat: (d) => `${String(d.getDate()).padStart(2,'0')}/${d.getMonth()+1}` },
  };
  const range = ranges[zoom];
  const rangeStart = now - range.back;
  const rangeEnd   = now + range.fwd;
  const rangeDur   = rangeEnd - rangeStart;

  // Filter and split tasks
  const filtered = tasks.filter(t =>
    !searchQuery || `${t.title} ${t.assignee}`.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const myTasks    = filtered.filter(t => t.assignee === CURRENT_USER);
  const otherTasks = filtered.filter(t => t.assignee !== CURRENT_USER);
  const order = (t) => ({ 'in-progress': 0, planned: 1, done: 2 })[t.status];
  const sortFn = (a, b) => order(a) - order(b) || a.start - b.start;
  const myTasksSorted    = [...myTasks].sort(sortFn);
  const otherTasksSorted = [...otherTasks].sort(sortFn);

  // Generate tick marks
  const tickInterval = rangeDur / range.ticks;
  const ticks = Array.from({ length: range.ticks + 1 }, (_, i) => {
    const t = rangeStart + i * tickInterval;
    return { time: t, x: ((t - rangeStart) / rangeDur) * 100 };
  });

  // Position helpers
  const xPct = (ts) => Math.max(0, Math.min(100, ((ts - rangeStart) / rangeDur) * 100));
  const wPct = (start, end) => Math.max(0, Math.min(100, ((end - start) / rangeDur) * 100));
  const nowX = xPct(now);

  // Layout: side-by-side when expanded, stacked / list-only when narrow
  const stacked = !sidebarExpanded;

  // ── Task bar component (inside chart area)
  const renderBar = (task) => {
    const left  = xPct(task.start);
    const width = wPct(task.start, task.end);
    if (width === 0) return null;
    const status = STATUS_COLORS[task.status];

    // For in-progress: split bar into filled + outlined remainder
    let fillPct = 0;
    if (task.status === 'in-progress') {
      const total = task.end - task.start;
      const elapsed = Math.max(0, Math.min(total, now - task.start));
      fillPct = total > 0 ? (elapsed / total) * 100 : 0;
    } else if (task.status === 'done') {
      fillPct = 100;
    }

    const isPlanned = task.status === 'planned';

    return (
      <div
        key={task.id}
        title={`${task.title}\n${task.assignee}\n${formatTimeRange(task.start, task.end)}\nStatus: ${status.label}`}
        style={{
          position: 'absolute',
          left: `${left}%`, width: `${width}%`,
          height: 22, top: 4,
          borderRadius: 3,
          border: `1px solid ${status.bar}`,
          background: isPlanned ? 'transparent' : 'transparent',
          overflow: 'hidden',
          display: 'flex', alignItems: 'center',
          cursor: 'pointer',
        }}
      >
        {/* Fill — for in-progress, partial; for done, full */}
        {fillPct > 0 && (
          <div style={{
            position: 'absolute', left: 0, top: 0, bottom: 0,
            width: `${fillPct}%`,
            background: status.bar,
          }} />
        )}
        {/* Label */}
        <span style={{
          position: 'relative', zIndex: 1,
          padding: '0 6px',
          fontSize: 10, fontWeight: 600,
          color: fillPct >= 50 ? '#0D0D0D' : status.bar,
          fontFamily: "'Open Sans',sans-serif",
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          letterSpacing: 0.3,
        }}>
          {task.title}
        </span>
      </div>
    );
  };

  // ── Task list row (left side)
  const renderListRow = (task) => {
    const status = STATUS_COLORS[task.status];
    return (
      <div
        key={task.id}
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 90px 88px',
          gap: 6, padding: '4px 0',
          fontSize: 10,
          borderBottom: `1px solid ${border}`,
          alignItems: 'center',
        }}
      >
        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: textPri }} title={task.title}>
          {task.title}
        </div>
        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', color: textSec, fontFamily: "'Roboto Mono',monospace" }} title={task.assignee}>
          {task.assignee}
        </div>
        <div style={{
          textAlign: 'center', padding: '2px 4px', borderRadius: 3,
          background: status.bg, color: status.text, border: `1px solid ${status.text}55`,
          fontSize: 9, fontFamily: "'Roboto Mono',monospace", fontWeight: 600,
        }}>
          {formatTimeRange(task.start, task.end)}
        </div>
      </div>
    );
  };

  const ROW_HEIGHT = 30;
  const HEADER_HEIGHT = 36;
  const myTasksHeight    = HEADER_HEIGHT + Math.max(myTasksSorted.length, 1) * ROW_HEIGHT;
  const otherTasksHeight = HEADER_HEIGHT + Math.max(otherTasksSorted.length, 1) * ROW_HEIGHT;

  return (
    <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 10 }}>
      {/* Toolbar */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 8, padding: '6px 10px',
        background: surfaceAlt, borderRadius: 4,
        border: `1px solid ${border}`,
        flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span className="material-icons" style={{ fontSize: 16, color: textSec }}>schedule</span>
          <span style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 11, fontWeight: 700, color: textPri, letterSpacing: 0.4 }}>
            Timeline
          </span>
          <span style={{ fontSize: 10, color: textSec, fontFamily: "'Roboto Mono',monospace" }}>
            · {filtered.length} {filtered.length === 1 ? 'task' : 'tasks'}
          </span>
        </div>
        <div style={{ display: 'flex', gap: 4 }}>
          {['hours', 'days'].map(z => (
            <div
              key={z}
              onClick={() => setZoom(z)}
              style={{
                padding: '3px 10px', borderRadius: 3,
                fontSize: 10, fontWeight: 600, fontFamily: "'Open Sans',sans-serif", letterSpacing: 0.3,
                cursor: 'pointer', textTransform: 'capitalize',
                background: zoom === z ? '#1B65F8' : 'transparent',
                color: zoom === z ? '#fff' : textSec,
                border: `1px solid ${zoom === z ? '#1B65F8' : border}`,
                transition: 'all 0.15s',
              }}
            >
              {z}
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        padding: '5px 10px', borderRadius: 4,
        background: surfaceAlt, border: `1px solid ${border}`,
      }}>
        <span className="material-icons" style={{ fontSize: 14, color: textSec }}>search</span>
        <input
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="Search tasks or action party..."
          style={{
            flex: 1, border: 'none', outline: 'none', background: 'transparent',
            color: textPri, fontSize: 11, fontFamily: "'Roboto',sans-serif",
          }}
        />
      </div>

      {stacked ? (
        // ── Narrow: list view only with a compact mini-timeline per task
        <div style={{
          background: surface, borderRadius: 4, border: `1px solid ${border}`,
          overflow: 'hidden',
        }}>
          {/* My Tasks */}
          <TimelineGroupHeader label="My Tasks" count={myTasksSorted.length} accent="#1B65F8" textSec={textSec} darkMode={darkMode} icon="person" />
          {myTasksSorted.length === 0 ? (
            <div style={{ padding: 12, textAlign: 'center', fontSize: 11, color: textSec }}>No tasks assigned to you.</div>
          ) : (
            <div style={{ padding: '6px 10px' }}>
              {myTasksSorted.map(renderListRow)}
            </div>
          )}

          {/* Other Tasks */}
          <TimelineGroupHeader label="All Other Tasks" count={otherTasksSorted.length} accent={textSec} textSec={textSec} darkMode={darkMode} icon="groups" />
          {otherTasksSorted.length === 0 ? (
            <div style={{ padding: 12, textAlign: 'center', fontSize: 11, color: textSec }}>No other tasks.</div>
          ) : (
            <div style={{ padding: '6px 10px' }}>
              {otherTasksSorted.map(renderListRow)}
            </div>
          )}

          <div style={{ padding: '8px 12px', fontSize: 10, color: textSec, borderTop: `1px solid ${border}`, textAlign: 'center' }}>
            <span className="material-icons" style={{ fontSize: 12, verticalAlign: 'middle', marginRight: 4 }}>open_in_full</span>
            Expand the panel for the Gantt timeline
          </div>
        </div>
      ) : (
        // ── Expanded: full Gantt
        <div style={{
          display: 'grid',
          gridTemplateColumns: '320px 1fr',
          background: surface,
          borderRadius: 4, border: `1px solid ${border}`,
          overflow: 'hidden',
        }}>
          {/* Left: list */}
          <div style={{ borderRight: `1px solid ${border}`, display: 'flex', flexDirection: 'column' }}>
            {/* List header — aligned with chart axis */}
            <div style={{
              height: 38, padding: '0 10px',
              display: 'grid', gridTemplateColumns: '1fr 90px 88px',
              gap: 6, alignItems: 'center',
              borderBottom: `1px solid ${border}`,
              fontSize: 9, fontWeight: 700, color: textSec, letterSpacing: 0.5, textTransform: 'uppercase',
              background: surfaceAlt,
            }}>
              <div>Event</div>
              <div>Action Party</div>
              <div style={{ textAlign: 'center' }}>Time</div>
            </div>
            {/* My Tasks group */}
            <TimelineGroupHeader label="My Tasks" count={myTasksSorted.length} accent="#1B65F8" textSec={textSec} darkMode={darkMode} icon="person" />
            <div style={{ padding: '0 10px', height: myTasksSorted.length * ROW_HEIGHT, position: 'relative' }}>
              {myTasksSorted.length === 0 ? (
                <div style={{ padding: 12, textAlign: 'center', fontSize: 11, color: textSec }}>None assigned.</div>
              ) : (
                myTasksSorted.map(t => (
                  <div key={t.id} style={{ height: ROW_HEIGHT, display: 'flex', alignItems: 'center' }}>
                    {renderListRow(t)}
                  </div>
                ))
              )}
            </div>
            {/* Other Tasks group */}
            <TimelineGroupHeader label="All Other Tasks" count={otherTasksSorted.length} accent={textSec} textSec={textSec} darkMode={darkMode} icon="groups" />
            <div style={{ padding: '0 10px', height: otherTasksSorted.length * ROW_HEIGHT, position: 'relative' }}>
              {otherTasksSorted.length === 0 ? (
                <div style={{ padding: 12, textAlign: 'center', fontSize: 11, color: textSec }}>None.</div>
              ) : (
                otherTasksSorted.map(t => (
                  <div key={t.id} style={{ height: ROW_HEIGHT, display: 'flex', alignItems: 'center' }}>
                    {renderListRow(t)}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Right: Gantt chart */}
          <div style={{ position: 'relative', overflow: 'hidden' }}>
            {/* Time axis header */}
            <div style={{
              height: 38, position: 'relative',
              borderBottom: `1px solid ${border}`,
              background: surfaceAlt,
            }}>
              {ticks.map((t, i) => (
                <div key={i} style={{
                  position: 'absolute',
                  left: `${t.x}%`,
                  top: 0, bottom: 0,
                  display: 'flex', alignItems: 'center',
                  fontSize: 9, color: textSec, fontFamily: "'Roboto Mono',monospace",
                  paddingLeft: 4,
                  borderLeft: `1px solid ${gridLine}`,
                }}>
                  {range.tickFormat(new Date(t.time))}
                </div>
              ))}
              {/* NOW marker label */}
              <div style={{
                position: 'absolute', left: `${nowX}%`, top: 0, bottom: 0,
                transform: 'translateX(-50%)',
                display: 'flex', alignItems: 'center',
              }}>
                <span style={{
                  fontSize: 10, fontWeight: 700, color: '#0D0D0D', fontFamily: "'Roboto Mono',monospace",
                  background: accent, padding: '2px 6px', borderRadius: 3,
                  letterSpacing: 0.3, whiteSpace: 'nowrap',
                }}>
                  {formatTime(now)}
                </span>
              </div>
            </div>

            {/* Chart body */}
            <div style={{ position: 'relative' }}>
              {/* Vertical gridlines */}
              {ticks.map((t, i) => (
                <div key={i} style={{
                  position: 'absolute', left: `${t.x}%`, top: 0, bottom: 0,
                  width: 1, background: gridLine,
                }} />
              ))}
              {/* NOW vertical line */}
              <div style={{
                position: 'absolute', left: `${nowX}%`, top: 0, bottom: 0,
                width: 2, background: accent, boxShadow: `0 0 8px ${accent}88`,
                zIndex: 2, pointerEvents: 'none',
              }} />

              {/* My Tasks group spacer */}
              <div style={{ height: HEADER_HEIGHT, borderBottom: `1px solid ${border}`, background: 'rgba(27,101,248,0.04)' }} />
              {/* My tasks rows */}
              {myTasksSorted.length === 0 ? (
                <div style={{ height: ROW_HEIGHT * 0 }} />
              ) : (
                myTasksSorted.map(t => (
                  <div key={t.id} style={{ height: ROW_HEIGHT, position: 'relative' }}>
                    {renderBar(t)}
                  </div>
                ))
              )}

              {/* Other Tasks group spacer */}
              <div style={{ height: HEADER_HEIGHT, borderBottom: `1px solid ${border}`, borderTop: `1px solid ${border}` }} />
              {/* Other tasks rows */}
              {otherTasksSorted.map(t => (
                <div key={t.id} style={{ height: ROW_HEIGHT, position: 'relative' }}>
                  {renderBar(t)}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Legend */}
      <div style={{
        display: 'flex', gap: 16, padding: '8px 12px',
        background: surfaceAlt, borderRadius: 4,
        border: `1px solid ${border}`,
        fontSize: 10, color: textSec,
        flexWrap: 'wrap',
      }}>
        {Object.entries(STATUS_COLORS).map(([k, v]) => (
          <div key={k} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <div style={{ width: 16, height: 10, borderRadius: 2, background: k === 'planned' ? 'transparent' : v.bar, border: `1px solid ${v.bar}` }} />
            <span style={{ fontWeight: 600, color: v.text, fontSize: 9, letterSpacing: 0.3 }}>{v.label}</span>
          </div>
        ))}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 2, height: 12, background: accent, boxShadow: `0 0 6px ${accent}88` }} />
          <span style={{ color: accent, fontWeight: 600, fontSize: 9, letterSpacing: 0.3 }}>NOW</span>
        </div>
      </div>
    </div>
  );
}

// ─── Group Header (shared between list and timeline views) ──────────────────
function TimelineGroupHeader({ label, count, accent, textSec, darkMode, icon }) {
  return (
    <div style={{
      height: 36,
      display: 'flex', alignItems: 'center', gap: 6,
      padding: '0 10px',
      borderBottom: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
      borderTop: `1px solid ${darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
      background: accent === '#1B65F8' ? (darkMode ? 'rgba(27,101,248,0.10)' : 'rgba(27,101,248,0.06)') : (darkMode ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.02)'),
    }}>
      <span className="material-icons" style={{ fontSize: 14, color: accent }}>{icon}</span>
      <span style={{ fontFamily: "'Open Sans',sans-serif", fontSize: 10, fontWeight: 700, color: accent, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {label}
      </span>
      <span style={{ fontSize: 9, color: textSec, fontFamily: "'Roboto Mono',monospace" }}>· {count}</span>
    </div>
  );
}

// ─── Main TaskBotPanel — wraps Insights + view switcher + view content ─────
function TaskBotPanel({ darkMode, sidebarExpanded }) {
  const [tasks, setTasks] = React.useState(makeInitialTasks);
  const [view, setView] = React.useState('board'); // 'board' | 'timeline'
  const [now, setNow] = React.useState(Date.now());
  const [dismissedIds, setDismissedIds] = React.useState(new Set());

  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const border  = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  // Tick "now" every 5s for live progress
  React.useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 5000);
    return () => clearInterval(id);
  }, []);

  function handleAcceptSuggestion(s) {
    const start = Date.now();
    const end   = start + s.durationMin * 60 * 1000;
    setTasks(prev => [...prev, {
      id: `t-${Date.now()}`,
      title: s.title,
      assignee: s.assignee,
      priority: s.priority,
      status: 'planned',
      start, end,
      sources: s.sources,
    }]);
    setDismissedIds(prev => new Set([...prev, s.id]));
  }

  function handleDismissSuggestion(id) {
    setDismissedIds(prev => new Set([...prev, id]));
  }

  function handleAdvanceTask(task) {
    setTasks(prev => prev.map(t => {
      if (t.id !== task.id) return t;
      if (t.status === 'planned')     return { ...t, status: 'in-progress', actualStart: Date.now() };
      if (t.status === 'in-progress') return { ...t, status: 'done' };
      return t;
    }));
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {/* GC3 Insights */}
      <TaskInsights
        darkMode={darkMode}
        onAccept={handleAcceptSuggestion}
        dismissedIds={dismissedIds}
        onDismiss={handleDismissSuggestion}
      />

      {/* View switcher */}
      <div style={{
        margin: '0 12px 12px 12px',
        display: 'flex', gap: 4, padding: 3,
        background: darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.04)',
        border: `1px solid ${border}`,
        borderRadius: 4,
      }}>
        {[
          { key: 'board',    label: 'Board',    icon: 'view_kanban' },
          { key: 'timeline', label: 'Timeline', icon: 'timeline' },
        ].map(opt => (
          <div
            key={opt.key}
            onClick={() => setView(opt.key)}
            style={{
              flex: 1, padding: '6px 8px', borderRadius: 3,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              cursor: 'pointer', userSelect: 'none',
              background: view === opt.key ? '#1B65F8' : 'transparent',
              color:      view === opt.key ? '#fff'    : textSec,
              fontSize: 11, fontWeight: 600, fontFamily: "'Open Sans',sans-serif", letterSpacing: 0.3,
              transition: 'all 0.15s',
            }}
          >
            <span className="material-icons" style={{ fontSize: 14 }}>{opt.icon}</span>
            {opt.label}
          </div>
        ))}
      </div>

      {/* View content */}
      {view === 'board'    && <TaskBoard    tasks={tasks} darkMode={darkMode} now={now} onAdvance={handleAdvanceTask} />}
      {view === 'timeline' && <TaskTimeline tasks={tasks} darkMode={darkMode} now={now} sidebarExpanded={sidebarExpanded} />}
    </div>
  );
}

Object.assign(window, { TaskBotPanel });
