// AppBar.jsx — C3 Command & Control — PRIZM 3.0

const ROLES = [
  { id: 'commander', label: 'Incident Commander', icon: 'military_tech', color: '#F35962' },
  { id: 'field',     label: 'Field Officer',       icon: 'person_pin',   color: '#FF9B4E' },
  { id: 'logistics', label: 'Logistics',            icon: 'local_shipping', color: '#71A7FF' },
  { id: 'observer',  label: 'Observer',             icon: 'visibility',   color: 'rgba(255,255,255,0.4)' },
];

function C3AppBar({ role, onRoleChange, darkMode, onToggleMode, notifCount, onNotifClick, activeApp }) {
  const [roleOpen, setRoleOpen] = React.useState(false);
  const currentRole = ROLES.find(r => r.id === role) || ROLES[0];

  const bg = darkMode ? '#1B65F8' : '#1B65F8';
  const textPrimary = '#fff';
  const textSub = 'rgba(255,255,255,0.75)';

  // Incident status bar
  const STATUS_ITEMS = [
    { label: 'ACTIVE INCIDENTS', value: '7', color: '#F35962' },
    { label: 'RESOURCES DEPLOYED', value: '34', color: '#30D847' },
    { label: 'PERSONNEL ON GROUND', value: '128', color: '#71A7FF' },
    { label: 'ALERTS', value: '12', color: '#FF9B4E' },
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', flexShrink: 0, zIndex: 100, position: 'relative' }}>
      {/* Main bar */}
      <div style={{
        height: 64, background: bg,
        display: 'flex', alignItems: 'center', padding: '0 16px', gap: 12,
        boxShadow: '0px 2px 4px -1px rgba(0,0,0,0.3),0px 4px 5px 0px rgba(0,0,0,0.2),0px 1px 10px 0px rgba(0,0,0,0.15)',
        position: 'relative', zIndex: 101,
      }}>
        {/* Brand */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1.2 }}>
            <span style={{ fontFamily: "'Roboto Mono',monospace", fontWeight: 500, fontSize: 14, color: textPrimary, letterSpacing: 1 }}>GC3</span>
            <span style={{ fontFamily: "'Inter',sans-serif", fontWeight: 400, fontSize: 10, color: textSub, letterSpacing: 0.5, textTransform: 'uppercase' }}>DSTA</span>
          </div>
        </div>

        <div style={{ width: 1, height: 32, background: 'rgba(255,255,255,0.25)', margin: '0 4px' }} />

        {/* Current app label */}
        <span style={{ fontFamily: "'Roboto',sans-serif", fontWeight: 400, fontSize: 14, color: textSub, flex: 1 }}>
          {activeApp ? activeApp : 'Map Overview'}
        </span>

        {/* Incident badge */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(243,89,98,0.2)',
          border: '1px solid rgba(243,89,98,0.5)', borderRadius: 4, padding: '4px 10px',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#F35962', animation: 'pulse 1.5s infinite' }} />
          <span style={{ fontFamily: "'Inter',sans-serif", fontWeight: 500, fontSize: 11, color: '#F35962', letterSpacing: 0.5, textTransform: 'uppercase' }}>INC ACTIVE</span>
        </div>

        {/* Role switcher */}
        <div style={{ position: 'relative' }}>
          <div
            onClick={() => setRoleOpen(o => !o)}
            style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: 'rgba(255,255,255,0.12)', borderRadius: 4, padding: '6px 10px',
              cursor: 'pointer', userSelect: 'none', transition: 'background 0.15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.12)'}
          >
            <span className="material-icons" style={{ fontSize: 16, color: currentRole.color }}>{currentRole.icon}</span>
            <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, color: textPrimary, whiteSpace: 'nowrap' }}>{currentRole.label}</span>
            <span className="material-icons" style={{ fontSize: 16, color: textSub }}>{roleOpen ? 'expand_less' : 'expand_more'}</span>
          </div>
          {roleOpen && (
            <div style={{
              position: 'absolute', top: '100%', right: 0, marginTop: 4,
              background: darkMode ? '#2C2C2C' : '#fff',
              borderRadius: 4, overflow: 'hidden', minWidth: 220,
              boxShadow: '0px 8px 10px -5px rgba(0,0,0,0.2),0px 16px 24px 2px rgba(0,0,0,0.14),0px 6px 30px 5px rgba(0,0,0,0.12)',
              zIndex: 999,
            }}>
              {ROLES.map(r => (
                <div
                  key={r.id}
                  onClick={() => { onRoleChange(r.id); setRoleOpen(false); }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 12, padding: '10px 16px',
                    cursor: 'pointer', background: role === r.id ? 'rgba(27,101,248,0.16)' : 'transparent',
                    transition: 'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.04)'}
                  onMouseLeave={e => e.currentTarget.style.background = role === r.id ? 'rgba(27,101,248,0.16)' : 'transparent'}
                >
                  <span className="material-icons" style={{ fontSize: 18, color: r.color }}>{r.icon}</span>
                  <span style={{ fontFamily: "'Roboto',sans-serif", fontSize: 14, color: darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)' }}>{r.label}</span>
                  {role === r.id && <span className="material-icons" style={{ fontSize: 16, color: '#1B65F8', marginLeft: 'auto' }}>check</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Notification bell */}
        <div
          onClick={onNotifClick}
          style={{ position: 'relative', cursor: 'pointer', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, transition: 'background 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <span className="material-icons" style={{ fontSize: 22, color: textPrimary }}>notifications</span>
          {notifCount > 0 && (
            <div style={{
              position: 'absolute', top: 4, right: 4, width: 16, height: 16,
              background: '#F35962', borderRadius: '50%', fontSize: 9,
              fontFamily: "'Inter',sans-serif", fontWeight: 700, color: '#fff',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>{notifCount > 9 ? '9+' : notifCount}</div>
          )}
        </div>

        {/* Dark/Light toggle */}
        <div
          onClick={onToggleMode}
          style={{ cursor: 'pointer', width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, transition: 'background 0.15s' }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
        >
          <span className="material-icons" style={{ fontSize: 20, color: textPrimary }}>{darkMode ? 'light_mode' : 'dark_mode'}</span>
        </div>

        {/* Avatar */}
        <div style={{
          width: 34, height: 34, borderRadius: '50%',
          background: 'rgba(255,255,255,0.2)', border: '2px solid rgba(255,255,255,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', flexShrink: 0,
        }}>
          <span className="material-icons" style={{ color: '#fff', fontSize: 18 }}>person</span>
        </div>
      </div>

      {/* Status ticker */}
      <div style={{
        height: 32, background: darkMode ? '#0D0D0D' : '#0950E1',
        display: 'flex', alignItems: 'center', padding: '0 16px 0 80px', gap: 0, overflow: 'hidden',
      }}>
        {STATUS_ITEMS.map((s, i) => (
          <React.Fragment key={s.label}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '0 16px' }}>
              <span style={{ fontFamily: "'Inter',sans-serif", fontSize: 10, fontWeight: 500, color: 'rgba(255,255,255,0.4)', letterSpacing: 1, textTransform: 'uppercase' }}>{s.label}</span>
              <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 13, fontWeight: 500, color: s.color }}>{s.value}</span>
            </div>
            {i < STATUS_ITEMS.length - 1 && <div style={{ width: 1, height: 14, background: 'rgba(255,255,255,0.12)' }} />}
          </React.Fragment>
        ))}
        <div style={{ flex: 1 }} />
        <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: 'rgba(255,255,255,0.3)' }} id="c3-clock"></span>
      </div>
    </div>
  );
}

Object.assign(window, { C3AppBar, ROLES });
