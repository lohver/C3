// Sidebar.jsx — C3 Command & Control — PRIZM 3.0

const C3_NAV_ITEMS = [
  { id: 'dashboard',     icon: 'space_dashboard',  label: 'Dashboard' },
  { id: 'sitrep',        icon: 'summarize',        label: 'SITREP' },
  { id: 'incidents',     icon: 'warning',          label: 'Incident Management' },
  { id: 'tasks',         icon: 'task_alt',         label: 'Task Board' },
  { id: 'resources',     icon: 'inventory_2',      label: 'Resource Tracking' },
  { id: 'personnel',     icon: 'groups',           label: 'Personnel Status' },
  { id: 'video',         icon: 'videocam',         label: 'Live Video Feeds' },
  { id: 'chat',          icon: 'chat',             label: 'Chat / Comms' },
];

const BADGE_COUNTS = { incidents: 3, chat: 5, tasks: 2 };

// C3Sidebar renders two parts:
// 1. IconRail — a 64px flex column OUTSIDE the map (passed as a separate export)
// 2. SlidePanel — position:absolute overlay on top of the map

function AddOnPlaceholder({ app, darkMode, onRemove }) {
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.55)' : 'rgba(0,0,0,0.55)';
  const surface = darkMode ? '#262626' : '#FAFAFA';
  const border  = darkMode ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.08)';
  const agencies = (app.agencies || []).map(a => (window.AGENCY_META || {})[a]).filter(Boolean);

  return (
    <div style={{
      padding: 20, display: 'flex', flexDirection: 'column', gap: 16,
      fontFamily: "'Roboto', sans-serif",
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: 16, background: surface, border: `1px solid ${border}`, borderRadius: 8,
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 8,
          background: 'linear-gradient(135deg, #1B65F8 0%, #00DCFF 100%)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
        }}>
          <span className="material-icons" style={{ fontSize: 26, color: '#fff' }}>{app.icon}</span>
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 14, fontWeight: 700, color: textPri, marginBottom: 2 }}>{app.name}</div>
          <div style={{ fontSize: 10, fontWeight: 600, color: textSec, textTransform: 'uppercase', letterSpacing: 0.4 }}>{app.cat}</div>
        </div>
      </div>

      <div style={{ fontSize: 12, color: textSec, lineHeight: 1.6 }}>{app.desc}</div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {agencies.map((meta, i) => (
          <div key={i} style={{
            padding: '3px 8px', fontSize: 9, fontWeight: 700,
            color: meta.color, background: `${meta.color}1F`,
            border: `1px solid ${meta.color}55`, borderRadius: 3,
            letterSpacing: 0.3,
          }}>{meta.label}</div>
        ))}
      </div>

      <div style={{
        padding: 28, textAlign: 'center',
        background: surface, border: `1px dashed ${border}`, borderRadius: 8,
      }}>
        <div style={{ fontSize: 32, marginBottom: 8, opacity: 0.4 }}>🧩</div>
        <div style={{ fontSize: 13, fontWeight: 600, color: textPri, marginBottom: 4 }}>Demo Placeholder</div>
        <div style={{ fontSize: 11, color: textSec, lineHeight: 1.5 }}>
          This add-on app is for demonstration only.<br />
          Live functionality will be provided by the publishing agency.
        </div>
      </div>

      <button
        onClick={onRemove}
        style={{
          padding: '10px 14px',
          background: 'transparent',
          border: `1px solid ${border}`, borderRadius: 4,
          color: textPri, cursor: 'pointer',
          fontSize: 11, fontWeight: 700, letterSpacing: 0.3,
          fontFamily: "'Roboto', sans-serif",
          display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
        }}
      >
        <span className="material-icons" style={{ fontSize: 14 }}>remove_circle_outline</span>
        UNINSTALL
      </button>
    </div>
  );
}

