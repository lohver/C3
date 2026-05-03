// VehicleInfoPanel.jsx — Vehicle details & action options when clicking on map marker

function VehicleInfoPanel({ vehicle, darkMode, openFeeds, displayingRoutes, onClose, onToggleVideoFeed, onViewRoute, dragHandleId }) {
  if (!vehicle) return null;

  const bg = darkMode ? '#1E1E1E' : '#FFFFFF';
  const border = darkMode ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)';
  const textPri = darkMode ? 'rgba(255,255,255,0.87)' : 'rgba(0,0,0,0.87)';
  const textSec = darkMode ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';
  const buttonBg = darkMode ? 'rgba(27,101,248,0.2)' : 'rgba(27,101,248,0.1)';
  const buttonBgHover = darkMode ? 'rgba(27,101,248,0.3)' : 'rgba(27,101,248,0.15)';

  const isFeedActive = openFeeds && openFeeds.has(vehicle.id);
  const isRouteDisplayed = displayingRoutes && displayingRoutes.has(vehicle.id);

  // Vehicle type info
  const VEHICLE_TYPES = {
    drone: { label: 'UAV Drone', color: '#00DCFF' },
    patrol: { label: 'Patrol Unit', color: '#1B65F8' },
    medical: { label: 'Medical', color: '#F35962' },
    supply: { label: 'Supply Vehicle', color: '#FF9B4E' },
    boat: { label: 'Rescue Boat', color: '#30D847' },
  };
  const typeInfo = VEHICLE_TYPES[vehicle.type] || { label: vehicle.type, color: '#888' };

  const currentWaypoint = vehicle.waypoints && vehicle.waypoints.length > 0 ? vehicle.waypoints[0] : null;

  return (
    <div style={{
      position: 'relative',
      width: 480,
      background: bg,
      border: `1px solid ${border}`,
      borderRadius: 8,
      boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
      padding: '12px 14px',
      fontFamily: "'Roboto', sans-serif",
    }}>
      {/* Header with drag handle and close button */}
      <div
        data-drag-handle
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 10,
          paddingBottom: 10,
          borderBottom: `1px solid ${border}`,
          cursor: 'grab',
          userSelect: 'none',
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 700, color: textPri, lineHeight: 1.2 }}>
            {vehicle.label}
          </div>
          <div style={{ fontSize: 10, color: typeInfo.color, fontWeight: 600, marginTop: 1 }}>
            {vehicle.id} · {typeInfo.label}
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            width: 24,
            height: 24,
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: textSec,
            fontSize: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'color 0.15s',
            flexShrink: 0,
            marginLeft: 8,
          }}
          onMouseEnter={e => e.target.style.color = textPri}
          onMouseLeave={e => e.target.style.color = textSec}
        >
          <span className="material-icons">close</span>
        </button>
      </div>

      {/* Two-column layout: Details on left, AI Insights on right */}
      <div style={{ display: 'flex', gap: 0, marginBottom: 10, alignItems: 'stretch' }}>
        {/* Left column: Vehicle details — compact */}
        <div style={{ flex: 0.3, minWidth: 0, paddingRight: 12 }}>
          <div style={{ fontSize: 10, color: textSec, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.4, marginBottom: 4 }}>
            Status
          </div>
          <div style={{ fontSize: 12, color: textPri, marginBottom: 8, lineHeight: 1.3 }}>
            {vehicle.status}
          </div>

          <div style={{ fontSize: 10, color: textSec, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.4, marginBottom: 4 }}>
            Location
          </div>
          {currentWaypoint ? (
            <div style={{ fontSize: 9, color: textPri, fontFamily: "'Roboto Mono', monospace", marginBottom: 8, lineHeight: 1.3 }}>
              {currentWaypoint[0].toFixed(4)}°N<br/>{currentWaypoint[1].toFixed(4)}°E
            </div>
          ) : (
            <div style={{ fontSize: 9, color: textSec, marginBottom: 8 }}>Location unavailable</div>
          )}

          <div style={{ fontSize: 10, color: textSec, textTransform: 'uppercase', fontWeight: 600, letterSpacing: 0.4, marginBottom: 4 }}>
            Type
          </div>
          <div style={{
            display: 'inline-block',
            fontSize: 9,
            fontWeight: 600,
            color: typeInfo.color,
            background: `${typeInfo.color}22`,
            padding: '3px 6px',
            borderRadius: 2,
            border: `1px solid ${typeInfo.color}44`,
          }}>
            {typeInfo.label}
          </div>
        </div>

        {/* Divider line */}
        <div style={{ width: 1, background: border, margin: '0 12px' }} />

        {/* Right column: AI Insights */}
        <div style={{ flex: 0.7, minWidth: 0, paddingLeft: 0 }}>
          <AIInsight vehicle={vehicle} darkMode={darkMode} />
        </div>
      </div>

      {/* Action buttons */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: 6,
        paddingTop: 8,
        borderTop: `1px solid ${border}`,
      }}>
        <button
          onClick={() => {
            if (onToggleVideoFeed) onToggleVideoFeed(vehicle.id);
          }}
          style={{
            width: '100%',
            padding: '10px 12px',
            background: isFeedActive ? 'rgba(48, 216, 71, 0.15)' : buttonBg,
            border: `1px solid ${isFeedActive ? 'rgba(48, 216, 71, 0.66)' : typeInfo.color + '66'}`,
            borderRadius: 4,
            cursor: 'pointer',
            fontFamily: "'Roboto', sans-serif",
            fontSize: 12,
            fontWeight: 600,
            color: textPri,
            transition: 'background 0.15s, border-color 0.15s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = isFeedActive ? 'rgba(48, 216, 71, 0.25)' : buttonBgHover;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = isFeedActive ? 'rgba(48, 216, 71, 0.15)' : buttonBg;
          }}
        >
          <span className="material-icons" style={{ fontSize: 16 }}>
            {isFeedActive ? 'videocam_off' : 'videocam'}
          </span>
          {isFeedActive ? 'Disable Live Feed' : 'Enable Live Feed'}
        </button>

        <button
          onClick={() => {
            if (onViewRoute) onViewRoute(vehicle.id);
          }}
          style={{
            width: '100%',
            padding: '10px 12px',
            background: isRouteDisplayed ? 'rgba(48, 216, 71, 0.15)' : buttonBg,
            border: `1px solid ${isRouteDisplayed ? 'rgba(48, 216, 71, 0.66)' : border}`,
            borderRadius: 4,
            cursor: 'pointer',
            fontFamily: "'Roboto', sans-serif",
            fontSize: 12,
            fontWeight: 600,
            color: textPri,
            transition: 'background 0.15s, border-color 0.15s',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = isRouteDisplayed ? 'rgba(48, 216, 71, 0.25)' : buttonBgHover;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = isRouteDisplayed ? 'rgba(48, 216, 71, 0.15)' : buttonBg;
          }}
        >
          <span className="material-icons" style={{ fontSize: 14 }}>navigation</span>
          {isRouteDisplayed ? 'Hide Route' : 'Display Route'}
        </button>

        <button
          style={{
            width: '100%',
            padding: '10px 12px',
            background: buttonBg,
            border: `1px solid ${border}`,
            borderRadius: 4,
            cursor: 'pointer',
            fontFamily: "'Roboto', sans-serif",
            fontSize: 12,
            fontWeight: 600,
            color: textSec,
            transition: 'background 0.15s, color 0.15s',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = buttonBgHover;
            e.currentTarget.style.color = textPri;
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = buttonBg;
            e.currentTarget.style.color = textSec;
          }}
        >
          <span className="material-icons" style={{ fontSize: 14, display: 'inline', marginRight: 6 }}>info</span>
          Details
        </button>
      </div>
    </div>
  );
}

Object.assign(window, { VehicleInfoPanel });
