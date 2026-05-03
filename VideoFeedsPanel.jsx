// VideoFeedsPanel.jsx — Live Video Feeds control panel — PRIZM 3.0

function VideoFeedsPanel({ darkMode, openFeeds, onOpenFeed }) {
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const surface = darkMode ? '#2C2C2C' : '#F5F5F5';
  const divider = darkMode ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)';

  const vehicles = window.VEHICLES || [];

  // Map vehicle types to display labels and colors
  const VEHICLE_TYPES = {
    drone: { label: 'UAV Drone', color: '#00DCFF' },
    patrol: { label: 'Patrol Unit', color: '#1B65F8' },
    medical: { label: 'Medical', color: '#F35962' },
    supply: { label: 'Supply Vehicle', color: '#FF9B4E' },
    boat: { label: 'Rescue Boat', color: '#30D847' },
  };

  function toggleFeed(vehicleId) {
    const isCurrentlyOpen = openFeeds && openFeeds.has(vehicleId);
    if (onOpenFeed) onOpenFeed(vehicleId, !isCurrentlyOpen);
  }

  return (
    <div>
      <div style={{ padding: '12px 16px', borderBottom: `1px solid ${divider}` }}>
        <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 12, color: textSec }}>
          {openFeeds ? Array.from(openFeeds).length : 0} / {vehicles.length} feeds active
        </div>
      </div>

      <SectionLabel darkMode={darkMode}>Active Vehicles</SectionLabel>

      {vehicles.map((vehicle, i) => {
        const typeInfo = VEHICLE_TYPES[vehicle.type] || { label: vehicle.type, color: '#888' };
        const isOpen = openFeeds && openFeeds.has(vehicle.id);
        const waypoints = vehicle.waypoints || [];
        const currentWaypoint = waypoints.length > 0 ? waypoints[0] : null;

        return (
          <React.Fragment key={vehicle.id}>
            <div
              onClick={() => toggleFeed(vehicle.id)}
              style={{
                padding: '10px 16px',
                cursor: 'pointer',
                background: isOpen ? 'rgba(27,101,248,0.12)' : 'transparent',
                transition: 'background 0.15s',
                borderLeft: `3px solid ${typeInfo.color}`,
              }}
              onMouseEnter={e => {
                if (!isOpen) e.currentTarget.style.background = darkMode ? 'rgba(255,255,255,0.04)' : 'rgba(0,0,0,0.03)';
              }}
              onMouseLeave={e => {
                if (!isOpen) e.currentTarget.style.background = 'transparent';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                {/* Checkbox */}
                <div
                  style={{
                    width: 18,
                    height: 18,
                    border: `2px solid ${isOpen ? typeInfo.color : textSec}`,
                    borderRadius: 3,
                    background: isOpen ? typeInfo.color : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  {isOpen && <span style={{ color: '#fff', fontSize: 12, fontWeight: 'bold' }}>✓</span>}
                </div>

                {/* Vehicle info */}
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                    <span style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 10, color: typeInfo.color, fontWeight: 500 }}>
                      {vehicle.id}
                    </span>
                    <StatusChip label={typeInfo.label} color={typeInfo.color} />
                  </div>
                  <div style={{ fontFamily: "'Roboto',sans-serif", fontSize: 13, fontWeight: 500, color: textPri }}>
                    {vehicle.label}
                  </div>
                  <div style={{ fontFamily: "'Inter',sans-serif", fontSize: 11, color: textSec, marginTop: 2 }}>
                    Status: {vehicle.status}
                  </div>
                  {currentWaypoint && (
                    <div style={{ fontFamily: "'Roboto Mono',monospace", fontSize: 9, color: textSec, marginTop: 2 }}>
                      {currentWaypoint[0].toFixed(4)}°, {currentWaypoint[1].toFixed(4)}°
                    </div>
                  )}
                </div>

                {/* Signal indicator */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0 }}>
                  {[0, 1, 2].map(i => (
                    <div
                      key={i}
                      style={{
                        width: 3,
                        height: 4 + i * 2,
                        background: isOpen ? typeInfo.color : textSec,
                        opacity: isOpen ? 1 : 0.4,
                        borderRadius: 1,
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
            {i < vehicles.length - 1 && <PanelDivider darkMode={darkMode} />}
          </React.Fragment>
        );
      })}

      <SectionLabel darkMode={darkMode} style={{ marginTop: 16 }}>Vehicle Status</SectionLabel>
      <div style={{ padding: '10px 16px', fontFamily: "'Roboto',sans-serif", fontSize: 12, color: textSec }}>
        📊 Vehicle status display coming soon
      </div>

      <SectionLabel darkMode={darkMode} style={{ marginTop: 16 }}>Deployment</SectionLabel>
      <div style={{ padding: '10px 16px', fontFamily: "'Roboto',sans-serif", fontSize: 12, color: textSec }}>
        🚀 Deployment controls coming soon
      </div>
    </div>
  );
}

Object.assign(window, { VideoFeedsPanel });