function C3IconRail({ activeApp, onAppSelect, darkMode, onAppStoreClick, sidebarApps }) {
  const addedAppIds = sidebarApps ? Array.from(sidebarApps) : [];
  const catalog = window.APP_CATALOG || [];
  const addedItems = addedAppIds
    .map(id => catalog.find(a => a.id === id))
    .filter(Boolean);

  const [hoveredId, setHoveredId] = React.useState(null);
  const bg      = darkMode ? '#1E1E1E' : '#FFFFFF';
  const bgHover = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const bgActive = 'rgba(27,101,248,0.16)';
  const textSec  = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const textPri  = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const divider  = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const tooltipBg = darkMode ? '#2D2D2D' : '#333333';

  return (
    <div style={{
      width: 64, height: '100%', background: bg, flexShrink: 0,
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      borderRight: `1px solid ${divider}`,
      boxShadow: darkMode ? '2px 0 8px rgba(0,0,0,0.4)' : '2px 0 6px rgba(0,0,0,0.1)',
      zIndex: 1002, position: 'relative',
    }}>
      <div style={{ flex: 1, padding: '8px 0', display: 'flex', flexDirection: 'column', gap: 2, width: '100%', alignItems: 'center' }}>
        {C3_NAV_ITEMS.map(item => {
          const isActive = activeApp === item.id;
          const badge = BADGE_COUNTS[item.id];
          const isHovered = hoveredId === item.id;
          return (
            <div
              key={item.id}
              onClick={() => onAppSelect(isActive ? null : item.id)}
              style={{
                width: 48, height: 48, borderRadius: 4,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                cursor: 'pointer', position: 'relative',
                background: isActive ? bgActive : 'transparent',
                borderLeft: isActive ? '3px solid #1B65F8' : '3px solid transparent',
                transition: 'background 0.15s, border-color 0.15s',
                color: isActive ? '#71A7FF' : textSec,
              }}
              onMouseEnter={e => {
                setHoveredId(item.id);
                if (!isActive) e.currentTarget.style.background = bgHover;
              }}
              onMouseLeave={e => {
                setHoveredId(null);
                if (!isActive) e.currentTarget.style.background = 'transparent';
              }}
            >
              <span className="material-icons" style={{ fontSize: 22 }}>{item.icon}</span>
              {badge > 0 && !isActive && (
                <div style={{
                  position: 'absolute', top: 6, right: 6,
                  width: 14, height: 14, borderRadius: '50%',
                  background: item.id === 'incidents' ? '#F35962' : '#1B65F8',
                  fontSize: 8, fontFamily: "'Inter',sans-serif", fontWeight: 700,
                  color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>{badge > 9 ? '9+' : badge}</div>
              )}
              {isHovered && !isActive && (
                <div style={{
                  position: 'absolute', left: 56, top: '50%', transform: 'translateY(-50%)',
                  background: tooltipBg, color: textPri,
                  padding: '6px 12px', borderRadius: 4, fontSize: 12, fontWeight: 500,
                  whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 9999,
                  boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                }}>
                  {item.label}
                </div>
              )}
            </div>
          );
        })}

        {addedItems.length > 0 && (() => {
          const MAX_VISIBLE = 3;
          const overflow = addedItems.length > MAX_VISIBLE;
          const visibleItems = overflow ? addedItems.slice(0, MAX_VISIBLE - 1) : addedItems;
          const overflowItems = overflow ? addedItems.slice(MAX_VISIBLE - 1) : [];
          const overflowActive = overflowItems.some(it => it.id === activeApp);

          const renderAddonIcon = (item) => {
            const isActive = activeApp === item.id;
            const isHovered = hoveredId === item.id;
            return (
              <div
                key={item.id}
                onClick={() => onAppSelect(isActive ? null : item.id)}
                style={{
                  width: 48, height: 48, borderRadius: 4,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  cursor: 'pointer', position: 'relative',
                  background: isActive ? bgActive : 'transparent',
                  borderLeft: isActive ? '3px solid #1B65F8' : '3px solid transparent',
                  transition: 'background 0.15s, border-color 0.15s',
                  color: isActive ? '#71A7FF' : textSec,
                  flexShrink: 0,
                }}
                onMouseEnter={e => {
                  setHoveredId(item.id);
                  if (!isActive) e.currentTarget.style.background = bgHover;
                }}
                onMouseLeave={e => {
                  setHoveredId(null);
                  if (!isActive) e.currentTarget.style.background = 'transparent';
                }}
              >
                <span className="material-icons" style={{ fontSize: 22 }}>{item.icon}</span>
                <div style={{
                  position: 'absolute', top: 8, right: 8,
                  width: 6, height: 6, borderRadius: '50%',
                  background: '#FFC700',
                  boxShadow: '0 0 0 2px ' + bg,
                }} title="Add-on app" />
                {isHovered && !isActive && (
                  <div style={{
                    position: 'absolute', left: 56, top: '50%', transform: 'translateY(-50%)',
                    background: tooltipBg, color: textPri,
                    padding: '6px 12px', borderRadius: 4, fontSize: 12, fontWeight: 500,
                    whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 9999,
                    boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
                    display: 'flex', alignItems: 'center', gap: 6,
                  }}>
                    {item.name || item.label}
                    <span style={{ fontSize: 8, color: '#FFC700', fontWeight: 700, letterSpacing: 0.3 }}>ADD-ON</span>
                  </div>
                )}
              </div>
            );
          };

          return (
            <React.Fragment>
              <div style={{
                width: 32, height: 1, background: divider,
                margin: '6px 0 4px', flexShrink: 0,
              }} />
              <div style={{
                fontSize: 7, fontWeight: 700, color: textSec,
                letterSpacing: 0.5, textTransform: 'uppercase',
                margin: '0 0 4px', flexShrink: 0,
              }}>ADD-ONS</div>
              {visibleItems.map(renderAddonIcon)}

              {overflow && (
                <div
                  onMouseEnter={() => setHoveredId('__more_addons__')}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{ position: 'relative', height: 48, alignSelf: 'flex-start' }}
                  onMouseMove={() => setHoveredId('__more_addons__')}
                >
                  <div
                    onClick={() => {
                      const firstOverflow = overflowItems[0];
                      if (firstOverflow) onAppSelect(activeApp === firstOverflow.id ? null : firstOverflow.id);
                    }}
                    onMouseEnter={e => {
                      if (!overflowActive) e.currentTarget.style.background = bgHover;
                    }}
                    onMouseLeave={e => {
                      if (!overflowActive) e.currentTarget.style.background = 'transparent';
                    }}
                    style={{
                      width: 48, height: 48, borderRadius: 4,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      cursor: 'pointer', position: 'relative',
                      background: overflowActive ? bgActive : 'transparent',
                      borderLeft: overflowActive ? '3px solid #1B65F8' : '3px solid transparent',
                      transition: 'background 0.15s, border-color 0.15s',
                      color: overflowActive ? '#71A7FF' : textSec,
                      flexShrink: 0,
                    }}
                  >
                    <span className="material-icons" style={{ fontSize: 22 }}>more_horiz</span>
                    <div style={{
                      position: 'absolute', top: 4, right: 4,
                      minWidth: 14, height: 14, padding: '0 3px', borderRadius: 7,
                      background: '#FFC700', color: '#000',
                      fontSize: 8, fontFamily: "'Inter',sans-serif", fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                    }}>+{overflowItems.length}</div>
                  </div>

                  {hoveredId === '__more_addons__' && (
                    <div
                      style={{
                        position: 'absolute', left: 56, top: '50%', transform: 'translateY(-50%)',
                        background: bg, color: textPri,
                        padding: 6, borderRadius: 6,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.5)',
                        border: `1px solid ${divider}`,
                        zIndex: 9999, minWidth: 220,
                      }}
                      onClick={e => e.stopPropagation()}
                    >
                      <div style={{
                        fontSize: 9, fontWeight: 700, color: textSec,
                        textTransform: 'uppercase', letterSpacing: 0.4,
                        padding: '6px 10px 4px',
                      }}>More Apps · {overflowItems.length}</div>
                      {overflowItems.map(item => {
                        const isActive = activeApp === item.id;
                        return (
                          <div
                            key={item.id}
                            onClick={(e) => { e.stopPropagation(); onAppSelect(isActive ? null : item.id); setHoveredId(null); }}
                            style={{
                              display: 'flex', alignItems: 'center', gap: 10,
                              padding: '8px 10px', borderRadius: 4,
                              cursor: 'pointer',
                              background: isActive ? bgActive : 'transparent',
                              transition: 'background 0.15s',
                            }}
                            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = bgHover; }}
                            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; }}
                          >
                            <span className="material-icons" style={{ fontSize: 18, color: isActive ? '#71A7FF' : textSec }}>{item.icon}</span>
                            <span style={{ fontSize: 12, fontWeight: 500, color: textPri, flex: 1 }}>{item.label}</span>
                            <span style={{ fontSize: 7, color: '#FFC700', fontWeight: 700, letterSpacing: 0.3, background: 'rgba(255,199,0,0.12)', padding: '2px 5px', borderRadius: 2 }}>ADD-ON</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}
            </React.Fragment>
          );
        })()}
      </div>
      <div style={{ padding: '12px 0', borderTop: `1px solid ${divider}`, width: '100%', display: 'flex', justifyContent: 'center' }}>
        <div
          onClick={() => onAppStoreClick && onAppStoreClick()}
          style={{
            color: textSec,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 48,
            height: 48,
            borderRadius: 4,
            cursor: 'pointer',
            transition: 'background 0.15s',
            position: 'relative',
          }}
          onMouseEnter={e => {
            setHoveredId('appstore');
            e.currentTarget.style.background = bgHover;
            e.currentTarget.style.color = '#71A7FF';
          }}
          onMouseLeave={e => {
            setHoveredId(null);
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = textSec;
          }}
        >
          <span className="material-icons" style={{ fontSize: 20 }}>apps</span>
          {hoveredId === 'appstore' && (
            <div style={{
              position: 'absolute', left: 56, top: '50%', transform: 'translateY(-50%)',
              background: tooltipBg, color: textPri,
              padding: '6px 12px', borderRadius: 4, fontSize: 12, fontWeight: 500,
              whiteSpace: 'nowrap', pointerEvents: 'none', zIndex: 9999,
              boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
            }}>
              App Store
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function C3Sidebar({ activeApp, onAppSelect, darkMode, onAppStoreClick, sidebarExpanded, onToggleExpand, openFeeds, onOpenFeed, activeCardIds, onToggleCard, sidebarApps, onRemoveApp }) {
  const expanded = activeApp !== null;
  const panelWidth = sidebarExpanded && expanded ? 'calc(100vw - 64px)' : 360;
  const catalog = window.APP_CATALOG || [];
  const isCoreApp = C3_NAV_ITEMS.some(n => n.id === activeApp);
  const addedApp = !isCoreApp && activeApp ? catalog.find(a => a.id === activeApp) : null;

  const bg       = darkMode ? '#1E1E1E' : '#FFFFFF';
  const bgHover  = darkMode ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.04)';
  const bgActive = 'rgba(27,101,248,0.16)';
  const textPri  = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec  = darkMode ? 'rgba(255,255,255,0.5)'  : 'rgba(0,0,0,0.5)';
  const divider  = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';

  return (
    <div style={{
      position: 'absolute', top: 0, left: 0, bottom: 0, zIndex: 1001,
      display: 'flex', pointerEvents: expanded ? 'auto' : 'none',
    }}>
      <div style={{ width: 0, flexShrink: 0 }} />
      <div style={{
        width: expanded ? panelWidth : 0, height: '100%', overflow: 'hidden',
        transition: 'width 0.25s cubic-bezier(0.4,0,0.2,1)',
        background: bg, flexShrink: 0,
        boxShadow: expanded ? '4px 0 20px rgba(0,0,0,0.4)' : 'none',
        display: 'flex', flexDirection: 'column',
        pointerEvents: expanded ? 'auto' : 'none',
      }}>
        <div style={{ width: sidebarExpanded && expanded ? 'calc(100vw - 64px)' : 360, height: '100%', display: 'flex', flexDirection: 'column' }}>
          {activeApp && (() => {
            const item = C3_NAV_ITEMS.find(n => n.id === activeApp) || addedApp;
            if (!item) return null;
            return (
              <div style={{
                height: 52, display: 'flex', alignItems: 'center', gap: 10,
                padding: '0 16px', borderBottom: `1px solid ${divider}`, flexShrink: 0,
              }}>
                <span className="material-icons" style={{ fontSize: 18, color: '#71A7FF' }}>{item.icon}</span>
                <span style={{ fontFamily: "'Open Sans',sans-serif", fontWeight: 700, fontSize: 13, color: textPri, flex: 1, letterSpacing: 0.3, textTransform: 'uppercase' }}>
                  {item.label || item.name}
                  {addedApp && (
                    <span style={{
                      marginLeft: 8, fontSize: 8, fontWeight: 700, color: '#FFC700',
                      background: 'rgba(255,199,0,0.12)', border: '1px solid rgba(255,199,0,0.4)',
                      padding: '2px 6px', borderRadius: 3, letterSpacing: 0.4,
                    }}>ADD-ON</span>
                  )}
                </span>
                {expanded && (
                  <div
                    onClick={() => onToggleExpand && onToggleExpand()}
                    style={{ cursor: 'pointer', color: textSec, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, transition: 'background 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = bgHover}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                    title={sidebarExpanded ? 'Collapse' : 'Expand'}
                  >
                    <span className="material-icons" style={{ fontSize: 18, transform: 'rotate(90deg)' }}>{sidebarExpanded ? 'unfold_less' : 'unfold_more'}</span>
                  </div>
                )}
                <div
                  onClick={() => onAppSelect(null)}
                  style={{ cursor: 'pointer', color: textSec, width: 28, height: 28, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, transition: 'background 0.15s' }}
                  onMouseEnter={e => e.currentTarget.style.background = bgHover}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <span className="material-icons" style={{ fontSize: 18 }}>close</span>
                </div>
              </div>
            );
          })()}
          <div style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}>
            {activeApp === 'dashboard' && <DashboardPanel darkMode={darkMode} activeCardIds={activeCardIds || new Set()} onToggleCard={onToggleCard} sidebarExpanded={sidebarExpanded} />}
            {activeApp === 'incidents'     && <IncidentPanel     darkMode={darkMode} />}
            {activeApp === 'chat'          && <ChatPanel         darkMode={darkMode} />}
            {activeApp === 'resources'     && <ResourcePanel     darkMode={darkMode} />}
            {activeApp === 'tasks'         && <TaskBotPanel      darkMode={darkMode} sidebarExpanded={sidebarExpanded} />}
            {activeApp === 'video'         && <VideoFeedsPanel   darkMode={darkMode} openFeeds={openFeeds} onOpenFeed={onOpenFeed} />}
            {activeApp === 'sitrep'        && <SitrepPanel       darkMode={darkMode} />}
            {activeApp === 'personnel'     && <PersonnelPanel    darkMode={darkMode} />}
            {activeApp === 'uss'           && <USS               darkMode={darkMode} />}
            {addedApp && addedApp.id !== 'uss' && <AddOnPlaceholder app={addedApp} darkMode={darkMode} onRemove={() => onRemoveApp && onRemoveApp(addedApp.id)} />}
          </div>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { C3Sidebar, C3IconRail, C3_NAV_ITEMS });
